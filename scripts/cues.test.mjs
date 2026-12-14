import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(
  new URL("../public/cues.js", import.meta.url),
  "utf8",
);

function page(storage = new Map()) {
  const attrs = {},
    handlers = {},
    events = [];
  const toggle = {
    setAttribute(k, v) {
      attrs[k] = v;
    },
    getAttribute(k) {
      return attrs[k];
    },
    closest() {
      return toggle;
    },
  };
  const control = {
    textContent: "Projects",
    getAttribute: () => null,
    closest() {
      return control;
    },
    matches() {
      return true;
    },
    contains() {
      return false;
    },
  };
  const lengths = [];
  const param = {
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
  };
  class AudioContext {
    currentTime = 0;
    state = "running";
    createOscillator() {
      return {
        frequency: param,
        connect(node) {
          return node;
        },
        start() {
          events.push("start");
        },
        stop(t) {
          lengths.push(t);
          assert(t > 0 && t < 0.25);
        },
      };
    }
    createGain() {
      return { gain: param, connect() {} };
    }
  }
  runInNewContext(source, {
    window: { AudioContext },
    AudioContext,
    document: {
      querySelector: () => toggle,
      addEventListener: (key, fn) => (handlers[key] = fn),
    },
    localStorage: {
      getItem: (k) => storage.get(k),
      setItem: (k, v) => storage.set(k, v),
    },
  });
  return { toggle, control, attrs, events, handlers, lengths };
}

test("sound waits for interaction, throttles hover and persists mute across documents", () => {
  const storage = new Map();
  const { handlers, control, toggle, attrs, events } = page(storage);
  handlers["ku:section"]();
  assert.equal(events.length, 0);
  handlers.pointerdown();
  handlers.click({ target: control });
  handlers["ku:section"]();
  for (const timeStamp of [100, 120])
    handlers.pointerover({ target: control, pointerType: "mouse", timeStamp });
  assert.equal(events.length, 3);
  handlers.click({ target: toggle });
  assert.equal(attrs["aria-pressed"], "false");
  handlers.change();
  handlers.click({ target: control });
  assert.equal(events.length, 3);
  const lab = page(storage);
  assert.equal(lab.attrs["aria-label"], "Enable sound");
  lab.handlers.click({ target: lab.toggle });
  assert.equal(lab.attrs["aria-pressed"], "true");
  assert.equal(lab.events.length, 1);
});

test("icon buttons and Escape play the same close cue", () => {
  const { handlers, control, lengths } = page();
  control.textContent = "×";
  control.getAttribute = () => "Close projects";
  handlers.click({ target: control });
  handlers.keydown({ key: "Escape" });
  assert.equal(lengths.length, 2);
  assert.equal(lengths[0], lengths[1]);
  control.getAttribute = () => "Browse all projects";
  handlers.click({ target: control });
  assert.ok(lengths[2] > lengths[0]);
});
