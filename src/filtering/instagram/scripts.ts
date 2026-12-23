import {
  Controls,
  DEFAULT_CONTROLS,
  HomeFeed,
  policyFor,
} from '../../controls/controls';
import { BlockReason, RouteRule, ServiceRules } from '../engine/types';
import {
  DEFAULT_YOUTUBE_CONTROLS,
  YouTubeControls,
  youtubePolicyFor,
} from '../../controls/youtube';
import { DEFAULT_X_CONTROLS, XControls, xPolicyFor } from '../../controls/x';
import { X_HOME_PATH, X_ORIGIN, X_SERVICE_RULES } from '../x/routes';
import { REDDIT_ORIGIN, REDDIT_SERVICE_RULES } from '../reddit/routes';
import {
  DEFAULT_REDDIT_CONTROLS,
  RedditControls,
  redditPolicyFor,
} from '../../controls/reddit';
import {
  YOUTUBE_ORIGIN,
  YOUTUBE_SERVICE_RULES,
  YOUTUBE_SUBSCRIPTIONS_PATH,
} from '../youtube/routes';
import {
  GUARDED_HOSTS,
  INSTAGRAM_FOLLOWING_PATH,
  INSTAGRAM_INBOX_PATH,
  INSTAGRAM_ORIGIN,
  INSTAGRAM_ROUTE_RULES,
  INSTAGRAM_RULE_VERSION,
  RoutePolicy,
} from './routes';

/** Public app id Instagram's own web client sends with API requests. */
const INSTAGRAM_WEB_APP_ID = '936619743392459';

/**
 * Post labels, matched only as the exact, complete text of a small leaf
 * element near the top of a post. A post is only hidden on an exact
 * match: showing an ad now and then beats hiding a friend's post.
 */
const SPONSORED_LABELS = ['sponsored', 'gesponsert', 'anzeige', 'werbung'];
const SUGGESTED_LABELS = [
  'suggested for you',
  'suggested posts',
  'für dich vorgeschlagen',
  'vorgeschlagen für dich',
  'vorschläge für dich',
  'vorgeschlagene beiträge',
];

/**
 * "Open the app" prompts. Matched on the complete text of a button
 * (exactly, or as its start), or for dialogs on these hints anywhere in
 * a short dialog. Dialogs are answered with "Not now" where possible.
 */
export type AppPrompts = {
  cta: string[];
  hints: string[];
  dismiss: string[];
};

export const APP_PROMPTS: AppPrompts = {
  cta: [
    'app öffnen',
    'in app öffnen',
    'in der app öffnen',
    'app verwenden',
    'app nutzen',
    'app herunterladen',
    'app holen',
    'app laden',
    'app installieren',
    'zur app',
    'zur app wechseln',
    'in der app ansehen',
    'in der app anschauen',
    'in der app fortfahren',
    'weiter in der app',
    'instagram öffnen',
    'instagram-app öffnen',
    'youtube öffnen',
    'youtube-app öffnen',
    'reddit öffnen',
    'reddit-app öffnen',
    'open app',
    'open in app',
    'open the app',
    'open instagram',
    'open youtube',
    'open reddit',
    'use the app',
    'use app',
    'get the app',
    'get app',
    'download app',
    'download the app',
    'install app',
    'install the app',
    'watch in app',
    'watch in the app',
    'view in app',
    'view in the app',
    'continue in app',
    'continue in the app',
    'switch to the app',
    'switch to app',
  ],
  hints: [
    'in der app',
    'in der instagram-app',
    'in der youtube-app',
    'in der reddit-app',
    'instagram-app',
    'instagram app',
    'app öffnen',
    'app verwenden',
    'app herunterladen',
    'zur app',
    'in the app',
    'open app',
    'open the app',
    'open instagram',
    'instagram öffnen',
    'use the app',
    'get the app',
    'download the app',
    // Browser nags that the app does not have.
    'benachrichtigungen aktivieren',
    'turn on notifications',
    'zum home-bildschirm',
    'zum startbildschirm',
    'to your home screen',
  ],
  dismiss: [
    'nicht jetzt',
    'jetzt nicht',
    'später',
    'vielleicht später',
    'nein danke',
    'nein, danke',
    'abbrechen',
    'schließen',
    'weiter im browser',
    'im browser bleiben',
    'im browser fortfahren',
    'weiter im web',
    'im web bleiben',
    'weiter auf der website',
    'auf der website bleiben',
    'not now',
    'maybe later',
    'no thanks',
    'no, thanks',
    'cancel',
    'close',
    'dismiss',
    'continue in browser',
    'stay in browser',
    'continue on web',
    'continue on the web',
    'stay on web',
    'continue to website',
    'continue on website',
  ],
};

export type GuardService = 'instagram' | 'youtube' | 'x' | 'reddit';

/**
 * Keep one tab of a tab list selected on a page (X: "Following" instead
 * of "For you"). While another tab is selected, `hideWhilePending` stays
 * hidden (fail closed) and the wanted tab is clicked.
 */
export type PinTab = {
  path: string;
  index: number;
  /** Tabs to remove, e.g. "For you". */
  hideIndexes: number[];
  /** Remove every other tab (and extras like "+") from the list. */
  onlyTab: boolean;
  hideWhilePending: string;
};

export type GuardConfig = {
  service: GuardService;
  version: string;
  origin: string;
  guardedHosts: string[];
  rules: readonly RouteRule[];
  policy: RoutePolicy;
  /** Blocked routes that silently go elsewhere instead of a block screen. */
  redirects: Partial<Record<BlockReason, string>>;
  /** Elements hidden via CSS (structure/href based, never text). */
  hiddenSelectors: string[];
  /** A page counts as rendered once one of these exists. */
  contentSelector: string;
  pullToRefresh: boolean;
  /** Link targets that open the native Focus search instead. */
  searchPaths: string[];
  /** Entry points hidden via early CSS (matched on href only, never on text). */
  hiddenLinkSelectors: string[];
  /** Hide the app's own bottom tab bar; Focus shows its own. */
  hideAppNav: boolean;
  /** Links that identify the app's bottom bar (by href, never text). */
  navProbes: string;
  /** Links that identify the site's own top header (Focus shows its own). */
  topBarProbes: string;
  /** Paths where that header is hidden; null = everywhere. */
  topBarPaths: string[] | null;
  /** Instagram: author row over feed videos, transparent like the app. */
  overlayVideoHeaders: boolean;
  /** Report horizontal swipes. */
  swipeNav: boolean;
  /**
   * Report when a touch starts on something that scrolls sideways, so
   * the app's tab pager does not take that swipe (Instagram).
   */
  reportHScroll: boolean;
  /**
   * Navigate inside the single-page app (history + popstate) instead of
   * reloading the whole page, verified by fresh content; reload if not.
   */
  spaNavigate: boolean;
  /** Reddit: read the signed-in user's subscribed communities. */
  fetchSubscriptions: boolean;
  pinTab: PinTab | null;
  homeFeed: HomeFeed | 'none';
  followingPath: string;
  inboxPath: string;
  grayscale: boolean;
  sponsoredLabels: string[];
  suggestedLabels: string[];
  webAppId: string;
  /** Instagram: your profile gets the app's profile top (null = off). */
  ownProfilePath: string | null;
  /**
   * Instagram without a Reels window: a Reel someone sent you opens on
   * its own, but swiping on to the next one is blocked.
   */
  singleReel: boolean;
  /** "Open the app" dialogs, bars and buttons (null = leave them). */
  appPrompts: AppPrompts | null;
  /**
   * Instagram: Reels fill the whole screen like in the app, under the
   * status bar (`top`) and behind Focus's tab bar (`bottom`); their
   * controls are moved out of the way. null = off.
   */
  reelInsets: ReelInsets | null;
};

export type ReelInsets = {
  /** Status bar. */
  top: number;
  /** Tab bar, including the home indicator. */
  bottom: number;
  /** Home indicator alone (chats have no tab bar). */
  safeBottom: number;
  /** The whole screen. */
  height: number;
};

export function buildGuardConfig(
  controls: Controls = DEFAULT_CONTROLS,
  grayscale = false,
  /** The signed-in profile: Focus shows the app's header there. */
  ownProfilePath: string | null = null,
  /** Status bar, tab bar and screen height, for full-screen Reels. */
  reelInsets: ReelInsets | null = null,
): GuardConfig {
  const policy = policyFor(controls);
  const hidden: string[] = [];
  if (policy.reels) {
    hidden.push(
      'a[href="/reels/"]',
      'a[href^="/reels/"]',
      'a[href$="/reels/"]',
      'a[href^="https://www.instagram.com/reels/"]',
    );
  }
  if (policy.saved) {
    hidden.push('a[href$="/saved/"]');
  }
  return {
    service: 'instagram',
    version: INSTAGRAM_RULE_VERSION,
    origin: INSTAGRAM_ORIGIN,
    guardedHosts: [...GUARDED_HOSTS],
    rules: INSTAGRAM_ROUTE_RULES,
    policy,
    redirects: { feed: INSTAGRAM_INBOX_PATH },
    hiddenSelectors: [],
    // Real content, not Instagram's loading shell.
    contentSelector:
      'main article, main img, main a[href], form, [role="dialog"]',
    pullToRefresh: true,
    searchPaths: policy.explore ? ['/explore/'] : [],
    hiddenLinkSelectors: hidden,
    hideAppNav: true,
    navProbes: 'a[href="/"], a[href="/explore/"], a[href="/direct/inbox/"]',
    // Your profile gets Focus's app-style header instead. (Home keeps
    // Instagram's own "+ Für dich ⌄ ♥", which already matches the app.)
    topBarProbes:
      'a[href="/accounts/activity/"], a[href^="/accounts/settings"], a[href*="threads."], a[href="/"], a[href^="/direct/inbox"], a[href^="/create"]',
    topBarPaths: ownProfilePath ? [ownProfilePath] : [],
    overlayVideoHeaders: true,
    swipeNav: false,
    reportHScroll: true,
    spaNavigate: true,
    fetchSubscriptions: false,
    pinTab: null,
    homeFeed: controls.homeFeed,
    followingPath: INSTAGRAM_FOLLOWING_PATH,
    inboxPath: INSTAGRAM_INBOX_PATH,
    grayscale,
    sponsoredLabels: controls.hideSponsored ? SPONSORED_LABELS : [],
    suggestedLabels: controls.hideSuggested ? SUGGESTED_LABELS : [],
    webAppId: INSTAGRAM_WEB_APP_ID,
    ownProfilePath,
    singleReel: controls.blockReels,
    appPrompts: APP_PROMPTS,
    reelInsets,
  };
}

/** Base for apps without Instagram's extras. */
function basicConfig(
  service: GuardService,
  origin: string,
  rules: ServiceRules,
  policy: RoutePolicy,
  grayscale: boolean,
): GuardConfig {
  return {
    service,
    version: INSTAGRAM_RULE_VERSION,
    origin,
    guardedHosts: [...rules.guardedHosts],
    rules: rules.rules,
    policy,
    redirects: {},
    hiddenSelectors: [],
    contentSelector: 'main, [role="main"], body > div',
    pullToRefresh: false,
    searchPaths: [],
    hiddenLinkSelectors: [],
    hideAppNav: false,
    navProbes: '',
    topBarProbes: '',
    topBarPaths: null,
    overlayVideoHeaders: false,
    swipeNav: false,
    reportHScroll: false,
    spaNavigate: false,
    fetchSubscriptions: false,
    pinTab: null,
    homeFeed: 'none',
    followingPath: '/',
    inboxPath: '/',
    grayscale,
    sponsoredLabels: [],
    suggestedLabels: [],
    webAppId: '',
    ownProfilePath: null,
    singleReel: false,
    appPrompts: APP_PROMPTS,
    reelInsets: null,
  };
}

/**
 * YouTube (m.youtube.com). Selectors are YouTube's own custom elements,
 * the same ones established Shorts filter lists rely on.
 */
