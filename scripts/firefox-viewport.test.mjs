import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { firefoxViewportBootstrap } from '../app/lib/firefox-viewport.ts';

const ipadUA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.4 Safari/605.1.15';
const iphoneUA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 FxiOS/145.0 Mobile/15E148 Safari/605.1.15';

function browser({ ua = ipadUA, touch = 5, storage = new Map(), blockedStorage = false, loading = false } = {}) {
  const css = new Map();
  const listeners = new Map();
  const timers = new Map();
  const stats = { reads: 0, writes: 0, probes: 0 };
  let observer;
  let timer = 0;
  let connected = false;
  const context = {
    navigator: { userAgent: ua, maxTouchPoints: touch },
    innerWidth: 1194,
    innerHeight: 698,
    scrollY: 0,
    orientation: 90,
    unitHeight: 698,
    screen: { width: 834, height: 1194 },
    document: {
      readyState: loading ? 'loading' : 'complete',
      addEventListener: (event, listener) => listeners.set(event, listener),
      activeElement: null,
      documentElement: {
        style: {
          setProperty: (key, value) => {
            css.set(key, value);
            stats.writes++;
          }
        }
      },
      body: {
        append: () => {
          stats.probes++;
        }
      },
      createElement: () => ({
        style: {},
        setAttribute() {},
        getBoundingClientRect() {
          stats.reads++;
          return { height: context.unitHeight };
        },
        remove() {
          stats.probes--;
        }
      })
    },
    sessionStorage: {
      getItem(key) {
        if (blockedStorage) throw new Error('Storage blocked');
        return storage.get(key);
      },
      setItem(key, value) {
        if (blockedStorage) throw new Error('Storage blocked');
        storage.set(key, value);
      }
    },
    ResizeObserver: class {
      constructor(callback) {
        observer = callback;
      }
      observe() {
        connected = true;
      }
      disconnect() {
        connected = false;
      }
    },
    addEventListener: (event, listener) => listeners.set(event, listener),
    setTimeout: (callback) => {
      timers.set(++timer, callback);
      return timer;
    },
    clearTimeout: (id) => timers.delete(id)
  };
  context.window = context;
  runInNewContext(firefoxViewportBootstrap, context);
  return {
    context,
    css,
    stats,
    listeners,
    storage,
    resize(values) {
      Object.assign(context, values);
      listeners.get('resize')?.();
    },
    probe(values) {
      Object.assign(context, values);
      if (connected) observer([{ contentRect: { height: context.unitHeight } }]);
    },
    settle() {
      for (const [id, callback] of timers) {
        timers.delete(id);
        callback();
      }
    },
    get observing() {
      return connected;
    }
  };
}

test('desktop, Android, identified iOS competitors and iPhone Safari do no DOM work', () => {
  for (const [ua, touch] of [
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) Gecko/20100101 Firefox/145.0', 0],
    ['Mozilla/5.0 (Android 16) Gecko/20100101 Firefox/145.0', 5],
    [ipadUA, 0],
    [ipadUA + ' CriOS/145.0', 5],
    [ipadUA + ' EdgiOS/145.0', 5],
    [ipadUA + ' Brave/1.84', 5],
    [iphoneUA.replace('FxiOS/145.0 ', ''), 5]
  ]) {
    const b = browser({ ua, touch });
    assert.deepEqual(b.stats, { reads: 0, writes: 0, probes: 0 });
    assert.equal(b.listeners.size, 0);
  }
});

test('the ambiguous iPad probe waits for parsed body content while known Firefox freezes in head', () => {
  const b = browser({ loading: true });
  assert.equal(b.stats.probes, 0);
  assert.equal(b.stats.reads, 0);
  b.listeners.get('DOMContentLoaded')();
  assert.equal(b.stats.probes, 1);
  assert.equal(b.observing, true);
  const firefox = browser({ ua: iphoneUA, loading: true });
  assert.equal(firefox.css.get('--vh-100'), '698px');
  assert.equal(firefox.stats.probes, 0);
  assert.equal(firefox.listeners.has('DOMContentLoaded'), false);
});

test('identified Firefox freezes content and covers the expanded viewport without scroll work', () => {
  const b = browser({ ua: iphoneUA });
  assert.equal(b.css.get('--vh-100'), '698px');
  assert.equal(b.css.get('--vh'), '6.98px');
  assert.equal(b.css.get('--vh-cover'), '834px');
  const initial = { ...b.stats };
  for (const height of [788, 698, 400, 788]) b.resize({ innerHeight: height, scrollY: 900 });
  assert.deepEqual(b.stats, initial, 'toolbar and keyboard resizing must not read layout or write styles');
  assert.equal(b.observing, false);
  assert.equal(b.stats.probes, 0);
  assert.equal(b.listeners.has('scroll'), false);
});

test('correct Safari/Brave stable units stay native during scrolling and rotation', () => {
  const b = browser();
  b.probe({ scrollY: 900, innerHeight: 788 });
  assert.equal(b.css.size, 0);
  b.resize({ innerWidth: 834, innerHeight: 1058, unitHeight: 1058, orientation: 0 });
  b.probe({ scrollY: 500 });
  b.settle();
  b.probe({ innerHeight: 1148, scrollY: 1000 });
  assert.equal(b.css.size, 0);
  assert.equal(b.observing, true);
});

test('ambiguous Firefox freezes the pre-scroll size, disconnects and remembers the bug for navigation', () => {
  const b = browser();
  b.probe({ unitHeight: 788, innerHeight: 788, scrollY: 900 });
  assert.equal(b.css.get('--vh-100'), '698px');
  assert.equal(b.observing, false);
  assert.equal(b.stats.probes, 0);
  assert.equal(browser({ storage: b.storage }).css.get('--vh-100'), '698px');
  assert.equal(browser({ ua: ipadUA.replace('26.4', '27.0'), storage: b.storage }).css.size, 0);
});

test('rotation and split-view width changes refresh frozen geometry, then ignore toolbar resizing', () => {
  const b = browser({ ua: iphoneUA });
  b.listeners.get('orientationchange')();
  b.resize({ innerWidth: 834, innerHeight: 1038, orientation: 0 });
  assert.equal(b.css.get('--vh-100'), '1038px');
  b.context.innerHeight = 1058;
  b.settle();
  assert.equal(b.css.get('--vh-100'), '1058px');
  assert.equal(b.css.get('--vh-cover'), '1194px');
  b.resize({ innerHeight: 1148 });
  assert.equal(b.css.get('--vh-100'), '1058px');
  b.resize({ innerWidth: 600, innerHeight: 1058 });
  b.settle();
  assert.equal(b.css.get('--vh-100'), '1058px');
});

test('height changes without scrolling and editable keyboard focus cannot activate the probe', () => {
  const b = browser();
  b.probe({ unitHeight: 720, innerHeight: 720 });
  assert.equal(b.css.size, 0);
  b.context.document.activeElement = { matches: () => true, isContentEditable: false };
  b.probe({ unitHeight: 400, innerHeight: 400, scrollY: 900 });
  assert.equal(b.css.size, 0);
  b.context.document.activeElement = { matches: () => false, isContentEditable: true };
  b.probe({ unitHeight: 450 });
  assert.equal(b.css.size, 0);
});

test('storage restrictions do not prevent detection or freezing', () => {
  const b = browser({ blockedStorage: true });
  b.probe({ unitHeight: 788, innerHeight: 788, scrollY: 900 });
  assert.equal(b.css.get('--vh-100'), '698px');
  assert.equal(b.observing, false);
});
