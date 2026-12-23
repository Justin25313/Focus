import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { Linking, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import type {
  ShouldStartLoadRequest,
  WebViewErrorEvent,
  WebViewMessageEvent,
  WebViewNavigation,
  WebViewNavigationEvent,
} from 'react-native-webview/lib/WebViewTypes';
import {
  blockReasonForPath,
  decideNavigation,
  parseUrl,
  servicePathFromUrl,
} from '../filtering/engine/RouteGuard';
import { ServiceRules } from '../filtering/engine/types';
import { WebMessage, parseWebMessage } from '../filtering/engine/messages';
import { BlockReason } from '../filtering/instagram/routes';
import {
  GuardConfig,
  LEAVE_BLOCKED_SCRIPT,
  INSPECT_SCRIPT,
  PAUSE_MEDIA_SCRIPT,
  SCROLL_TO_TOP_SCRIPT,
  buildGuardScript,
  configureScript,
  navigateScript,
  searchScript,
} from '../filtering/instagram/scripts';

/**
 * Appended to WKWebView's default user agent so sites serve their regular
 * mobile-Safari experience rather than a degraded in-app one.
 */
const USER_AGENT_SUFFIX = 'Version/18.0 Safari/604.1';

export type UserAgent = { suffix: string } | { full: string };
const DEFAULT_USER_AGENT: UserAgent = { suffix: USER_AGENT_SUFFIX };
// react-native-webview's typings default the extra-props generic to
// `undefined`, which collapses to `never` under strict TypeScript.
type InstagramWebView = WebView<object>;

/** WebKit/NSURL error codes that are not real failures. */
const IGNORED_ERROR_CODES = new Set([-999, 102, 204]);

export type BlockState = {
  reason: BlockReason;
  path: string;
  /** Whether the page actually sits on the blocked route. */
  navigated: boolean;
};

export type BrowserHandle = {
  navigate: (path: string) => void;
  leaveBlocked: () => void;
  scrollToTop: () => void;
  reload: () => void;
  replaceWith: (url: string) => void;
  search: (query: string, requestId: number) => void;
  clearCaches: () => void;
  /** Stops video/audio, e.g. when switching to another app. */
  pauseMedia: () => void;
  /** Instagram: answers with a STRUCTURE message. */
  inspect: () => void;
  goBack: () => void;
};

export type BrowserEvents = {
  onRoute: (path: string) => void;
  onBlocked: (state: BlockState) => void;
  onMessage: (message: WebMessage) => void;
  /** `isReload`: pull-to-refresh or an explicit reload of the same page. */
  onLoadStart: (url: string, isReload: boolean) => void;
  onLoadEnd: (url: string) => void;
  onLoadError: (code: number) => void;
  onProcessTerminated: () => void;
};

type Props = BrowserEvents & {
  initialUrl: string;
  /** Which app this WebView shows: its hosts and route rules. */
  service: ServiceRules;
  guardConfig: GuardConfig;
  userAgent?: UserAgent;
  /** Space kept free under the page for the floating tab bar. */
  bottomInset: number;
  /**
   * A link leaving this app. Return true when Focus handled it (e.g. an
   * Instagram link opened in Focus's Instagram); otherwise iOS opens it.
   * `userInitiated`: a tap, or a redirect right after one – not a page
   * sending you somewhere by itself.
   */
  onExternalLink?: (url: string, userInitiated: boolean) => boolean;
};

/**
 * One app's WebView (Instagram, YouTube, …). It is mounted once and never
 * re-keyed, so switching tabs or apps, backgrounding, Control Center or
 * locking the phone never reloads it. `initialUrl` is only read on first
 * mount.
 */
/** A redirect this soon after a tapped link still counts as that tap. */
const USER_NAVIGATION_MS = 3000;

function BrowserViewImpl(
  {
    initialUrl,
    service,
    guardConfig,
    userAgent = DEFAULT_USER_AGENT,
    bottomInset,
    onRoute,
    onBlocked,
    onMessage,
    onLoadStart,
    onLoadEnd,
    onLoadError,
    onProcessTerminated,
    onExternalLink,
  }: Props,
  ref: React.Ref<BrowserHandle>,
) {
  const webRef = useRef<InstagramWebView>(null);
  const source = useRef({ uri: initialUrl }).current;
  const lastExternal = useRef<{ url: string; at: number } | null>(null);
  const onExternalLinkRef = useRef(onExternalLink);
  onExternalLinkRef.current = onExternalLink;
  const serviceRef = useRef(service);
  serviceRef.current = service;

  const inject = useCallback((script: string) => {
    webRef.current?.injectJavaScript(script);
  }, []);

  // The guard config follows the user's controls. New page loads get it via
  // the document-start script; the current page is reconfigured in place,
  // so changing a mode never reloads the page.
  const guardScript = useMemo(
    () => buildGuardScript(guardConfig),
    [guardConfig],
  );
  const policyRef = useRef(guardConfig.policy);
  policyRef.current = guardConfig.policy;
  const configured = useRef(false);
  useEffect(() => {
    if (!configured.current) {
      configured.current = true;
      return;
    }
    inject(configureScript(guardConfig));
  }, [guardConfig, inject]);

  useImperativeHandle(
    ref,
    () => ({
      navigate: path => {
        const script = navigateScript(path);
        if (script) {
          inject(script);
        }
      },
      leaveBlocked: () => inject(LEAVE_BLOCKED_SCRIPT),
      scrollToTop: () => inject(SCROLL_TO_TOP_SCRIPT),
      reload: () => webRef.current?.reload(),
      replaceWith: url =>
        inject(`location.replace(${JSON.stringify(url)});true;`),
      search: (query, requestId) => inject(searchScript(query, requestId)),
      clearCaches: () => webRef.current?.clearCache(true),
      pauseMedia: () => inject(PAUSE_MEDIA_SCRIPT),
      inspect: () => inject(INSPECT_SCRIPT),
      goBack: () => webRef.current?.goBack(),
    }),
    [inject],
  );

  const lastTapAt = useRef(0);
  const openExternal = useCallback((url: string) => {
    const now = Date.now();
    const last = lastExternal.current;
    if (last && last.url === url && now - last.at < 2000) {
      return;
    }
    lastExternal.current = { url, at: now };
    const userInitiated = now - lastTapAt.current < USER_NAVIGATION_MS;
    if (onExternalLinkRef.current?.(url, userInitiated)) {
      return;
    }
    if (!userInitiated) {
      // Pages may not send you out of Focus by themselves.
      return;
    }
    Linking.openURL(url).catch(() => {});
  }, []);

  const onShouldStartLoadWithRequest = useCallback(
    (request: ShouldStartLoadRequest) => {
      if (request.navigationType === 'click') {
        lastTapAt.current = Date.now();
      }
      const decision = decideNavigation(
        { url: request.url, isTopFrame: request.isTopFrame },
        policyRef.current,
        serviceRef.current,
      );
      switch (decision.action) {
        case 'allow':
          return true;
        case 'block':
          onBlocked({
            reason: decision.reason,
            path: decision.path,
            navigated: false,
          });
          return false;
        case 'openExternally':
          openExternal(decision.url);
          return false;
        case 'ignore':
          return false;
      }
    },
    [onBlocked, openExternal],
  );

  const handleNavigationStateChange = useCallback(
    (nav: WebViewNavigation) => {
      const path = servicePathFromUrl(nav.url, serviceRef.current);
      if (!path) {
        return;
      }
      const reason = blockReasonForPath(
        path,
        policyRef.current,
        serviceRef.current,
        parseUrl(nav.url)?.host,
      );
      if (reason) {
        onBlocked({ reason, path, navigated: true });
      } else if (!nav.loading) {
        onRoute(path);
      }
    },
    [onBlocked, onRoute],
  );

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      const message = parseWebMessage(
        event.nativeEvent.data,
        event.nativeEvent.url,
        serviceRef.current.guardedHosts,
      );
      if (message) {
        onMessage(message);
      }
    },
    [onMessage],
  );

  const contentInset = useMemo(
    () => ({ top: 0, left: 0, right: 0, bottom: bottomInset }),
    [bottomInset],
  );

  const handleLoadStart = useCallback(
    (event: WebViewNavigationEvent) =>
      onLoadStart(
        event.nativeEvent.url,
        event.nativeEvent.navigationType === 'reload',
      ),
    [onLoadStart],
  );

  const handleLoadEnd = useCallback(
    (event: WebViewNavigationEvent | WebViewErrorEvent) =>
      onLoadEnd(event.nativeEvent.url),
    [onLoadEnd],
  );

  const handleError = useCallback(
    (event: WebViewErrorEvent) => {
      const { code } = event.nativeEvent;
      if (!IGNORED_ERROR_CODES.has(code)) {
        onLoadError(code);
      }
    },
    [onLoadError],
  );

  const handleProcessTerminated = useCallback(() => {
    onProcessTerminated();
    webRef.current?.reload();
  }, [onProcessTerminated]);

  return (
    <WebView<object>
      ref={webRef}
      source={source}
      style={styles.web}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
      onNavigationStateChange={handleNavigationStateChange}
      onMessage={handleMessage}
      onLoadStart={handleLoadStart}
      onLoadEnd={handleLoadEnd}
      onError={handleError}
      onContentProcessDidTerminate={handleProcessTerminated}
      injectedJavaScriptBeforeContentLoaded={guardScript}
      injectedJavaScriptBeforeContentLoadedForMainFrameOnly
      applicationNameForUserAgent={
        'suffix' in userAgent ? userAgent.suffix : undefined
      }
      userAgent={'full' in userAgent ? userAgent.full : undefined}
      // Persistent website data store: login survives restarts.
      incognito={false}
      cacheEnabled
      sharedCookiesEnabled={false}
      // Native feel on iPhone.
      allowsBackForwardNavigationGestures
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      allowsLinkPreview={false}
      // No browser bar (‹ › Fertig) above the keyboard.
      hideKeyboardAccessoryView
      dataDetectorTypes="none"
      contentInsetAdjustmentBehavior="never"
      automaticallyAdjustContentInsets={false}
      decelerationRate="normal"
      // Pull-to-refresh lives in the page (guard script), so the spinner
      // appears below Instagram's header like in the app.
      pullToRefreshEnabled={false}
      contentInset={contentInset}
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      fraudulentWebsiteWarningEnabled
      webviewDebuggingEnabled={__DEV__}
    />
  );
}

export const BrowserView = memo(forwardRef(BrowserViewImpl));

const styles = StyleSheet.create({
  web: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