export function buildYouTubeGuardConfig(
  controls: YouTubeControls = DEFAULT_YOUTUBE_CONTROLS,
  grayscale = false,
): GuardConfig {
  const config = basicConfig(
    'youtube',
    YOUTUBE_ORIGIN,
    YOUTUBE_SERVICE_RULES,
    youtubePolicyFor(controls),
    grayscale,
  );
  // Focus has its own tab bar and search.
  const hidden = [
    'ytm-pivot-bar-renderer',
    'ytm-mobile-topbar-renderer button[aria-label*="earch"]',
    'ytm-mobile-topbar-renderer button[aria-label*="uche"]',
  ];
  if (controls.blockShorts) {
    hidden.push(
      'ytm-reel-shelf-renderer',
      'ytm-shorts-lockup-view-model',
      'ytm-rich-section-renderer:has(ytm-shorts-lockup-view-model)',
      'grid-shelf-view-model:has(ytm-shorts-lockup-view-model)',
      'ytm-video-with-context-renderer:has(ytm-thumbnail-overlay-time-status-renderer[data-style="SHORTS"])',
      'ytm-compact-video-renderer:has(ytm-thumbnail-overlay-time-status-renderer[data-style="SHORTS"])',
      'ytm-chip-cloud-chip-renderer:has([aria-label="Shorts"])',
      'yt-tab-shape[tab-title="Shorts"]',
      'a[href^="/shorts"]',
    );
  }
  if (controls.hideRelated) {
    hidden.push(
      'ytm-watch-next-secondary-results-renderer',
      'ytm-item-section-renderer[section-identifier="related-items"]',
      'ytm-compact-autoplay-renderer',
    );
  }
  if (controls.hideComments) {
    hidden.push(
      'ytm-comments-entry-point-header-renderer',
      'ytm-comment-section-renderer',
      'ytm-item-section-renderer[section-identifier="comment-item-section"]',
    );
  }
  return {
    ...config,
    redirects:
      controls.home === 'subscriptions'
        ? { ytHome: YOUTUBE_SUBSCRIPTIONS_PATH }
        : {},
    hiddenSelectors: hidden,
    contentSelector:
      'ytm-browse, ytm-watch, ytm-search, ytm-rich-grid-renderer, ytm-section-list-renderer',
  };
}

/**
 * X (x.com). The home timeline keeps "Following" selected; Erkunden and
 * trends are blocked; X's own bottom bar makes way for Focus's.
 */
export function buildXGuardConfig(
  controls: XControls = DEFAULT_X_CONTROLS,
  grayscale = false,
): GuardConfig {
  const config = basicConfig(
    'x',
    X_ORIGIN,
    X_SERVICE_RULES,
    xPolicyFor(),
    grayscale,
  );
  return {
    ...config,
    hideAppNav: true,
    navProbes:
      'a[href="/home"], a[href="/explore"], a[href="/notifications"], a[href="/messages"]',
    searchPaths: ['/explore'],
    hiddenLinkSelectors: [
      'a[href="/explore"]',
      'a[href^="/i/trends"]',
      'a[href^="/i/premium"]',
      'a[href^="/i/verified"]',
    ],
    hiddenSelectors: [
      '[data-testid="sidebarColumn"]',
      '[data-testid="BottomBar"]',
      // X's bottom bar, also while the app is still loading (then it is
      // not fixed yet, so the probe-based search does not find it).
      'nav[role="navigation"]:has(a[href="/home"]):has(a[href="/notifications"])',
    ],
    pinTab: controls.followingOnly
      ? {
          path: X_HOME_PATH,
          index: 1,
          hideIndexes: [0],
          // Topic tabs (News, Business, …) are algorithmic feeds as well.
          onlyTab: true,
          hideWhilePending: 'section[role="region"]',
        }
      : null,
    contentSelector: '[data-testid="primaryColumn"], main, form',
  };
}

/**
 * Reddit (www.reddit.com, "shreddit"). Home, Popular and All are blocked
 * by route; promoted posts are Reddit's own custom elements.
 */
export function buildRedditGuardConfig(
  grayscale = false,
  /** Your communities' combined feed; "/" goes there instead. */
  homePath: string | null = null,
  controls: RedditControls = DEFAULT_REDDIT_CONTROLS,
): GuardConfig {
  const config = basicConfig(
    'reddit',
    REDDIT_ORIGIN,
    REDDIT_SERVICE_RULES,
    redditPolicyFor(controls),
    grayscale,
  );
  return {
    ...config,
    hiddenLinkSelectors: controls.blockPopular
      ? [
          'a[href^="/r/popular"]',
          'a[href^="/r/all"]',
          'a[href^="/explore"]',
          'a[href^="https://www.reddit.com/r/popular"]',
          'a[href^="https://www.reddit.com/r/all"]',
        ]
      : [],
    redirects:
      homePath && controls.home === 'communities' ? { rHome: homePath } : {},
    fetchSubscriptions: true,
    // Focus shows an app-style header instead of the web one.
    hideAppNav: true,
    topBarProbes:
      'a[href="/"], a[href^="/submit"], a[href="/notifications"], a[href^="https://www.reddit.com/submit"]',
    hiddenSelectors: [
      'shreddit-ad-post',
      'shreddit-comments-page-ad',
      'shreddit-sidebar-ad',
      'reddit-header-large',
      'reddit-header-small',
    ],
    contentSelector: 'shreddit-app, main, shreddit-feed, shreddit-post',
  };
}

/**
 * The in-page guard. Runs at document start in the main frame only.
 *
 * Responsibilities:
 *  - detect SPA route changes (pushState/replaceState/popstate + a cheap poll)
 *  - report routes and blocked routes to the app over the narrow bridge
 *  - hide and pause the page while it sits on a blocked route (fail closed)
 *  - stop clicks on blocked links before Instagram's router sees them
 *  - hide Reels entry points via href-based CSS
 *  - hide Instagram's own bottom tab bar (Focus has a native one) and
 *    report the signed-in user's profile path found in it
 *  - tell the app when a page has settled, so its loading skeleton can go
 *  - apply the home feed mode (Following feed, hidden feed, no feed)
 *  - hide posts labelled as sponsored or suggested (exact label match only)
 *  - grayscale
 *  - pull-to-refresh with the spinner below Instagram's header, as in the app
 *
 * DOM work is driven by one batched MutationObserver, so changes apply
 * before the next paint instead of popping in later.
 *
 * Kept as plain ES5-style JavaScript; it is evaluated inside WKWebView.
 */
