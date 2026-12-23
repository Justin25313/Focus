import {
  IgView,
  hidesTabBar,
  isDarkView,
  isTabRoot,
  layoutFor,
  skeletonForPath,
} from '../src/app/instagramView';

const view = (path: string, more: Partial<IgView> = {}): IgView => ({
  path,
  reel: false,
  sheet: false,
  layout: layoutFor(path, more.reel ?? false, null),
  ...more,
});

describe('tab bar', () => {
  it.each([
    '/direct/t/123/',
    '/stories/natgeo/1/',
    '/p/ABC/comments/',
    '/reel/ABC/comments/',
  ])('steps aside on %s', path => {
    expect(hidesTabBar(view(path))).toBe(true);
  });

  it.each(['/', '/direct/inbox/', '/natgeo/', '/p/ABC/', '/reels/ABC/'])(
    'stays on %s, except under a sheet',
    path => {
      expect(hidesTabBar(view(path))).toBe(false);
      expect(hidesTabBar(view(path, { sheet: true }))).toBe(true);
    },
  );
});

describe('swiping between tabs', () => {
  it('works at the start of a tab, not further in', () => {
    expect(isTabRoot('feed', view('/'), null)).toBe(true);
    expect(isTabRoot('feed', view('/p/ABC/'), null)).toBe(false);
    expect(isTabRoot('messages', view('/direct/inbox/'), null)).toBe(true);
    expect(isTabRoot('messages', view('/direct/t/1/'), null)).toBe(false);
    expect(isTabRoot('reels', view('/reels/ABC/'), null)).toBe(true);
    expect(isTabRoot('profile', view('/me/'), '/me/')).toBe(true);
    expect(isTabRoot('profile', view('/me/saved/'), '/me/')).toBe(false);
    expect(isTabRoot('feed', view('/', { sheet: true }), null)).toBe(false);
  });
});

describe('page layout', () => {
  it('Reels fill the screen until the page says otherwise', () => {
    expect(layoutFor('/reels/ABC/', true, null)).toBe('reelFull');
    expect(layoutFor('/reels/ABC/', true, 'fit')).toBe('reelFit');
    expect(layoutFor('/reel/ABC/', true, 'page')).toBe('page');
    // A Reel from a chat: only the page knows.
    expect(layoutFor('/direct/t/1/', true, 'full')).toBe('reelFull');
    expect(layoutFor('/direct/t/1/', false, null)).toBe('page');
  });

  it('stories and Reels are dark, comments below a Reel are not', () => {
    expect(isDarkView(view('/stories/natgeo/1/'))).toBe(true);
    expect(isDarkView(view('/reels/ABC/', { reel: true }))).toBe(true);
    expect(isDarkView(view('/reel/ABC/comments/'))).toBe(false);
  });

  it('Reels load on black', () => {
    expect(skeletonForPath('/reels/')).toBe('reel');
    expect(skeletonForPath('/')).toBe('feed');
    expect(skeletonForPath('/reel/ABC/comments/')).toBe('generic');
  });
});
