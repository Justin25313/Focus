/**
 * Full-screen Reels: Instagram's controls are moved below the status bar
 * and above the tab bar; if none are found, the app is told.
 *
 * @jest-environment jsdom
 * @jest-environment-options {"url": "https://www.instagram.com/reels/ABC/"}
 */
/// <reference lib="dom" />
import { PRESETS } from '../src/controls/controls';
import {
  INSPECT_SCRIPT,
  buildGuardConfig,
  buildGuardScript,
} from '../src/filtering/instagram/scripts';
import { parseWebMessage } from '../src/filtering/engine/messages';

type Posted = Record<string, unknown>;
const posted: Posted[] = [];
const VH = window.innerHeight;

async function waitFor(condition: () => boolean, timeout = 4000) {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > timeout) {
      throw new Error('timed out');
    }
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}

function box(el: HTMLElement, top: number, height: number) {
  el.getBoundingClientRect = () =>
    ({ top, bottom: top + height, height, left: 0, right: 400 } as DOMRect);
}

const reelLayout = () => posted.filter(m => m.type === 'REEL_LAYOUT');

beforeAll(() => {
  (window as unknown as { ReactNativeWebView: unknown }).ReactNativeWebView = {
    postMessage: (data: string) => posted.push(JSON.parse(data)),
  };
});

describe('full-screen Reels', () => {
  it('moves the controls clear of status bar and tab bar', async () => {
    const item = document.createElement('div');
    box(item, 0, VH);
    const video = document.createElement('video');
    box(video, 0, VH);
    const head = document.createElement('div');
    head.style.position = 'absolute';
    box(head, 10, 40);
    const info = document.createElement('div');
    info.style.position = 'absolute';
    box(info, VH - 150, 140);
    const name = document.createElement('span');
    box(name, VH - 140, 20);
    info.appendChild(name);
    item.append(video, head, info);
    document.body.appendChild(item);

    // eslint-disable-next-line no-eval
    (0, eval)(
      buildGuardScript(
        buildGuardConfig(
          { ...PRESETS.balanced, blockReels: false },
          false,
          null,
          { top: 50, bottom: 100, safeBottom: 34, height: VH },
        ),
      ),
    );
    await waitFor(() => info.hasAttribute('data-focus-reel-lift'));
    const root = document.documentElement;
    expect(root.hasAttribute('data-focus-reel')).toBe(true);
    expect(head.hasAttribute('data-focus-reel-top')).toBe(true);
    // Only the outermost overlay moves.
    expect(name.hasAttribute('data-focus-reel-lift')).toBe(false);
    expect(root.style.getPropertyValue('--focus-reel-lift')).toBe('100px');
    expect(root.style.getPropertyValue('--focus-reel-top')).toBe('50px');
    expect(reelLayout()).toEqual([
      { type: 'REEL_LAYOUT', mode: 'full', gap: 0 },
    ]);
    expect(posted).toContainEqual({ type: 'REEL_VIEW', open: true });
    expect(document.getElementById('focus-guard-style')?.textContent).toContain(
      'translate:0 calc(-1 * var(--focus-reel-lift,0px))',
    );

    // Leaving the Reels: back to normal.
    item.remove();
    history.pushState({}, '', '/natgeo/');
    await waitFor(() => !root.hasAttribute('data-focus-reel'));
  });

  it('tells the app when it cannot find the controls', async () => {
    posted.length = 0;
    const item = document.createElement('div');
    box(item, 0, VH);
    const video = document.createElement('video');
    box(video, 0, VH);
    item.appendChild(video);
    document.body.appendChild(item);
    history.pushState({}, '', '/reels/XYZ/');
    await waitFor(() => reelLayout().length > 0, 5000);
    expect(reelLayout()).toEqual([
      { type: 'REEL_LAYOUT', mode: 'fit', gap: 0 },
    ]);
    item.remove();
  });

  it('makes the page taller by the strip Instagram keeps free', async () => {
    history.pushState({}, '', '/natgeo/');
    posted.length = 0;
    const item = document.createElement('div');
    box(item, 0, VH - 48);
    const video = document.createElement('video');
    box(video, 0, VH - 48);
    const info = document.createElement('div');
    info.style.position = 'absolute';
    box(info, VH - 200, 140);
    item.append(video, info);
    document.body.appendChild(item);
    history.pushState({}, '', '/reels/GAP/');
    await waitFor(() => reelLayout().length > 0);
    expect(reelLayout()).toEqual([
      { type: 'REEL_LAYOUT', mode: 'full', gap: 48 },
    ]);
    // Moved only by what the tab bar really covers.
    expect(
      document.documentElement.style.getPropertyValue('--focus-reel-lift'),
    ).toBe('52px');
    item.remove();
  });

  it('notices a Reel opened in a chat, where the address stays', async () => {
    history.pushState({}, '', '/direct/t/123/');
    posted.length = 0;
    const viewer = document.createElement('div');
    box(viewer, 0, VH);
    const video = document.createElement('video');
    box(video, 0, VH);
    video.getBoundingClientRect = () =>
      ({ top: 0, bottom: VH, height: VH, left: 0, width: 1024 } as DOMRect);
    viewer.appendChild(video);
    document.body.appendChild(viewer);
    await waitFor(() =>
      posted.some(m => m.type === 'REEL_VIEW' && m.open === true),
    );
    viewer.remove();
    await waitFor(() =>
      posted.some(m => m.type === 'REEL_VIEW' && m.open === false),
    );
  });

  it('describes the layout without names, texts or links', async () => {
    history.pushState({}, '', '/some.person/');
    const post = document.createElement('article');
    post.innerHTML =
      '<div><a href="/some.person/">some.person</a><p>geheim</p></div>';
    document.body.appendChild(post);
    posted.length = 0;
    // eslint-disable-next-line no-eval
    (0, eval)(INSPECT_SCRIPT);
    const text = String(posted.find(m => m.type === 'STRUCTURE')?.text);
    expect(text).toContain('path /…/');
    expect(text).toContain('article');
    expect(text).not.toMatch(/person|geheim|href|http/);
    post.remove();
  });

  it('the bridge accepts only known layouts', () => {
    const from = 'https://www.instagram.com/';
    const parse = (message: unknown) =>
      parseWebMessage(JSON.stringify(message), from);
    const layout = (mode: unknown, gap: unknown) =>
      parse({ type: 'REEL_LAYOUT', mode, gap });
    expect(layout('full', 48)).toEqual({
      type: 'REEL_LAYOUT',
      mode: 'full',
      gap: 48,
    });
    expect(layout('huge', 0)).toBeNull();
    expect(layout('full', 5000)).toBeNull();
    expect(parse({ type: 'REEL_VIEW', open: 'yes' })).toBeNull();
    expect(parse({ type: 'SHEET', open: true })).toEqual({
      type: 'SHEET',
      open: true,
    });
  });
});
