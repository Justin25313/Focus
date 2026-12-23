/**
 * Your own profile gets the app's profile top.
 *
 * @jest-environment jsdom
 * @jest-environment-options {"url": "https://www.instagram.com/focus_user/"}
 */
/// <reference lib="dom" />
import {
  buildGuardConfig,
  buildGuardScript,
} from '../src/filtering/instagram/scripts';
import { PRESETS } from '../src/controls/controls';
import { parseWebMessage } from '../src/filtering/engine/messages';

type Posted = Record<string, unknown>;
const posted: Posted[] = [];

async function waitFor(condition: () => boolean, timeout = 3000) {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > timeout) {
      throw new Error('timed out');
    }
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}

beforeAll(() => {
  (window as unknown as { ReactNativeWebView: unknown }).ReactNativeWebView = {
    postMessage: (data: string) => posted.push(JSON.parse(data)),
  };
  (window as unknown as { fetch: unknown }).fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({
      data: {
        user: {
          full_name: 'Justin',
          biography: '🩺🏋️',
          profile_pic_url: 'https://example.com/me.jpg',
          edge_owner_to_timeline_media: { count: 2 },
          edge_followed_by: { count: 182 },
          edge_follow: { count: 12345 },
        },
      },
    }),
  }));
  document.body.innerHTML =
    '<main><div><header>web header</header></div></main>';
  // eslint-disable-next-line no-eval
  (0, eval)(
    buildGuardScript(buildGuardConfig(PRESETS.balanced, false, '/focus_user/')),
  );
});

describe('own profile', () => {
  it('shows name, numbers and buttons like the app', async () => {
    await waitFor(() => document.getElementById('focus-profile-top') !== null);
    const top = document.getElementById('focus-profile-top')!;
    expect(top.textContent).toContain('Justin');
    expect(top.textContent).toContain('182Follower');
    expect(top.textContent).toContain('12,3 Tsd.Gefolgt');
    expect(top.textContent).toContain('Bearbeiten');
    expect(top.nextElementSibling?.tagName).toBe('HEADER');
    expect(
      document.documentElement.hasAttribute('data-focus-own-profile'),
    ).toBe(true);
    // Focus shows the app's profile header; the web one goes.
    expect(document.documentElement.hasAttribute('data-focus-top-hidden')).toBe(
      true,
    );

    (top.querySelectorAll('.fp-btn')[1] as HTMLElement).click();
    expect(posted).toContainEqual({
      type: 'SHARE',
      url: 'https://www.instagram.com/focus_user/',
    });
  });

  it('opens the follower list from its number', async () => {
    await waitFor(() => document.getElementById('focus-profile-top') !== null);
    const buttons = document.querySelectorAll<HTMLElement>(
      '#focus-profile-top .fp-stat[role="button"]',
    );
    expect(Array.from(buttons).map(b => b.textContent)).toEqual([
      '182Follower',
      '12,3 Tsd.Gefolgt',
    ]);
    buttons[0].click();
    expect(location.pathname).toBe('/focus_user/followers/');
    history.pushState({}, '', '/focus_user/');
    await waitFor(() => document.getElementById('focus-profile-top') !== null);
  });

  it('turns the profile tabs into the app icon row', async () => {
    const row = document.createElement('div');
    row.innerHTML =
      '<a href="/focus_user/"><svg></svg>Beiträge</a>' +
      '<a href="/focus_user/tagged/"><svg></svg>Markiert</a>';
    document.querySelector('main')!.appendChild(row);
    await waitFor(() => row.hasAttribute('data-focus-profile-tabs'));
    const [posts, tagged] = Array.from(row.querySelectorAll('a'));
    expect(posts.hasAttribute('data-focus-tab-active')).toBe(true);
    expect(tagged.hasAttribute('data-focus-tab-active')).toBe(false);
    history.pushState({}, '', '/focus_user/tagged/');
    await waitFor(() => tagged.hasAttribute('data-focus-tab-active'));
    expect(posts.hasAttribute('data-focus-tab-active')).toBe(false);
    history.pushState({}, '', '/focus_user/');
  });

  it('leaves other profiles alone', async () => {
    history.pushState({}, '', '/natgeo/');
    await waitFor(() => document.getElementById('focus-profile-top') === null);
    expect(
      document.documentElement.hasAttribute('data-focus-own-profile'),
    ).toBe(false);
  });

  it('shares only the profile address', () => {
    const from = 'https://www.instagram.com/';
    const share = (url: string) =>
      parseWebMessage(JSON.stringify({ type: 'SHARE', url }), from);
    expect(share('https://www.instagram.com/focus_user/')).not.toBeNull();
    expect(share('https://evil.example/x')).toBeNull();
    expect(share(['javascript', 'alert(1)'].join(':'))).toBeNull();
  });
});