const GUARD_SOURCE = String.raw`
(function (config) {
  'use strict';
  var w = window;
  if (w.__focusGuard) {
    w.__focusGuard.configure(config);
    return;
  }

  var STYLE_ID = 'focus-guard-style';
  var BLOCKED_ATTR = 'data-focus-blocked';
  var NAV_ATTR = 'data-focus-ig-nav';
  var PROFILE_PATH = /^\/([A-Za-z0-9._]{1,30})\/$/;
  var NOT_PROFILES = ['explore', 'reels', 'reel', 'direct', 'accounts', 'p', 'stories', 'tv'];
  var ownProfilePath = null;
  var ROUTE_ATTR = 'data-focus-route';
  var HIDDEN_ATTR = 'data-focus-hidden';
  // Elements that may still be filling up are looked at again a few
  // times, spaced out (not all within the first half second).
  var MAX_SCANS = 8;
  var SCAN_GAP_MS = 350;
  var scanned = new WeakMap();
  var lastRedirectAt = 0;
  var BACK_ATTR = 'data-focus-hide-back';
  var PIN_ATTR = 'data-focus-pin-pending';
  var TOP_ATTR = 'data-focus-top';
  var TOP_PATH_ATTR = 'data-focus-top-hidden';
  var OVERLAY_HEAD_ATTR = 'data-focus-overlay-head';
  var PROFILE_ID = 'focus-profile-top';
  var OWN_PROFILE_ATTR = 'data-focus-own-profile';
  var REEL_PATH = /^\/reels?\/([A-Za-z0-9_-]+)\/?(?:comments\/?|liked_by\/?)?$/i;
  var PROFILE_ANY_PATH = /^\/([A-Za-z0-9._]{1,30})\/(?:(?:tagged|reels|saved|reposts)\/)?$/i;
  var PROFILE_TABS_ATTR = 'data-focus-profile-tabs';
  var TAB_ACTIVE_ATTR = 'data-focus-tab-active';
  var SINGLE_REEL_ATTR = 'data-focus-single-reel';
  var REEL_LOCK_ATTR = 'data-focus-reel-lock';
  var singleReelId = null;
  var APP_PROMPT_ATTR = 'data-focus-app-prompt';
  var PROMPT_STATE_ATTR = 'data-focus-prompt';
  var UNLOCK_ATTR = 'data-focus-unlock';
  var DISMISS_WAIT_MS = 1200;
  // The Reel viewer itself, not pages below it (comments, likes).
  var REEL_PAGE = /^\/reels?\/(?:[A-Za-z0-9_-]+\/?)?$/i;
  var REEL_ATTR = 'data-focus-reel';
  var REEL_TOP_ATTR = 'data-focus-reel-top';
  var REEL_LIFT_ATTR = 'data-focus-reel-lift';
  var REEL_GIVE_UP_MS = 2000;
  var SHEET_ATTR = 'data-focus-sheet';
  var STORY_PATH = /^\/stories\//i;
  // A video this tall is a full-screen viewer; feed videos are at most
  // about 60 % of the screen.
  var VIEWER_MIN = 0.72;
  var reelItems = new WeakMap();
  var reelVideoSince = 0;
  var reelMode = null;
  var reelGap = null;
  var reelHeaderAt = 0;
  var viewing = false;
  var sheetOpen = false;
  var swipeGuarded = false;
  var swipeStart = null;
  var frozen = new WeakMap();
  var profile = null;
  var profileFor = null;
  var profileTriedAt = 0;
  var OVERLAY_HOST_ATTR = 'data-focus-overlay-host';
  var OVERLAY_MEDIA_ATTR = 'data-focus-overlay-media';
  var OVERLAY_DONE_ATTR = 'data-focus-overlay';
  var PIN_HIDE_ATTR = 'data-focus-pin-hide';
  var lastPinClick = 0;
  var PTR_ID = 'focus-ptr';
  var PTR_SPACER_ATTR = 'data-focus-ptr-spacer';
  var PTR_THRESHOLD = 70;
  var ptrState = 'idle';
  var ptrPath = null;
  var ptrTimer = null;
  var ptrPull = 0;
  var touching = false;
  var SETTLE_QUIET_MS = 250;
  var SETTLE_MAX_MS = 2500;
  // Once real content is there, the page counts as ready shortly after,
  // even if the site keeps changing the DOM (Instagram always does).
  var CONTENT_GRACE_MS = 300;
  var contentSeenAt = 0;
  var OLD_ATTR = 'data-focus-old';
  var SPA_VERIFY_MS = 1500;
  var settlePath = null;
  var settleDeadline = 0;
  var settleTimer = null;
  var domWorkScheduled = false;
  var lastDomWork = 0;
  var DOM_WORK_MIN_GAP_MS = 120;
  var SAFE_PATH = /^\/[A-Za-z0-9._\-\/@+]*(\?[A-Za-z0-9_=&%.+\-]*)?$/;
  var rules = [];
  var lastRoutePath = null;
  var lastAllowedPath = null;
  var blocked = false;
  var mediaTimer = null;

  function post(message) {
    try {
      var bridge = w.ReactNativeWebView;
      if (bridge && typeof bridge.postMessage === 'function') {
        bridge.postMessage(JSON.stringify(message));
      }
    } catch (e) {}
  }

  // Whether to look at an element (again): a few times, spaced out.
  function due(kind, el) {
    var seen = scanned.get(el);
    if (!seen) {
      seen = {};
      scanned.set(el, seen);
    }
    var now = Date.now();
    var entry = seen[kind] || (seen[kind] = { n: 0, at: 0 });
    if (entry.n >= MAX_SCANS || (entry.n > 0 && now - entry.at < SCAN_GAP_MS)) {
      return false;
    }
    entry.n++;
    entry.at = now;
    return true;
  }

  // ---- ads and suggestions: removed before Instagram draws them ------
  //
  // Instagram's feed is a virtual list: it measures every post and keeps
  // the total as padding. Hiding a post afterwards makes it recalculate,
  // and the feed jumps. So the posts are taken out of the data instead,
  // while the page parses it; they never exist for the list.

  var FEED_KEY = 'xdt_api__v1__feed__timeline__connection';
  var kept = {};

  function unwantedKind(node) {
    if (!node || typeof node !== 'object') {
      return null;
    }
    var media = node.media || {};
    if (
      config.sponsoredLabels.length &&
      (node.ad || media.ad_id || media.is_sponsored === true || media.product_type === 'ad')
    ) {
      return 'sponsored';
    }
    if (config.suggestedLabels.length && (node.suggested_users || node.explore_story)) {
      return 'suggested';
    }
    return null;
  }

  function pruneEdges(edges) {
    var rest = [];
    var spare = null;
    var hidden = [];
    for (var i = 0; i < edges.length; i++) {
      var kind = unwantedKind(edges[i] && edges[i].node);
      if (!kind) {
        rest.push(edges[i]);
      } else {
        hidden.push(kind);
        if (kind === 'suggested' && edges[i].node.explore_story) {
          spare = edges[i];
        }
      }
    }
    if (!rest.length && hidden.length) {
      // Never hand over an empty page: the list would stop loading.
      if (!spare) {
        return edges;
      }
      var story = spare.node.explore_story;
      var code = (story.media && story.media.code) || (spare.node.media && spare.node.media.code);
      if (code) {
        kept[code] = true;
      }
      rest.push(spare);
      hidden.splice(hidden.indexOf('suggested'), 1);
    }
    for (var j = 0; j < hidden.length; j++) {
      post({ type: 'CONTENT_HIDDEN', kind: hidden[j] });
    }
    return rest;
  }

  function pruneData(data, depth) {
    if (!data || typeof data !== 'object' || depth > 24) {
      return;
    }
    if (Array.isArray(data)) {
      for (var i = 0; i < data.length; i++) {
        pruneData(data[i], depth + 1);
      }
      return;
    }
    var feed = data[FEED_KEY];
    if (feed && Array.isArray(feed.edges)) {
      feed.edges = pruneEdges(feed.edges);
    }
    if (config.sponsoredLabels.length) {
      var stories = data.xdt_injected_story_units;
      if (stories && Array.isArray(stories.ad_media_items)) {
        stories.ad_media_items = [];
      }
      if (data.xdt_injected_reels_units) {
        delete data.xdt_injected_reels_units;
      }
    }
    for (var key in data) {
      if (key !== FEED_KEY && data[key] && typeof data[key] === 'object') {
        pruneData(data[key], depth + 1);
      }
    }
  }

  function hookData() {
    if (config.service !== 'instagram') {
      return;
    }
    var parse = JSON.parse;
    JSON.parse = function (text) {
      var data = parse.apply(this, arguments);
      if (
        typeof text === 'string' &&
        (text.indexOf(FEED_KEY) !== -1 || text.indexOf('xdt_injected_') !== -1)
      ) {
        try {
          pruneData(data, 0);
        } catch (e) {}
      }
      return data;
    };
    if (w.Response && w.Response.prototype && w.Response.prototype.json) {
      var json = w.Response.prototype.json;
      w.Response.prototype.json = function () {
        return json.apply(this, arguments).then(function (data) {
          try {
            pruneData(data, 0);
          } catch (e) {}
          return data;
        });
      };
    }
  }

  function isGuardedHost() {
    return config.guardedHosts.indexOf(location.hostname) !== -1;
  }

  function reasonFor(path, host) {
    var currentHost = host || location.hostname;
    for (var i = 0; i < rules.length; i++) {
      if (rules[i].host && rules[i].host !== currentHost) {
        continue;
      }
      if (rules[i].re.test(path)) {
        if (rules[i].effect === 'allow') {
          return null;
        }
        return config.policy[rules[i].reason] === false ? null : rules[i].reason;
      }
    }
    return null;
  }

  function cssText() {
    var css = 'html[' + BLOCKED_ATTR + '] body{visibility:hidden!important;}';
    // No scrollbars anywhere, like the native app (inner scrollers too).
    css += '*{scrollbar-width:none!important;}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important;}';
    if (config.hiddenLinkSelectors.length) {
      css += config.hiddenLinkSelectors.join(',') + '{display:none!important;}';
    }
    if (config.hideAppNav) {
      css += '[' + NAV_ATTR + ']{display:none!important;}';
    }
    if (config.hiddenSelectors.length) {
      css += config.hiddenSelectors.join(',') + '{display:none!important;}';
    }
    if (config.service === 'instagram') {
      // Fallback for posts that slipped through: blanked in place. Their
      // height must not change, or the feed jumps (see hookData).
      var H = '[' + HIDDEN_ATTR + ']';
      css +=
        H + '{visibility:hidden!important;position:relative!important;pointer-events:none!important;}' +
        H + ' *{visibility:hidden!important;}' +
        H + '::after{content:"Werbung ausgeblendet";visibility:visible;position:absolute;left:0;right:0;top:50%;' +
        'text-align:center;color:#8e8e8e;font:13px -apple-system,system-ui,sans-serif;}' +
        '[' + HIDDEN_ATTR + '="suggested"]::after{content:"Vorschlag ausgeblendet";}';
      // What gives a web page away on a phone: grey tap flashes, link and
      // image menus, text selection on buttons, double-tap zoom.
      css +=
        '*{-webkit-tap-highlight-color:transparent!important;}' +
        'html{-webkit-text-size-adjust:100%;touch-action:manipulation;}' +
        'a,button,[role="button"],[role="tab"],[role="link"],img,video,svg,nav,header{' +
        '-webkit-touch-callout:none!important;-webkit-user-select:none!important;user-select:none!important;}';
    } else {
      css += '[' + HIDDEN_ATTR + ']{display:none!important;}';
    }
    css +=
      '#' + PTR_ID + '{position:fixed;left:50%;width:28px;height:28px;margin-left:-14px;' +
      'z-index:2147483646;pointer-events:none;opacity:0;}' +
      '#' + PTR_ID + '.spin svg{animation:focus-ptr-spin .9s steps(8) infinite;}' +
      '@keyframes focus-ptr-spin{to{transform:rotate(360deg);}}' +
      '[' + PTR_SPACER_ATTR + ']{transition:height .2s ease;overflow:hidden;}';
    if (config.topBarProbes) {
      css += 'html[' + TOP_PATH_ATTR + '] [' + TOP_ATTR + ']{display:none!important;}';
    }
    if (config.ownProfilePath) {
      var P = '#' + PROFILE_ID;
      css +=
        'html[' + OWN_PROFILE_ATTR + '] main header{display:none!important;}' +
        P + '{padding:14px 16px 6px;font:15px/1.3 -apple-system,system-ui,sans-serif;}' +
        P + ' .fp-row{display:flex;align-items:center;gap:22px;}' +
        P + ' .fp-pic{position:relative;flex:0 0 auto;width:86px;height:86px;}' +
        P + ' .fp-pic img{width:86px;height:86px;border-radius:50%;object-fit:cover;display:block;}' +
        P + ' .fp-add{position:absolute;right:-2px;bottom:-2px;width:26px;height:26px;border-radius:13px;' +
        'background:#262626;color:#fff;border:3px solid rgb(var(--ig-primary-background,255,255,255));' +
        'display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1;font-weight:500;}' +
        P + ' .fp-right{flex:1;min-width:0;}' +
        P + ' .fp-name{font-weight:600;font-size:16px;margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
        P + ' .fp-stats{display:flex;justify-content:space-between;}' +
        P + ' .fp-stat b{display:block;font-size:18px;font-weight:700;}' +
        P + ' .fp-stat span{font-size:15px;}' +
        P + ' .fp-bio{margin-top:10px;white-space:pre-wrap;}' +
        P + ' .fp-buttons{display:flex;gap:6px;margin-top:14px;}' +
        P + ' .fp-btn{flex:1;height:34px;border-radius:9px;border:0;background:rgba(128,128,128,.16);' +
        'color:inherit;font:600 15px -apple-system,system-ui,sans-serif;}';
    }
    if (config.service === 'instagram') {
      // Profile tabs like the app: icons only, evenly spread, a line
      // under the one you are on.
      var T = '[' + PROFILE_TABS_ATTR + ']';
      css +=
        T + '{display:flex!important;align-items:stretch!important;justify-content:space-around!important;' +
        'gap:0!important;margin:0!important;padding:0!important;border-top:0!important;' +
        'border-bottom:.5px solid rgba(128,128,128,.3)!important;}' +
        T + '>*{flex:1 1 0!important;margin:0!important;min-width:0!important;}' +
        T + ' a{display:flex!important;align-items:center!important;justify-content:center!important;' +
        'width:100%!important;height:44px!important;margin:0!important;padding:0!important;border:0!important;' +
        'font-size:0!important;letter-spacing:0!important;position:relative!important;opacity:.5;}' +
        T + ' a svg{width:24px!important;height:24px!important;}' +
        T + ' a[' + TAB_ACTIVE_ATTR + ']{opacity:1;}' +
        T + ' a[' + TAB_ACTIVE_ATTR + ']::after{content:"";position:absolute;left:12%;right:12%;bottom:0;' +
        'height:1.5px;background:currentColor;}';
    }
    if (config.appPrompts) {
      css +=
        '[' + APP_PROMPT_ATTR + '],' +
        'a[href^="instagram:"],a[href^="youtube:"],a[href^="vnd.youtube:"],a[href^="reddit:"],' +
        'a[href^="twitter:"],a[href^="intent:"],a[href*="apps.apple.com/"],a[href*="itunes.apple.com/"]' +
        '{display:none!important;}' +
        // A hidden prompt may have locked the page's scrolling.
        'html[' + UNLOCK_ATTR + '],html[' + UNLOCK_ATTR + '] body{overflow:auto!important;}';
    }
    if (config.reelInsets) {
      // Full-screen Reels: black behind everything, Instagram's controls
      // moved below the status bar and above the tab bar.
      css +=
        'html[' + REEL_ATTR + '],html[' + REEL_ATTR + '] body{background:#000!important;}' +
        'html[' + REEL_ATTR + '] [' + REEL_TOP_ATTR + ']{translate:0 var(--focus-reel-top,0px)!important;}' +
        'html[' + REEL_ATTR + '] [' + REEL_LIFT_ATTR + ']{translate:0 calc(-1 * var(--focus-reel-lift,0px))!important;}' +
        // The page may be a little taller than the screen (see layoutReel):
        // sheets still end at the screen's edge.
        'html[' + REEL_ATTR + '] [' + SHEET_ATTR + ']{bottom:var(--focus-reel-gap,0px)!important;' +
        'max-height:calc(100% - var(--focus-reel-gap,0px))!important;}';
    }
    if (config.singleReel) {
      css +=
        'html[' + SINGLE_REEL_ATTR + '] [' + REEL_LOCK_ATTR + '],' +
        'html[' + SINGLE_REEL_ATTR + '][' + REEL_LOCK_ATTR + ']{overflow:hidden!important;' +
        'overscroll-behavior:none!important;scroll-snap-type:none!important;touch-action:pan-x!important;}';
    }
    if (config.overlayVideoHeaders) {
      css +=
        // The video takes over the author row's height (scaled to fill it),
        // so the post stays exactly as tall as Instagram measured it.
        '[' + OVERLAY_HOST_ATTR + ']{position:relative!important;overflow:hidden!important;}' +
        '[' + OVERLAY_MEDIA_ATTR + ']{margin-bottom:var(--focus-head)!important;' +
        'transform:scale(var(--focus-fill))!important;transform-origin:100% 0!important;}' +
        '[' + OVERLAY_HEAD_ATTR + ']{position:absolute!important;top:0;left:0;right:0;z-index:5;' +
        'background:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,0))!important;' +
        'text-shadow:0 1px 2px rgba(0,0,0,.45);}' +
        '[' + OVERLAY_HEAD_ATTR + '],[' + OVERLAY_HEAD_ATTR + '] *{color:#fff!important;}' +
        '[' + OVERLAY_HEAD_ATTR + '] svg[aria-label]{fill:#fff!important;}';
    }
    if (config.pinTab) {
      css +=
        'html[' + PIN_ATTR + '] ' + config.pinTab.hideWhilePending +
        '{visibility:hidden!important;}' +
        '[' + PIN_HIDE_ATTR + ']{display:none!important;}';
    }
    if (config.homeFeed === 'following') {
      // The Following feed's back arrow leads to the "For you" feed.
      css += '[' + BACK_ATTR + ']{visibility:hidden!important;pointer-events:none!important;}';
    }
    if (config.homeFeed === 'hidden') {
      css +=
        'html[' + ROUTE_ATTR + '="home"] main article{display:none!important;}' +
        'html[' + ROUTE_ATTR + '="home"] main::after{content:"Feed ausgeblendet – Stories oben, Nachrichten über Unscroll.";' +
        'display:block;text-align:center;padding:48px 32px;color:#8e8e8e;' +
        'font:15px/1.4 -apple-system,system-ui,sans-serif;}';
    }
    if (config.grayscale) {
      // On the root element a filter does not break position:fixed.
      css += 'html{filter:grayscale(1)!important;}';
    }
    return css;
  }

  function ensureStyle(force) {
    var root = document.documentElement;
    if (!root) {
      return;
    }
    var el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      (document.head || root).appendChild(el);
      force = true;
    }
    if (force) {
      el.textContent = cssText();
    }
  }

  function pauseMedia() {
    var media = document.querySelectorAll('video, audio');
    for (var i = 0; i < media.length; i++) {
      try {
        if (!media[i].paused) {
          media[i].pause();
        }
      } catch (e) {}
    }
  }

  function setBlocked(on) {
    blocked = on;
    var root = document.documentElement;
    if (root) {
      if (on) {
        root.setAttribute(BLOCKED_ATTR, '');
      } else {
        root.removeAttribute(BLOCKED_ATTR);
      }
    }
    if (on) {
      pauseMedia();
      if (!mediaTimer) {
        mediaTimer = setInterval(pauseMedia, 400);
      }
    } else if (mediaTimer) {
      clearInterval(mediaTimer);
      mediaTimer = null;
    }
  }

  // Instagram's bottom bar: a fixed element in the lower half of the
  // viewport that contains the home, search or inbox link. Found by
  // structure and href, never by (localised) text.
  function bottomBarFor(anchor) {
    var el = anchor.parentElement;
    for (var depth = 0; el && el !== document.body && depth < 10; depth++) {
      var position = w.getComputedStyle(el).position;
      if (position === 'fixed' || position === 'sticky') {
        var rect = el.getBoundingClientRect();
        var viewport = w.innerHeight || document.documentElement.clientHeight;
        if (rect.height > 0 && rect.height < 140 && rect.top > viewport / 2) {
          return el;
        }
        return null;
      }
      el = el.parentElement;
    }
    return null;
  }

  function reportOwnProfile(bar) {
    var links = bar.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var match = PROFILE_PATH.exec(links[i].getAttribute('href') || '');
      if (
        match &&
        NOT_PROFILES.indexOf(match[1].toLowerCase()) === -1 &&
        links[i].querySelector('img')
      ) {
        if (match[0] !== ownProfilePath) {
          ownProfilePath = match[0];
          post({ type: 'OWN_PROFILE', path: ownProfilePath });
        }
        return;
      }
    }
  }

  // ---- pull to refresh -------------------------------------------

  function canRefresh(path) {
    if (!config.pullToRefresh) {
      return false;
    }
    if (path === '/' || path === config.inboxPath) {
      return true;
    }
    var match = PROFILE_PATH.exec(path);
    return !!match && NOT_PROFILES.indexOf(match[1].toLowerCase()) === -1;
  }

  // Bottom edge of Instagram's fixed/sticky top bar, or 0.
  function headerBottom() {
    if (typeof document.elementFromPoint !== 'function') {
      return 0;
    }
    var el = document.elementFromPoint((w.innerWidth || 0) / 2, 4);
    for (var depth = 0; el && el !== document.body && depth < 12; depth++) {
      var position = w.getComputedStyle(el).position;
      if (position === 'fixed' || position === 'sticky') {
        var rect = el.getBoundingClientRect();
        return rect.top <= 2 && rect.height < 160 ? rect.bottom : 0;
      }
      el = el.parentElement;
    }
    return 0;
  }

  function spinnerSvg() {
    var lines = '';
    for (var i = 0; i < 8; i++) {
      lines +=
        '<line x1="14" y1="3.5" x2="14" y2="8.5" opacity="' + (1 - i * 0.11).toFixed(2) +
        '" transform="rotate(' + i * -45 + ' 14 14)"/>';
    }
    return (
      '<svg viewBox="0 0 28 28" width="28" height="28"><g stroke="#8e8e8e" ' +
      'stroke-width="2.6" stroke-linecap="round">' + lines + '</g></svg>'
    );
  }

  function ptrElement() {
    var el = document.getElementById(PTR_ID);
    if (!el && document.body) {
      el = document.createElement('div');
      el.id = PTR_ID;
      el.innerHTML = spinnerSvg();
      document.body.appendChild(el);
    }
    return el;
  }

  function resetPtr() {
    ptrState = 'idle';
    ptrPull = 0;
    var el = document.getElementById(PTR_ID);
    if (el) {
      el.style.opacity = '0';
      el.className = '';
    }
  }

  function onScrollForPtr() {
    if (ptrState === 'refreshing') {
      return;
    }
    var y = w.scrollY || w.pageYOffset || 0;
    if (y >= 0 || !touching || !canRefresh(location.pathname)) {
      if (ptrState === 'pulling' && !touching) {
        resetPtr();
      }
      return;
    }
    var el = ptrElement();
    if (!el) {
      return;
    }
    ptrState = 'pulling';
    ptrPull = -y;
    el.style.top = headerBottom() + Math.max(4, ptrPull / 2 - 14) + 'px';
    el.style.opacity = String(Math.min(1, ptrPull / PTR_THRESHOLD));
    el.firstChild.style.transform = 'rotate(' + Math.round(ptrPull * 3) + 'deg)';
  }

  // Ends a refresh that did not replace the page (offline, navigation).
  function finishRefresh() {
    if (ptrTimer) {
      clearTimeout(ptrTimer);
      ptrTimer = null;
    }
    var spacers = document.querySelectorAll('[' + PTR_SPACER_ATTR + ']');
    for (var i = 0; i < spacers.length; i++) {
      spacers[i].parentNode.removeChild(spacers[i]);
    }
    ptrPath = null;
    resetPtr();
  }

  function startRefresh() {
    ptrState = 'refreshing';
    ptrPath = location.pathname;
    ptrTimer = setTimeout(finishRefresh, 8000);
    var el = ptrElement();
    var top = headerBottom();
    // Keep a gap below the header while refreshing, like the app.
    var main = document.querySelector('main');
    if (main && main.parentNode) {
      var spacer = document.createElement('div');
      spacer.setAttribute(PTR_SPACER_ATTR, '');
      spacer.style.height = '0px';
      main.parentNode.insertBefore(spacer, main);
      setTimeout(function () {
        spacer.style.height = '52px';
      }, 0);
    }
    if (el) {
      el.className = 'spin';
      el.firstChild.style.transform = '';
      el.style.top = top + 12 + 'px';
      el.style.opacity = '1';
    }
    setTimeout(function () {
      // Indirection only so tests can observe the reload.
      (w.__focusReloadForTests || location.reload.bind(location))();
    }, 450);
  }

  function onTouchEnd() {
    touching = false;
    if (ptrState !== 'pulling') {
      return;
    }
    if (ptrPull >= PTR_THRESHOLD) {
      startRefresh();
    } else {
      resetPtr();
    }
  }

  // ---- compact tab bar while scrolling down ------------------------

  var SCROLL_STEP = 10;
  var SCROLL_TOP_ZONE = 60;
  var lastScrollY = 0;
  var compact = false;

  function setCompact(next) {
    if (next !== compact) {
      compact = next;
      post({ type: 'SCROLL_STATE', compact: next });
    }
  }

  // Page scroll, or an inner scroller that fills the screen (X, Reddit).
  function onScrollForBar(event) {
    var target = event && event.target;
    var y;
    if (
      !target ||
      target === w ||
      target === document ||
      target === document.documentElement ||
      target === document.body
    ) {
      y = w.scrollY || 0;
    } else if (target.clientHeight > (w.innerHeight || 0) * 0.6) {
      y = target.scrollTop || 0;
    } else {
      return;
    }
    if (y < SCROLL_TOP_ZONE) {
      setCompact(false);
    } else if (y - lastScrollY > SCROLL_STEP) {
      setCompact(true);
    } else if (lastScrollY - y > SCROLL_STEP) {
      setCompact(false);
    }
    if (Math.abs(y - lastScrollY) > SCROLL_STEP || y < SCROLL_TOP_ZONE) {
      lastScrollY = y;
    }
  }

  // ---- horizontal swipe (Instagram: feed <-> messages) ---------------

  var SWIPE_MIN_X = 80;
  var SWIPE_MAX_Y = 45;
  var SWIPE_MAX_MS = 600;
  var EDGE = 24;
  var swipe = null;

  // Swipes that start in something that scrolls or slides sideways
  // (story tray, carousels) belong to that element.
  function inHorizontalScroller(el) {
    for (var depth = 0; el && el !== document.body && depth < 25; depth++) {
      if (el.nodeType === 1) {
        if (el.scrollWidth > el.clientWidth + 4) {
          var overflow = w.getComputedStyle(el).overflowX;
          if (overflow === 'auto' || overflow === 'scroll') {
            return true;
          }
        }
        if (el.tagName === 'UL' && el.children.length > 1 && el.closest('article')) {
          return true;
        }
      }
      el = el.parentNode;
    }
    return false;
  }

  var hScrollActive = false;

  function endHScroll() {
    if (hScrollActive) {
      hScrollActive = false;
      post({ type: 'H_SCROLL', active: false });
    }
  }

  function onSwipeStart(event) {
    swipe = null;
    endHScroll();
    if (config.reportHScroll && event.target && inHorizontalScroller(event.target)) {
      hScrollActive = true;
      post({ type: 'H_SCROLL', active: true });
    }
    if (!config.swipeNav || !event.touches || event.touches.length !== 1) {
      return;
    }
    var t = event.touches[0];
    var width = w.innerWidth || 0;
    if (t.clientX < EDGE || t.clientX > width - EDGE || inHorizontalScroller(event.target)) {
      return;
    }
    swipe = { x: t.clientX, y: t.clientY, at: Date.now() };
  }

  function onSwipeEnd(event) {
    endHScroll();
    var start = swipe;
    swipe = null;
    if (!start || !event.changedTouches || !event.changedTouches.length) {
      return;
    }
    var t = event.changedTouches[0];
    var dx = t.clientX - start.x;
    var dy = t.clientY - start.y;
    if (
      Math.abs(dx) >= SWIPE_MIN_X &&
      Math.abs(dy) <= SWIPE_MAX_Y &&
      Date.now() - start.at <= SWIPE_MAX_MS
    ) {
      post({ type: 'SWIPE', direction: dx < 0 ? 'left' : 'right' });
    }
  }

  // The Following feed's header starts with a back arrow to "For you".
  // Find whatever is tappable at the header's left edge and hide it
  // (keeping its space, so the title does not jump).
  function hideFollowingBackLink() {
    if (
      config.homeFeed !== 'following' ||
      location.pathname !== '/' ||
      typeof document.elementFromPoint !== 'function'
    ) {
      return;
    }
    var bottom = headerBottom();
    var el = document.elementFromPoint(28, bottom ? bottom / 2 : 24);
    for (var depth = 0; el && el !== document.body && depth < 8; depth++) {
      if (el.hasAttribute && el.hasAttribute(BACK_ATTR)) {
        return;
      }
      if (el.matches && el.matches('a, button, [role="button"], [role="link"]')) {
        var rect = el.getBoundingClientRect();
        if (rect.left < 60 && rect.width < 90 && rect.height < 80) {
          el.setAttribute(BACK_ATTR, '');
        }
        return;
      }
      el = el.parentElement;
    }
  }

  // The site's own header: a sticky/fixed element at the top that holds
  // one of the probe links – or, if it scrolls with the page, the widest
  // full-width row at the very top around it.
  function topBarFor(anchor) {
    var el = anchor.parentElement;
    var row = null;
    var width = w.innerWidth || document.documentElement.clientWidth;
    for (var depth = 0; el && el !== document.body && depth < 12; depth++) {
      var position = w.getComputedStyle(el).position;
      var rect = el.getBoundingClientRect();
      if (position === 'fixed' || position === 'sticky') {
        return rect.height > 0 && rect.height < 140 && rect.top < 40 ? el : null;
      }
      if (rect.height > 90) {
        break;
      }
      if (rect.top <= 12 && rect.height >= 28 && rect.width >= width * 0.9) {
        row = el;
      }
      el = el.parentElement;
    }
    return row;
  }

  function onTopBarPath() {
    if (config.topBarPaths === null) {
      return true;
    }
    var path = (location.pathname || '/').toLowerCase();
    for (var i = 0; i < config.topBarPaths.length; i++) {
      if (config.topBarPaths[i].toLowerCase() === path) {
        return true;
      }
    }
    return false;
  }

  function tidyTopBar() {
    if (!config.topBarProbes) {
      return;
    }
    var root = document.documentElement;
    if (root) {
      if (onTopBarPath()) {
        root.setAttribute(TOP_PATH_ATTR, '');
      } else {
        root.removeAttribute(TOP_PATH_ATTR);
      }
    }
    var probes = document.querySelectorAll(config.topBarProbes);
    for (var i = 0; i < probes.length; i++) {
      if (!probes[i].closest('[' + TOP_ATTR + ']')) {
        var bar = topBarFor(probes[i]);
        if (bar) {
          bar.setAttribute(TOP_ATTR, '');
        }
      }
    }
    if (config.topBarPaths && onTopBarPath()) {
      markTopRowAtPoint();
    }
  }

  // If no link gave the header away: whatever full-width row sits at the
  // very top of the unscrolled page on such a path is the header.
  function markTopRowAtPoint() {
    if (
      typeof document.elementFromPoint !== 'function' ||
      (w.scrollY || 0) > 5 ||
      document.querySelector('[' + TOP_ATTR + ']')
    ) {
      return;
    }
    var width = w.innerWidth || document.documentElement.clientWidth;
    var node = document.elementFromPoint(width / 2, 20);
    var row = null;
    for (var depth = 0; node && node !== document.body && depth < 15; depth++) {
      var rect = node.getBoundingClientRect();
      if (rect.height > 100) {
        break;
      }
      if (rect.top <= 12 && rect.height >= 36 && rect.width >= width * 0.9) {
        row = node;
      }
      node = node.parentElement;
    }
    if (row && !row.closest('#' + PROFILE_ID) && !row.querySelector('img, video')) {
      row.setAttribute(TOP_ATTR, '');
    }
  }

  // ---- your profile, like the app ----------------------------------

  function compactCount(n) {
    if (n < 10000) {
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    if (n < 1000000) {
      return (Math.round(n / 100) / 10).toString().replace('.', ',') + ' Tsd.';
    }
    return (Math.round(n / 100000) / 10).toString().replace('.', ',') + ' Mio.';
  }

  // Your own numbers, read with your own session (like the search).
  function fetchProfile(username) {
    if (Date.now() - profileTriedAt < 15000) {
      return;
    }
    profileTriedAt = Date.now();
    fetch('/api/v1/users/web_profile_info/?username=' + encodeURIComponent(username), {
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        'X-IG-App-ID': config.webAppId,
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (json) {
        var user = json && json.data && json.data.user;
        if (!user) {
          return;
        }
        var count = function (edge) {
          return edge && typeof edge.count === 'number' ? edge.count : 0;
        };
        var pic = String(user.profile_pic_url_hd || user.profile_pic_url || '');
        profile = {
          name: String(user.full_name || username).slice(0, 80),
          bio: String(user.biography || '').slice(0, 300),
          pic: /^https:\/\//.test(pic) ? pic : '',
          posts: count(user.edge_owner_to_timeline_media),
          followers: count(user.edge_followed_by),
          following: count(user.edge_follow)
        };
        profileFor = username;
        safeCheck();
      })
      .catch(function () {});
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function openPath(path, event) {
    stop(event);
    navigate(path);
  }

  function buildProfileTop(own) {
    var top = el('div');
    top.id = PROFILE_ID;
    var row = el('div', 'fp-row');
    var picBox = el('div', 'fp-pic');
    if (profile.pic) {
      var img = el('img');
      img.src = profile.pic;
      img.alt = '';
      picBox.appendChild(img);
    }
    var add = el('button', 'fp-add', '+');
    add.setAttribute('aria-label', 'Story erstellen');
    add.addEventListener('click', function (event) {
      stop(event);
      post({ type: 'CREATE' });
    });
    picBox.appendChild(add);
    var right = el('div', 'fp-right');
    right.appendChild(el('div', 'fp-name', profile.name));
    var stats = el('div', 'fp-stats');
    var pairs = [
      [profile.posts, 'Beiträge', ''],
      [profile.followers, 'Follower', 'followers/'],
      [profile.following, 'Gefolgt', 'following/']
    ];
    for (var i = 0; i < pairs.length; i++) {
      var stat = el('div', 'fp-stat');
      if (pairs[i][2]) {
        stat.setAttribute('role', 'button');
        stat.addEventListener('click', openPath.bind(null, own + pairs[i][2]));
      }
      stat.appendChild(el('b', '', compactCount(pairs[i][0])));
      stat.appendChild(el('span', '', pairs[i][1]));
      stats.appendChild(stat);
    }
    right.appendChild(stats);
    row.appendChild(picBox);
    row.appendChild(right);
    top.appendChild(row);
    if (profile.bio) {
      top.appendChild(el('div', 'fp-bio', profile.bio));
    }
    var buttons = el('div', 'fp-buttons');
    var edit = el('button', 'fp-btn', 'Bearbeiten');
    edit.addEventListener('click', function (event) {
      stop(event);
      navigate('/accounts/edit/');
    });
    var share = el('button', 'fp-btn', 'Profil teilen');
    share.addEventListener('click', function (event) {
      stop(event);
      post({ type: 'SHARE', url: 'https://www.instagram.com' + own });
    });
    buttons.appendChild(edit);
    buttons.appendChild(share);
    top.appendChild(buttons);
    return top;
  }

  // The row of profile tabs (posts, Reels, tagged, …): the smallest
  // element that holds at least two of the profile's own tab links.
  // Found by href, never by text.
  function profileTabs() {
    var match = PROFILE_ANY_PATH.exec(location.pathname || '');
    if (!match || NOT_PROFILES.indexOf(match[1].toLowerCase()) !== -1) {
      return;
    }
    var base = '/' + match[1].toLowerCase() + '/';
    var suffixes = ['', 'reels/', 'tagged/', 'saved/', 'reposts/'];
    var links = document.querySelectorAll('main a[href]');
    var tabs = [];
    for (var i = 0; i < links.length; i++) {
      var href = (links[i].getAttribute('href') || '').toLowerCase();
      if (href.indexOf(base) === 0 && suffixes.indexOf(href.slice(base.length)) !== -1) {
        tabs.push(links[i]);
      }
    }
    var row = null;
    for (var j = 0; j < tabs.length && !row; j++) {
      var href2 = (tabs[j].getAttribute('href') || '').toLowerCase();
      if (href2 === base) {
        continue;
      }
      for (var el = tabs[j].parentElement; el && el.tagName !== 'MAIN'; el = el.parentElement) {
        var inside = 0;
        for (var k = 0; k < tabs.length; k++) {
          if (el.contains(tabs[k])) {
            inside++;
          }
        }
        if (inside >= 2) {
          row = el;
          break;
        }
      }
    }
    if (!row) {
      return;
    }
    row.setAttribute(PROFILE_TABS_ATTR, '');
    var here = (location.pathname || '').toLowerCase();
    for (var m = 0; m < tabs.length; m++) {
      if (!row.contains(tabs[m])) {
        continue;
      }
      var active = (tabs[m].getAttribute('href') || '').toLowerCase() === here;
      if (active !== tabs[m].hasAttribute(TAB_ACTIVE_ATTR)) {
        if (active) {
          tabs[m].setAttribute(TAB_ACTIVE_ATTR, '');
        } else {
          tabs[m].removeAttribute(TAB_ACTIVE_ATTR);
        }
      }
    }
  }

  // Only when Instagram's own profile header is there to replace (and
  // the numbers are known); otherwise the web version simply stays.
  function ownProfileTop() {
    var own = config.ownProfilePath;
    var root = document.documentElement;
    var existing = document.getElementById(PROFILE_ID);
    var onOwn = !!own && (location.pathname || '').toLowerCase() === own.toLowerCase();
    if (!onOwn) {
      if (existing) {
        existing.parentNode.removeChild(existing);
      }
      if (root) {
        root.removeAttribute(OWN_PROFILE_ATTR);
      }
      return;
    }
    var username = own.replace(/\//g, '');
    if (!profile || profileFor !== username) {
      fetchProfile(username);
      return;
    }
    var header = document.querySelector('main header');
    if (!header || !header.parentNode) {
      return;
    }
    if (!existing || existing.nextElementSibling !== header) {
      if (existing) {
        existing.parentNode.removeChild(existing);
      }
      header.parentNode.insertBefore(buildProfileTop(own), header);
    }
    if (root) {
      root.setAttribute(OWN_PROFILE_ATTR, '');
    }
  }

  // Feed videos, like the app: the author row lies transparent over the
  // top of the video. Found by layout (the element right above the
  // video's container), never by text. Only portrait videos, and never
  // while the post is on screen: nothing moves under your eyes.
  function overlayVideoHeaders() {
    if (!config.overlayVideoHeaders) {
      return;
    }
    var vh = w.innerHeight || 0;
    var articles = document.querySelectorAll('article:not([' + OVERLAY_DONE_ATTR + '])');
    for (var i = 0; i < articles.length; i++) {
      var article = articles[i];
      var video = article.querySelector('video');
      if (!video || article.querySelector('ul') || article.hasAttribute(HIDDEN_ATTR)) {
        continue;
      }
      var place = article.getBoundingClientRect();
      if (settlePath === null && place.bottom > 0 && place.top < vh) {
        continue;
      }
      if (!due('overlay', article)) {
        continue;
      }
      var top = video.getBoundingClientRect().top;
      var media = video;
      while (
        media.parentElement &&
        media.parentElement !== article &&
        Math.abs(media.parentElement.getBoundingClientRect().top - top) < 2
      ) {
        media = media.parentElement;
      }
      var head = media.previousElementSibling;
      if (!head || !head.querySelector('img')) {
        continue;
      }
      var box = head.getBoundingClientRect();
      var size = media.getBoundingClientRect();
      if (
        box.height < 36 ||
        box.height > 90 ||
        Math.abs(box.bottom - top) > 4 ||
        size.height < size.width * 1.1
      ) {
        continue;
      }
      var host = head.parentElement;
      host.style.setProperty('--focus-head', box.height + 'px');
      host.style.setProperty('--focus-fill', String((size.height + box.height) / size.height));
      host.setAttribute(OVERLAY_HOST_ATTR, '');
      media.setAttribute(OVERLAY_MEDIA_ATTR, '');
      head.setAttribute(OVERLAY_HEAD_ATTR, '');
      article.setAttribute(OVERLAY_DONE_ATTR, '');
    }
  }

  function tidyAppNav() {
    tidyTopBar();
    if (!config.navProbes) {
      return;
    }
    var probes = document.querySelectorAll(config.navProbes);
    for (var i = 0; i < probes.length; i++) {
      if (probes[i].closest('[' + NAV_ATTR + ']')) {
        continue;
      }
      var bar = bottomBarFor(probes[i]);
      if (bar) {
        if (config.service === 'instagram') {
          reportOwnProfile(bar);
        }
        if (config.hideAppNav) {
          bar.setAttribute(NAV_ATTR, '');
        }
      }
    }
  }

  function pinTab() {
    var pin = config.pinTab;
    var root = document.documentElement;
    if (!root) {
      return;
    }
    if (!pin || location.pathname !== pin.path) {
      root.removeAttribute(PIN_ATTR);
      return;
    }
    var lists = document.querySelectorAll('[role="tablist"]');
    var tabs = null;
    for (var i = 0; i < lists.length && !tabs; i++) {
      var found = lists[i].querySelectorAll('[role="tab"]');
      if (found.length > pin.index) {
        tabs = found;
      }
    }
    if (!tabs) {
      root.setAttribute(PIN_ATTR, '');
      return;
    }
    var wanted = tabs[pin.index];
    if (pin.onlyTab) {
      // Remove every other tab and extra (e.g. "+") in the tab list.
      var list = wanted.closest('[role="tablist"]');
      var items = list ? list.querySelectorAll('[role="presentation"], [role="tab"], a, button') : [];
      for (var k = 0; k < items.length; k++) {
        if (!items[k].contains(wanted) && !wanted.contains(items[k])) {
          items[k].setAttribute(PIN_HIDE_ATTR, '');
        }
      }
    }
    for (var j = 0; j < pin.hideIndexes.length; j++) {
      var tab = tabs[pin.hideIndexes[j]];
      if (tab && tab !== wanted) {
        (tab.closest('[role="presentation"]') || tab).setAttribute(PIN_HIDE_ATTR, '');
      }
    }
    // Another allowed tab (not a hidden one) may stay selected.
    var selected = null;
    for (var s2 = 0; s2 < tabs.length; s2++) {
      if (tabs[s2].getAttribute('aria-selected') === 'true') {
        selected = s2;
      }
    }
    if (selected === pin.index || (selected !== null && !pin.onlyTab && pin.hideIndexes.indexOf(selected) === -1)) {
      root.removeAttribute(PIN_ATTR);
      return;
    }
    root.setAttribute(PIN_ATTR, '');
    if (Date.now() - lastPinClick > 1000) {
      lastPinClick = Date.now();
      wanted.click();
    }
  }

  function hasContent() {
    // A Reel is ready once it is laid out, not before.
    if (config.reelInsets && REEL_PAGE.test(location.pathname)) {
      return reelMode !== null;
    }
    // Your profile: with its top in place, so nothing pops in afterwards.
    if (
      config.ownProfilePath &&
      location.pathname.toLowerCase() === config.ownProfilePath.toLowerCase() &&
      !document.getElementById(PROFILE_ID)
    ) {
      return false;
    }
    return document.querySelector(config.contentSelector) !== null;
  }

  function fireSettled() {
    settleTimer = null;
    if (settlePath === null) {
      return;
    }
    if (!hasContent() && Date.now() < settleDeadline) {
      settleTimer = setTimeout(fireSettled, 150);
      return;
    }
    settlePath = null;
    post({ type: 'PAGE_READY', path: location.pathname || '/' });
  }

  function armSettle() {
    if (settleTimer) {
      clearTimeout(settleTimer);
    }
    var now = Date.now();
    var wait = Math.min(SETTLE_QUIET_MS, settleDeadline - now);
    if (hasContent()) {
      if (!contentSeenAt) {
        contentSeenAt = now;
      }
      wait = Math.min(wait, contentSeenAt + CONTENT_GRACE_MS - now);
    }
    settleTimer = setTimeout(fireSettled, Math.max(0, wait));
  }

  // A page counts as settled once the DOM has been quiet for a moment
  // and real content exists (or after SETTLE_MAX_MS at the latest).
  function markSettling() {
    settlePath = location.pathname || '/';
    settleDeadline = Date.now() + SETTLE_MAX_MS;
    contentSeenAt = 0;
    armSettle();
  }

  // Batched: at most one DOM pass per frame, and no more than every
  // DOM_WORK_MIN_GAP_MS while Instagram keeps mutating (e.g. scrolling).
  function onDomChanged() {
    if (domWorkScheduled) {
      return;
    }
    domWorkScheduled = true;
    var gap = Date.now() - lastDomWork;
    setTimeout(function () {
      domWorkScheduled = false;
      lastDomWork = Date.now();
      safeCheck();
      if (settlePath !== null) {
        armSettle();
      }
    }, Math.max(16, DOM_WORK_MIN_GAP_MS - gap));
  }

  function hasLabel(article, labels) {
    var nodes = article.querySelectorAll('span, a, div, h2');
    var limit = Math.min(nodes.length, 60);
    for (var i = 0; i < limit; i++) {
      if (nodes[i].childElementCount === 0) {
        var text = (nodes[i].textContent || '').trim().toLowerCase();
        if (text && text.length <= 40 && labels.indexOf(text) !== -1) {
          return true;
        }
      }
    }
    return false;
  }

  // The one suggestion left in so that the feed keeps loading.
  function isKept(article) {
    for (var code in kept) {
      if (article.querySelector('a[href*="/' + code + '/"]')) {
        return true;
      }
    }
    return false;
  }

  function filterPosts() {
    if (!config.sponsoredLabels.length && !config.suggestedLabels.length) {
      return;
    }
    var articles = document.querySelectorAll('article:not([' + HIDDEN_ATTR + '])');
    for (var i = 0; i < articles.length; i++) {
      var article = articles[i];
      if (!due('labels', article) || isKept(article)) {
        continue;
      }
      var kind = hasLabel(article, config.sponsoredLabels)
        ? 'sponsored'
        : hasLabel(article, config.suggestedLabels)
        ? 'suggested'
        : null;
      if (kind) {
        article.setAttribute(HIDDEN_ATTR, kind);
        post({ type: 'CONTENT_HIDDEN', kind: kind });
      }
    }
  }

  // Undo hiding that the current config no longer asks for, and rescan.
  function resetPostFilter() {
    var hidden = document.querySelectorAll('[' + HIDDEN_ATTR + ']');
    for (var i = 0; i < hidden.length; i++) {
      var kind = hidden[i].getAttribute(HIDDEN_ATTR);
      var labels = kind === 'sponsored' ? config.sponsoredLabels : config.suggestedLabels;
      if (!labels.length) {
        hidden[i].removeAttribute(HIDDEN_ATTR);
      }
    }
    scanned = new WeakMap();
  }

  function redirectOnce(target, replace) {
    if (Date.now() - lastRedirectAt < 3000) {
      return;
    }
    lastRedirectAt = Date.now();
    if (replace && config.spaNavigate) {
      spaGo(target, true);
    } else if (replace) {
      // Indirection only so tests can observe full-page redirects.
      (w.__focusReplaceForTests || location.replace.bind(location))(target);
    } else {
      navigate(target);
    }
  }

  // A Reel someone sent you: that one Reel, but no swiping on to the
  // next. Only a direct /reel/<id> page starts it; any other Reel reached
  // from there is blocked.
  function reelReason(path, reason) {
    if (!config.singleReel) {
      singleReelId = null;
      return reason;
    }
    var match = REEL_PATH.exec(path);
    if (!match) {
      singleReelId = null;
      return reason;
    }
    var fromReel = lastRoutePath !== null && REEL_PATH.test(lastRoutePath);
    if (!fromReel || singleReelId === null) {
      if (reason || !/^\/reel\//i.test(path)) {
        return reason || 'sharedReel';
      }
      singleReelId = match[1];
      return null;
    }
    return match[1] === singleReelId ? null : 'sharedReel';
  }

  // ---- Reels like the app ----------------------------------------------
  //
  // A viewer is a video that fills the screen: the Reels feed, a single
  // Reel, and the window a Reel from a chat opens in (there the address
  // stays the chat's, so only the video tells).
  //
  // The page fills the whole screen: the video runs under the status bar
  // and behind the tab bar. What sits on top of a Reel (the "Für dich"
  // header; name, caption, buttons and progress at the bottom) is found
  // by layout – small overlays near the top or bottom of the Reel – and
  // moved into view. If none can be found, the app is told, and it shows
  // the Reel between status bar and tab bar instead.

  function isScroller(el) {
    if (el.hasAttribute(REEL_LOCK_ATTR)) {
      return true;
    }
    var style = w.getComputedStyle(el);
    return (
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight * 1.4
    );
  }

  function scrollerOf(video) {
    for (var el = video.parentElement; el && el !== document.body; el = el.parentElement) {
      if (isScroller(el)) {
        return el;
      }
    }
    return null;
  }

  // The full-screen video closest to the middle of the screen, if any.
  function viewerVideo(path) {
    if (config.service !== 'instagram' || STORY_PATH.test(path)) {
      return null;
    }
    var vh = w.innerHeight || 0;
    var vw = w.innerWidth || 0;
    var videos = document.querySelectorAll('video');
    var best = null;
    var distance = Infinity;
    for (var i = 0; i < videos.length; i++) {
      var r = videos[i].getBoundingClientRect();
      if (r.height < vh * VIEWER_MIN || r.width < vw * 0.7 || videos[i].closest('article')) {
        continue;
      }
      var off = Math.abs((r.top + r.bottom) / 2 - vh / 2);
      if (off < vh * 0.6 && off < distance) {
        best = videos[i];
        distance = off;
      }
    }
    return best;
  }

  function reportViewing(on) {
    if (viewing !== on) {
      viewing = on;
      post({ type: 'REEL_VIEW', open: on });
    }
  }

  // Without a Reels window there is no way on to the next Reel: the
  // viewer's scroller is frozen where it is, and vertical swipes do
  // nothing. Taps, sound, scrubbing and the comments sheet keep working.
  function lockReelScroller(on, video) {
    var root = document.documentElement;
    if (!root) {
      return;
    }
    guardSwipes(on && !!video);
    if (!on) {
      if (root.hasAttribute(SINGLE_REEL_ATTR)) {
        root.removeAttribute(SINGLE_REEL_ATTR);
        root.removeAttribute(REEL_LOCK_ATTR);
        var locked = document.querySelectorAll('[' + REEL_LOCK_ATTR + ']');
        for (var i = 0; i < locked.length; i++) {
          locked[i].removeAttribute(REEL_LOCK_ATTR);
        }
      }
      return;
    }
    root.setAttribute(SINGLE_REEL_ATTR, '');
    var first = video || document.querySelector('video');
    if (!first) {
      return;
    }
    var scroller = scrollerOf(first);
    if (scroller) {
      freeze(scroller);
      return;
    }
    var page = document.scrollingElement;
    if (
      page &&
      document.querySelectorAll('video').length > 1 &&
      page.scrollHeight > w.innerHeight * 1.4
    ) {
      root.setAttribute(REEL_LOCK_ATTR, '');
    }
  }

  function freeze(el) {
    if (el.hasAttribute(REEL_LOCK_ATTR)) {
      return;
    }
    el.setAttribute(REEL_LOCK_ATTR, '');
    var known = frozen.has(el);
    frozen.set(el, el.scrollTop);
    if (!known) {
      el.addEventListener('scroll', function () {
        if (el.hasAttribute(REEL_LOCK_ATTR) && el.scrollTop !== frozen.get(el)) {
          el.scrollTop = frozen.get(el);
        }
      });
    }
  }

  function onGuardedTouchStart(event) {
    var t = event.touches && event.touches[0];
    swipeStart = t ? { x: t.clientX, y: t.clientY } : null;
  }

  function onGuardedTouchMove(event) {
    var t = event.touches && event.touches[0];
    var sheet = event.target && event.target.closest ? event.target.closest('[role="dialog"]') : null;
    if (!t || !swipeStart || (sheet && !sheet.querySelector('video'))) {
      return;
    }
    if (Math.abs(t.clientY - swipeStart.y) <= Math.abs(t.clientX - swipeStart.x)) {
      return;
    }
    if (event.cancelable) {
      event.preventDefault();
    }
    event.stopPropagation();
  }

  // Only attached while a locked viewer is open: listeners that may
  // cancel a touch would slow down scrolling everywhere else.
  function guardSwipes(on) {
    if (on === swipeGuarded) {
      return;
    }
    swipeGuarded = on;
    var method = on ? 'addEventListener' : 'removeEventListener';
    w[method]('touchstart', onGuardedTouchStart, { capture: true, passive: true });
    w[method]('touchmove', onGuardedTouchMove, { capture: true, passive: false });
  }

  // The Reel around a video: its largest ancestor inside the scroller.
  function reelItemOf(video) {
    var item = video;
    for (var el = video.parentElement; el && el !== document.body; el = el.parentElement) {
      if (isScroller(el) || el.getBoundingClientRect().height > w.innerHeight * 1.1) {
        break;
      }
      item = el;
    }
    return item;
  }

  function markedAbove(el, item) {
    for (var p = el.parentElement; p && p !== item; p = p.parentElement) {
      if (p.hasAttribute(REEL_TOP_ATTR) || p.hasAttribute(REEL_LIFT_ATTR)) {
        return true;
      }
    }
    return false;
  }

  // A shade behind the controls belongs to the video, not to them.
  function isShade(el, style) {
    return (
      !el.childElementCount &&
      !(el.textContent || '').trim() &&
      /gradient/.test(style.backgroundImage || '')
    );
  }

  // Marks the overlays of one Reel; returns how many sit at the bottom.
  function markReelOverlays(item, video) {
    var box = item.getBoundingClientRect();
    var limit = w.innerHeight * 0.55;
    var nodes = item.querySelectorAll('*');
    var bottom = 0;
    for (var i = 0; i < nodes.length && i < 500; i++) {
      var el = nodes[i];
      if (el.hasAttribute(REEL_LIFT_ATTR)) {
        bottom++;
        continue;
      }
      if (el === video || el.contains(video) || el.hasAttribute(REEL_TOP_ATTR) || markedAbove(el, item)) {
        continue;
      }
      var r = el.getBoundingClientRect();
      if (!r.height || r.height > limit || r.top < box.top - 8 || r.bottom > box.bottom + 8) {
        continue;
      }
      var style = w.getComputedStyle(el);
      var overlay = style.position === 'absolute' || style.position === 'fixed';
      if (!overlay && el.parentElement && el.parentElement !== item) {
        // A child of a full-size layer laid over the video.
        var layer = el.parentElement;
        var lr = layer.getBoundingClientRect();
        overlay =
          lr.height >= box.height * 0.8 &&
          !layer.contains(video) &&
          w.getComputedStyle(layer).position === 'absolute';
      }
      if (!overlay || isShade(el, style)) {
        continue;
      }
      if (box.bottom - r.bottom < 170) {
        el.setAttribute(REEL_LIFT_ATTR, '');
        bottom++;
      } else if (r.top - box.top < 110) {
        el.setAttribute(REEL_TOP_ATTR, '');
      }
    }
    return bottom;
  }

  // A header fixed at the top of the viewer, outside the Reels.
  function markReelHeader() {
    if (!document.elementsFromPoint || Date.now() - reelHeaderAt < 400) {
      return;
    }
    reelHeaderAt = Date.now();
    var xs = [0.1, 0.5, 0.9];
    for (var i = 0; i < xs.length; i++) {
      var hits = document.elementsFromPoint(w.innerWidth * xs[i], 24);
      for (var j = 0; j < hits.length; j++) {
        var el = hits[j];
        if (el.tagName === 'VIDEO' || el === document.body || el === document.documentElement) {
          break;
        }
        for (var up = el; up && up !== document.body; up = up.parentElement) {
          if (up.hasAttribute(REEL_TOP_ATTR) || up.hasAttribute(REEL_LIFT_ATTR)) {
            break;
          }
          var position = w.getComputedStyle(up).position;
          var r = up.getBoundingClientRect();
          if (
            (position === 'fixed' || position === 'absolute' || position === 'sticky') &&
            r.height < 120 &&
            !up.querySelector('video')
          ) {
            up.setAttribute(REEL_TOP_ATTR, '');
            break;
          }
        }
      }
    }
  }

  function reportReel(mode) {
    var gap = mode === 'full' ? reelGap || 0 : 0;
    var state = mode + ':' + gap;
    if (reelMode !== state) {
      reelMode = state;
      post({ type: 'REEL_LAYOUT', mode: mode, gap: gap });
    }
  }

  function layoutReel(on, video) {
    var root = document.documentElement;
    if (!root) {
      return;
    }
    if (!on) {
      if (root.hasAttribute(REEL_ATTR)) {
        root.removeAttribute(REEL_ATTR);
      }
      reelVideoSince = 0;
      reelMode = null;
      reelGap = null;
      return;
    }
    var insets = config.reelInsets;
    var vh = w.innerHeight;
    var screen = insets.height || vh;
    // A landscape Reel is not tall itself, but the Reel around it is.
    var best = video ? reelItemOf(video) : null;
    var videos = document.querySelectorAll('video');
    var items = [];
    for (var i = 0; i < videos.length && items.length < 8; i++) {
      if (videos[i].closest('article')) {
        continue;
      }
      var item = reelItemOf(videos[i]);
      var r = item.getBoundingClientRect();
      if (r.height < vh * 0.6) {
        continue;
      }
      items.push(item);
      if (!best && Math.abs((r.top + r.bottom) / 2 - vh / 2) < vh * 0.6) {
        best = item;
      }
      if (due('reel', item)) {
        if (markReelOverlays(item, videos[i]) > 0) {
          reelItems.set(item, true);
        }
      }
    }
    if (videos.length && !reelVideoSince) {
      reelVideoSince = Date.now();
    }
    var waited = reelVideoSince && Date.now() - reelVideoSince > REEL_GIVE_UP_MS;
    if (!best) {
      // Not a viewer: a Reel shown as an ordinary post page.
      if (waited) {
        root.removeAttribute(REEL_ATTR);
        reportReel('page');
      }
      return;
    }
    root.setAttribute(REEL_ATTR, '');
    markReelHeader();

    // Everything is measured against the resting position, not where a
    // Reel happens to be while you swipe.
    var box = best.getBoundingClientRect();
    var scroller = scrollerOf(video || best.querySelector('video') || best);
    var viewTop = scroller ? scroller.getBoundingClientRect().top : Math.max(0, box.top);
    var viewBottom = viewTop + box.height;
    // Instagram keeps a strip free for its own tab bar. The page is made
    // that much taller than the screen, so the video fills it.
    if (reelGap === null && vh >= screen - 2) {
      var strip = Math.round(vh - viewBottom);
      reelGap = strip >= 4 && strip <= 120 ? strip : 0;
    }
    var bar = /^\/direct\//i.test(location.pathname) ? insets.safeBottom : insets.bottom;
    var lift = Math.max(0, Math.round(viewBottom - (screen - bar)));
    var top = Math.max(0, Math.round(insets.top - viewTop));
    root.style.setProperty('--focus-reel-lift', lift + 'px');
    root.style.setProperty('--focus-reel-top', top + 'px');
    root.style.setProperty('--focus-reel-gap', (reelGap || 0) + 'px');

    if (reelItems.get(best)) {
      reportReel('full');
    } else if (waited && reelMode === null) {
      reportReel('fit');
    }
  }

  // ---- sheets and dialogs --------------------------------------------
  //
  // Comments, share and "…" sheets cover the app's tab bar; the floating
  // bar steps aside while one is open.
  function reportSheet(viewer) {
    var vh = w.innerHeight || 0;
    var dialogs = document.querySelectorAll('[role="dialog"], [aria-modal="true"]');
    var open = false;
    for (var i = 0; i < dialogs.length; i++) {
      var dialog = dialogs[i];
      // Not a hidden prompt, nor the window a Reel itself opened in.
      if (dialog.closest('[' + APP_PROMPT_ATTR + ']') || (viewer && dialog.contains(viewer))) {
        continue;
      }
      var layer = overlayOf(dialog);
      var r = layer.getBoundingClientRect();
      var style = w.getComputedStyle(dialog);
      if (
        r.height < 60 ||
        r.width < (w.innerWidth || 0) * 0.5 ||
        r.bottom < vh * 0.9 ||
        r.top > vh - 40 ||
        style.visibility === 'hidden' ||
        style.opacity === '0'
      ) {
        continue;
      }
      layer.setAttribute(SHEET_ATTR, '');
      open = true;
    }
    if (open !== sheetOpen) {
      sheetOpen = open;
      post({ type: 'SHEET', open: open });
    }
  }

  // ---- "open the app" prompts ---------------------------------------
  // ---- "open the app" prompts ---------------------------------------

  function normText(node) {
    return (node.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function isCta(text, labels) {
    for (var i = 0; i < labels.length; i++) {
      if (text === labels[i] || text.indexOf(labels[i] + ' ') === 0) {
        return true;
      }
    }
    return false;
  }

  function hasHint(text, hints) {
    for (var i = 0; i < hints.length; i++) {
      if (text.indexOf(hints[i]) !== -1) {
        return true;
      }
    }
    return false;
  }

  function dismissButton(dialog, labels) {
    var nodes = dialog.querySelectorAll('button, [role="button"], a, [aria-label], span, div');
    for (var i = 0; i < nodes.length && i < 400; i++) {
      var node = nodes[i];
      var aria = (node.getAttribute('aria-label') || '').trim().toLowerCase();
      var text = node.childElementCount <= 2 ? normText(node) : '';
      if (labels.indexOf(text) !== -1 || (aria && labels.indexOf(aria) !== -1)) {
        return (node.closest && node.closest('button, [role="button"], a')) || node;
      }
    }
    return null;
  }

  // The fixed layer a dialog sits in (its backdrop included).
  function overlayOf(dialog) {
    var host = dialog;
    for (var el = dialog.parentElement; el && el !== document.body; el = el.parentElement) {
      if (w.getComputedStyle(el).position === 'fixed') {
        host = el;
      }
    }
    return host;
  }

  // A slim fixed or sticky bar around an "Open app" button (like the one
  // above Reels); never anything tall like the Reel viewer itself.
  function barOf(button) {
    var el = button.parentElement;
    for (var depth = 0; el && depth < 8 && el !== document.body; depth++) {
      var rect = el.getBoundingClientRect();
      if (rect.height > 120) {
        return null;
      }
      var position = w.getComputedStyle(el).position;
      if ((position === 'fixed' || position === 'sticky') && rect.width >= w.innerWidth * 0.6) {
        return el;
      }
      el = el.parentElement;
    }
    return null;
  }

  function handleAppPrompts() {
    var prompts = config.appPrompts;
    if (!prompts) {
      return;
    }
    var locked = false;
    var dialogs = document.querySelectorAll('[role="dialog"], [aria-modal="true"]');
    for (var i = 0; i < dialogs.length; i++) {
      var dialog = dialogs[i];
      var state = dialog.getAttribute(PROMPT_STATE_ATTR);
      if (state === 'hidden') {
        locked = true;
        continue;
      }
      if (state) {
        // Answered with "Not now" but still there: hide it.
        if (Date.now() - Number(state) > DISMISS_WAIT_MS) {
          overlayOf(dialog).setAttribute(APP_PROMPT_ATTR, '');
          dialog.setAttribute(PROMPT_STATE_ATTR, 'hidden');
          locked = true;
        }
        continue;
      }
      var text = normText(dialog);
      if (!text || text.length > 600 || !hasHint(text, prompts.hints)) {
        continue;
      }
      var dismiss = dismissButton(dialog, prompts.dismiss);
      if (dismiss) {
        dialog.setAttribute(PROMPT_STATE_ATTR, String(Date.now()));
        try {
          dismiss.click();
        } catch (e) {}
      } else if (text.indexOf('cookie') === -1) {
        overlayOf(dialog).setAttribute(APP_PROMPT_ATTR, '');
        dialog.setAttribute(PROMPT_STATE_ATTR, 'hidden');
        locked = true;
      }
    }
    var root = document.documentElement;
    if (root) {
      if (locked) {
        root.setAttribute(UNLOCK_ATTR, '');
      } else {
        root.removeAttribute(UNLOCK_ATTR);
      }
    }
    var buttons = document.querySelectorAll(
      'a:not([' + APP_PROMPT_ATTR + ']), button:not([' + APP_PROMPT_ATTR + ']), [role="button"]:not([' + APP_PROMPT_ATTR + '])'
    );
    for (var j = 0; j < buttons.length; j++) {
      var button = buttons[j];
      if (button.childElementCount > 6 || !due('prompt', button)) {
        continue;
      }
      var label = normText(button);
      if (!label || label.length > 40 || !isCta(label, prompts.cta)) {
        continue;
      }
      button.setAttribute(APP_PROMPT_ATTR, '');
      var bar = barOf(button);
      if (bar) {
        bar.setAttribute(APP_PROMPT_ATTR, '');
      }
    }
  }

  function check() {
    if (config.appPrompts) {
      try {
        handleAppPrompts();
      } catch (e) {}
    }
    if (!isGuardedHost()) {
      return;
    }
    ensureStyle(false);
    tidyAppNav();
    pinTab();
    overlayVideoHeaders();
    if (config.service === 'instagram') {
      ownProfileTop();
      profileTabs();
    }
    if (config.service === 'instagram') {
      hideFollowingBackLink();
    }
    var path = location.pathname || '/';
    if (ptrState === 'refreshing' && path !== ptrPath) {
      finishRefresh();
    }
    var root = document.documentElement;
    if (root) {
      if (path === '/') {
        root.setAttribute(ROUTE_ATTR, 'home');
      } else {
        root.removeAttribute(ROUTE_ATTR);
      }
    }
    var reason = reelReason(path, reasonFor(path));
    if (config.service === 'instagram') {
      var viewer = reason ? null : viewerVideo(path);
      var onReel = !reason && REEL_PAGE.test(path);
      reportViewing(!!viewer || onReel);
      lockReelScroller(config.singleReel && (!!viewer || (onReel && singleReelId !== null)), viewer);
      layoutReel(!!config.reelInsets && (!!viewer || onReel), viewer);
      reportSheet(viewer);
    }
    var redirect = reason ? config.redirects[reason] : null;
    if (redirect) {
      // E.g. "Messages only" (Instagram home → inbox) or YouTube home →
      // subscriptions: go there quietly instead of showing a block screen.
      redirectOnce(redirect, false);
      lastRoutePath = path;
      return;
    }
    if (
      !reason &&
      path === '/' &&
      config.homeFeed === 'following' &&
      !/[?&]variant=/.test(location.search)
    ) {
      redirectOnce(config.followingPath, true);
    }
    filterPosts();
    if (reason) {
      if (!blocked || lastRoutePath !== path) {
        setBlocked(true);
        post({ type: 'BLOCKED_ROUTE', path: path, reason: reason, navigated: true });
      }
    } else {
      if (blocked) {
        setBlocked(false);
      }
      lastAllowedPath = path;
      if (lastRoutePath !== path) {
        if (config.fetchSubscriptions) {
          setTimeout(fetchSubscriptions, 1500);
        }
        post({ type: 'ROUTE_CHANGED', path: path });
        // The app starts over with every page; what is still open stays.
        if (viewing) {
          post({ type: 'REEL_VIEW', open: true });
        }
        if (sheetOpen) {
          post({ type: 'SHEET', open: true });
        }
        markSettling();
        // The app shows the full tab bar on every new page.
        compact = false;
        lastScrollY = 0;
      }
    }
    lastRoutePath = path;
  }

  function safeCheck() {
    try {
      check();
    } catch (e) {
      post({ type: 'FILTER_ERROR', code: 'CHECK_FAILED' });
    }
  }

  function configure(next) {
    config = next;
    var compiled = [];
    for (var i = 0; i < next.rules.length; i++) {
      var rule = next.rules[i];
      try {
        compiled.push({
          re: new RegExp(rule.pattern, 'i'),
          host: rule.host,
          effect: rule.effect,
          reason: rule.reason
        });
      } catch (e) {
        post({ type: 'FILTER_ERROR', code: 'BAD_RULE' });
      }
    }
    rules = compiled;
    ensureStyle(true);
    resetPostFilter();
    lastRoutePath = null;
    safeCheck();
  }

  function wrapHistory(name) {
    var original = history[name];
    if (typeof original !== 'function') {
      return;
    }
    history[name] = function () {
      var result = original.apply(this, arguments);
      safeCheck();
      return result;
    };
  }

  function stop(event) {
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) {
      event.stopImmediatePropagation();
    }
  }

  function onClick(event) {
    var target = event.target;
    // Posting and stories only work in the real app: a file picker opened
    // here, or a link to /create, asks the app instead.
    if (
      config.service === 'instagram' &&
      target &&
      target.matches &&
      target.matches('input[type="file"]')
    ) {
      stop(event);
      post({ type: 'CREATE' });
      return;
    }
    var anchor = target && target.closest ? target.closest('a[href]') : null;
    if (!anchor || !isGuardedHost()) {
      return;
    }
    var url;
    try {
      url = new URL(anchor.getAttribute('href'), location.href);
    } catch (e) {
      return;
    }
    if (config.guardedHosts.indexOf(url.hostname) === -1) {
      return;
    }
    if (config.searchPaths.indexOf(url.pathname) !== -1) {
      stop(event);
      post({ type: 'OPEN_SEARCH' });
      return;
    }
    if (config.service === 'instagram' && /^\/create(\/|$)/.test(url.pathname)) {
      stop(event);
      post({ type: 'CREATE' });
      return;
    }
    var reason = reasonFor(url.pathname, url.hostname);
    if (reason) {
      stop(event);
      post({ type: 'BLOCKED_ROUTE', path: url.pathname, reason: reason, navigated: false });
    }
  }

  function leaveBlocked() {
    var fallback = lastAllowedPath || '/';
    if (lastAllowedPath && history.length > 1) {
      history.back();
      setTimeout(function () {
        if (reasonFor(location.pathname)) {
          location.replace(fallback);
        }
      }, 800);
    } else {
      location.replace(fallback);
    }
  }

  function hasFreshContent() {
    var nodes = document.querySelectorAll(config.contentSelector);
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i].hasAttribute(OLD_ATTR)) {
        return true;
      }
    }
    return false;
  }

  // Client-side navigation like the site's own back/forward: change the
  // URL, let its router render. If nothing new shows up, load normally.
  function spaGo(path, replace) {
    var old = document.querySelectorAll(config.contentSelector);
    for (var i = 0; i < old.length; i++) {
      old[i].setAttribute(OLD_ATTR, '');
    }
    var full = function () {
      (w.__focusReplaceForTests || location.replace.bind(location))(path);
    };
    try {
      history[replace ? 'replaceState' : 'pushState'](null, '', path);
      w.dispatchEvent(new PopStateEvent('popstate', { state: null }));
    } catch (e) {
      full();
      return;
    }
    markSettling();
    var started = Date.now();
    var verify = function () {
      if (location.pathname + location.search !== path) {
        return; // The user went on already.
      }
      if (hasFreshContent()) {
        return;
      }
      if (Date.now() - started >= SPA_VERIFY_MS) {
        full();
        return;
      }
      setTimeout(verify, 100);
    };
    setTimeout(verify, 100);
  }

  // Reddit: the joined communities, read with the user's own session.
  // Retried on later pages (e.g. after signing in) until it worked.
  var subscriptionsRead = false;
  var subscriptionsTriedAt = 0;
  function fetchSubscriptions() {
    if (subscriptionsRead || Date.now() - subscriptionsTriedAt < 20000) {
      return;
    }
    subscriptionsTriedAt = Date.now();
    fetch('/subreddits/mine/subscriber.json?limit=100&raw_json=1', {
      credentials: 'include',
      headers: { Accept: 'application/json' }
    })
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (data) {
        var children = data && data.data && data.data.children;
        if (!children || !children.length) {
          return;
        }
        var names = [];
        for (var i = 0; i < children.length && names.length < 100; i++) {
          var name = children[i] && children[i].data && children[i].data.display_name;
          if (typeof name === 'string' && /^[A-Za-z0-9_]{2,21}$/.test(name) && !/^u_/.test(name)) {
            names.push(name);
          }
        }
        subscriptionsRead = true;
        post({ type: 'SUBSCRIPTIONS', names: names });
      })
      .catch(function () {});
  }

  function navigate(path) {
    if (typeof path !== 'string' || !SAFE_PATH.test(path)) {
      return;
    }
    if (!isGuardedHost()) {
      location.assign(config.origin + path);
      return;
    }
    if (reasonFor(path.split('?')[0])) {
      return;
    }
    var anchor = document.querySelector('a[href="' + path + '"]');
    if (anchor) {
      anchor.click();
      markSettling();
    } else if (config.spaNavigate) {
      spaGo(path, false);
    } else {
      location.assign(path);
    }
  }

  function search(query, requestId) {
    var q = encodeURIComponent(String(query).slice(0, 64));
    var urls = [
      '/api/v1/web/search/topsearch/?context=user&query=' + q,
      '/web/search/topsearch/?context=user&query=' + q
    ];
    function done(ok, users) {
      post({ type: 'SEARCH_RESULTS', requestId: requestId, ok: ok, users: users });
    }
    function attempt(i) {
      if (i >= urls.length) {
        done(false, []);
        return;
      }
      fetch(urls[i], {
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'X-IG-App-ID': config.webAppId,
          'X-Requested-With': 'XMLHttpRequest'
        }
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error('http');
          }
          return response.json();
        })
        .then(function (data) {
          var list = (data && data.users) || [];
          var users = [];
          for (var j = 0; j < list.length && users.length < 20; j++) {
            var u = list[j] && (list[j].user || list[j]);
            if (u && typeof u.username === 'string') {
              users.push({
                username: u.username,
                fullName: typeof u.full_name === 'string' ? u.full_name : '',
                verified: u.is_verified === true
              });
            }
          }
          done(true, users);
        })
        .catch(function () {
          attempt(i + 1);
        });
    }
    attempt(0);
  }

  // The element that scrolls the page: the page itself, or an inner
  // scroller that fills the screen.
  function mainScroller() {
    var el =
      typeof document.elementFromPoint === 'function'
        ? document.elementFromPoint((w.innerWidth || 0) / 2, (w.innerHeight || 0) / 2)
        : null;
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.clientHeight > (w.innerHeight || 0) * 0.6 && isScroller(el)) {
        return el;
      }
    }
    return null;
  }

  // Tapping the tab you are on: up to the top, and there: refresh.
  function scrollToTop() {
    var inner = mainScroller();
    var y = inner ? inner.scrollTop : w.scrollY || 0;
    if (y <= 2 && canRefresh(location.pathname) && ptrState === 'idle') {
      startRefresh();
      return;
    }
    var target = inner || w;
    try {
      target.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      if (inner) {
        inner.scrollTop = 0;
      } else {
        w.scrollTo(0, 0);
      }
    }
  }

  // The page's skeleton (no names, texts or links), to see why something
  // is laid out wrongly. Only ever sent when the user shares it.
  function inspect() {
    var lines = [];
    var round = Math.round;
    var add = function (label, el) {
      var r = el.getBoundingClientRect();
      var style = w.getComputedStyle(el);
      var marks = [];
      for (var i = 0; i < el.attributes.length; i++) {
        if (el.attributes[i].name.indexOf('data-focus') === 0) {
          marks.push(el.attributes[i].name.slice(11));
        }
      }
      lines.push(
        label + el.tagName.toLowerCase() +
          (el.getAttribute('role') ? '[' + el.getAttribute('role') + ']' : '') +
          ' ' + round(r.left) + ',' + round(r.top) + ' ' + round(r.width) + 'x' + round(r.height) +
          ' ' + style.position +
          (style.overflowY !== 'visible' ? ' oy:' + style.overflowY : '') +
          (style.scrollSnapType && style.scrollSnapType !== 'none' ? ' snap' : '') +
          (el.scrollHeight > el.clientHeight + 4 ? ' sh:' + el.scrollHeight : '') +
          (style.zIndex !== 'auto' ? ' z:' + style.zIndex : '') +
          (marks.length ? ' {' + marks.join(',') + '}' : '')
      );
    };
    var chain = function (title, el) {
      lines.push('# ' + title);
      for (var depth = 0; el && el !== document.documentElement && depth < 22; depth++) {
        add('  ', el);
        el = el.parentElement;
      }
    };
    lines.push(
      'v' + config.version +
        ' path ' + (location.pathname || '/').replace(/[^/]+/g, function (part) {
          return /^(p|tv|t|reels?|direct|inbox|stories|comments|explore|accounts|tagged|saved)$/.test(part) ? part : '…';
        }) +
        ' view ' + w.innerWidth + 'x' + w.innerHeight +
        ' scroll ' + round(w.scrollY || 0) + '/' + (document.scrollingElement || document.body).scrollHeight +
        ' reel ' + reelMode + ' viewing ' + viewing + ' sheet ' + sheetOpen
    );
    var videos = document.querySelectorAll('video');
    for (var v = 0; v < videos.length && v < 2; v++) {
      chain('video ' + (v + 1) + '/' + videos.length, videos[v]);
    }
    var item = videos.length ? reelItemOf(videos[0]) : null;
    if (item) {
      lines.push('# on the video');
      var nodes = item.querySelectorAll('*');
      for (var n = 0, shown = 0; n < nodes.length && shown < 45; n++) {
        var position = w.getComputedStyle(nodes[n]).position;
        if (position === 'absolute' || position === 'fixed' || nodes[n].tagName === 'BUTTON') {
          add('  ', nodes[n]);
          shown++;
        }
      }
    }
    var article = document.querySelector('article');
    if (article) {
      chain('article', article);
      lines.push('# in the article');
      var rows = article.querySelectorAll(':scope > *, :scope > * > *, :scope > * > * > *');
      for (var a = 0; a < rows.length && a < 20; a++) {
        add('  ', rows[a]);
      }
    }
    if (typeof document.elementFromPoint === 'function') {
      var spots = [['top', 24], ['middle', w.innerHeight / 2], ['bottom', w.innerHeight - 60]];
      for (var p = 0; p < spots.length; p++) {
        var hit = document.elementFromPoint(w.innerWidth / 2, spots[p][1]);
        if (hit) {
          chain(spots[p][0], hit);
        }
      }
    }
    post({ type: 'STRUCTURE', text: lines.join('\n').slice(0, 15000) });
  }

  Object.defineProperty(w, '__focusGuard', {
    value: Object.freeze({
      configure: configure,
      leaveBlocked: leaveBlocked,
      navigate: navigate,
      search: search,
      scrollToTop: scrollToTop,
      inspect: inspect
    }),
    writable: false,
    configurable: false
  });

  var touchOptions = { passive: true, capture: true };
  w.addEventListener(
    'touchstart',
    function (event) {
      touching = true;
      onSwipeStart(event);
    },
    touchOptions
  );
  w.addEventListener('touchend', onTouchEnd, touchOptions);
  w.addEventListener('touchend', onSwipeEnd, touchOptions);
  w.addEventListener('touchcancel', endHScroll, touchOptions);
  w.addEventListener('scroll', onScrollForBar, { passive: true, capture: true });
  w.addEventListener('touchcancel', onTouchEnd, touchOptions);
  w.addEventListener('scroll', onScrollForPtr, { passive: true });

  if (config.fetchSubscriptions && isGuardedHost()) {
    setTimeout(fetchSubscriptions, 1500);
  }

  hookData();
  wrapHistory('pushState');
  wrapHistory('replaceState');
  w.addEventListener('popstate', safeCheck);
  w.addEventListener('resize', safeCheck);
  w.addEventListener('click', onClick, true);
  document.addEventListener(
    'play',
    function (event) {
      if (blocked && event.target && event.target.pause) {
        event.target.pause();
      }
    },
    true
  );

  try {
    new MutationObserver(onDomChanged).observe(document.documentElement || document, {
      childList: true,
      subtree: true
    });
  } catch (e) {
    post({ type: 'FILTER_ERROR', code: 'NO_OBSERVER' });
  }

  configure(config);
  post({ type: 'FILTER_READY', version: config.version });

  document.addEventListener('DOMContentLoaded', function () {
    lastRoutePath = null;
    safeCheck();
    post({ type: 'FILTER_READY', version: config.version });
  });

  setInterval(safeCheck, 1000);
})`;

