import type { ReelMode } from '../filtering/engine/messages';
import {
  INSTAGRAM_INBOX_PATH,
  routeKindForPath,
} from '../filtering/instagram/routes';
import {
  SkeletonVariant,
  skeletonForRoute,
} from '../ui/skeleton/InstagramSkeleton';

export type IgTab = 'feed' | 'reels' | 'messages' | 'search' | 'profile';

/** What one Instagram tab shows right now, as far as the app frame cares. */
export type IgView = {
  path: string;
  /** A full-screen Reel is open – also in a chat, where the path is not. */
  reel: boolean;
  /** Comments, share or "…" sheet over the page. */
  sheet: boolean;
  layout: PageLayout;
};

/**
 * How a page is laid out: a normal page; a story, on black; a Reel filling
 * the whole screen (like the app); or – if its controls cannot be moved –
 * a Reel between status bar and tab bar.
 */
export type PageLayout = 'page' | 'story' | 'reelFull' | 'reelFit';

export function layoutFor(
  path: string,
  reel: boolean,
  mode: ReelMode | null,
): PageLayout {
  if (isStoryPath(path)) {
    return 'story';
  }
  if (!reel) {
    return 'page';
  }
  // Until the page has answered, a Reel is assumed to be full-screen.
  return mode === 'page' ? 'page' : mode === 'fit' ? 'reelFit' : 'reelFull';
}

/** The Reel viewer itself, not pages below it (comments). */
const REEL_VIEWER = /^\/reels?\/(?:[^/]+\/?)?$/i;
const STORY = /^\/stories\//i;
const CHAT = /^\/direct\/t\//i;
const COMMENTS = /^\/(?:p|tv|reels?)\/[^/]+\/comments(?:\/|$)/i;

export function isReelPath(path: string): boolean {
  return REEL_VIEWER.test(path);
}

export function isStoryPath(path: string): boolean {
  return STORY.test(path);
}

/** Dark surroundings and light status bar, like the app: Reels, stories. */
export function isDarkView(view: IgView): boolean {
  return view.layout !== 'page';
}

/**
 * Where the app has no tab bar: chats, stories, comments, and while a
 * sheet is open – they have something of their own at the bottom.
 */
export function hidesTabBar(view: IgView): boolean {
  return (
    view.sheet ||
    CHAT.test(view.path) ||
    STORY.test(view.path) ||
    COMMENTS.test(view.path)
  );
}

/**
 * Whether a tab is at its start. Only there can you swipe to the next
 * tab; further in, a swipe from the edge goes back, like in the app.
 */
export function isTabRoot(
  tab: IgTab,
  view: IgView,
  ownProfilePath: string | null,
): boolean {
  if (view.sheet) {
    return false;
  }
  const path = view.path.toLowerCase();
  switch (tab) {
    case 'feed':
      return path === '/';
    case 'reels':
      return isReelPath(path);
    case 'messages':
      return path === INSTAGRAM_INBOX_PATH && !view.reel;
    case 'profile':
      return ownProfilePath !== null && path === ownProfilePath.toLowerCase();
    case 'search':
      // Results; Focus's own search is handled by the caller.
      return false;
  }
}

export function skeletonForPath(path: string): SkeletonVariant {
  return isReelPath(path) || isStoryPath(path)
    ? 'reel'
    : skeletonForRoute(routeKindForPath(path));
}