/** Applies a new config to an already running guard. */
export function configureScript(config: GuardConfig): string {
  return `(function(){if(window.__focusGuard){window.__focusGuard.configure(${JSON.stringify(
    config,
  )});}})();true;`;
}

export function buildGuardScript(
  config: GuardConfig = buildGuardConfig(),
): string {
  return `${GUARD_SOURCE}(${JSON.stringify(config)});\ntrue;`;
}

const CALLABLE_PATH = /^\/[A-Za-z0-9._\-/@+]*(\?[A-Za-z0-9_=&%.+-]*)?$/;

/** Script that navigates inside Instagram, preferring SPA navigation. */
export function navigateScript(path: string): string | null {
  if (!CALLABLE_PATH.test(path)) {
    return null;
  }
  const p = JSON.stringify(path);
  const absolute = JSON.stringify(INSTAGRAM_ORIGIN + path);
  return `(function(){if(window.__focusGuard){window.__focusGuard.navigate(${p});}else{location.assign(${absolute});}})();true;`;
}

export const LEAVE_BLOCKED_SCRIPT =
  "(function(){if(window.__focusGuard){window.__focusGuard.leaveBlocked();}else{location.replace('/');}})();true;";

export const INSPECT_SCRIPT =
  '(function(){if(window.__focusGuard){window.__focusGuard.inspect();}})();true;';

export const PAUSE_MEDIA_SCRIPT =
  "(function(){var m=document.querySelectorAll('video,audio');for(var i=0;i<m.length;i++){try{m[i].pause();}catch(e){}}})();true;";

export const SCROLL_TO_TOP_SCRIPT =
  '(function(){if(window.__focusGuard){window.__focusGuard.scrollToTop();}})();true;';

export function searchScript(query: string, requestId: number): string {
  return `(function(){if(window.__focusGuard){window.__focusGuard.search(${JSON.stringify(
    query.slice(0, 64),
  )},${Math.trunc(requestId)});}})();true;`;
}
