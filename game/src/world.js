// The game's rules and state, with no drawing and no browser in it: the character
// walks where you click, hotspots answer at once when he arrives, the inventory
// holds what you take, the gull remembers what you did, and three puzzles light
// the lamp. Everything story-specific lives in story.js; this file only drives it.
import { FIELD, STEP, WALK_SPEED } from './config.js';
import { STORY } from './story.js';
import { audio } from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function sceneById(id) {
  return STORY.scenes.find((s) => s.id === id) ?? STORY.scenes[0];
}

export function createWorld(random) {
  const state = {
    scene: STORY.startScene,
    px: STORY.startX,
    py: FIELD.groundY,
    dir: 1,
    walking: false,
    targetX: null,
    pending: null, // a function to run when the walk finishes
    inventory: [],
    selected: null,
    flags: {},
    dialogue: null, // { speaker, lines, index }
    caption: '', // one-line look text for the hovered hotspot
    solved: 0,
    won: false,
    playSeconds: 0,
    started: false,
    bestSeconds: null,
    hover: null, // hotspot under the mouse
    showLabels: false, // screenshot staging forces hotspot labels on
  };

  function reset() {
    state.scene = STORY.startScene;
    state.px = STORY.startX;
    state.dir = 1;
    state.walking = false;
    state.targetX = null;
    state.pending = null;
    state.inventory = [];
    state.selected = null;
    state.flags = {};
    state.dialogue = null;
    state.caption = '';
    state.solved = 0;
    state.won = false;
    state.playSeconds = 0;
    state.started = false;
    state.hover = null;
  }

  // ---- the API the story's hotspot actions call ----
  function api() {
    return {
      say(speaker, lines) {
        state.dialogue = { speaker, lines, index: 0 };
        audio.talk();
      },
      narrate(line) {
        state.dialogue = { speaker: null, lines: [line], index: 0 };
      },
      addItem(id) {
        if (!state.inventory.includes(id)) state.inventory.push(id);
      },
      removeItem(id) {
        state.inventory = state.inventory.filter((i) => i !== id);
        if (state.selected === id) state.selected = null;
      },
      hasItem(id) {
        return state.inventory.includes(id);
      },
      flag(name, value = true) {
        state.flags[name] = value;
      },
      hasFlag(name) {
        return !!state.flags[name];
      },
      solve() {
        state.solved = Math.min(STORY.totalPuzzles, state.solved + 1);
      },
      go(sceneId) {
        state.scene = sceneId;
        state.px = sceneId === STORY.startScene ? STORY.startX : 300;
        state.dir = 1;
        state.targetX = null;
        state.pending = null;
        state.hover = null;
        state.caption = '';
        state.dialogue = null;
      },
      win() {
        state.won = true;
      },
      sfx(name) {
        if (audio[name]) audio[name]();
      },
    };
  }

  function hotspotAt(x, y) {
    const scene = sceneById(state.scene);
    for (let i = scene.hotspots.length - 1; i >= 0; i -= 1) {
      const h = scene.hotspots[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  /** Walk to x, then run `then` (or nothing). Walking answers at once: the action fires on arrival. */
  function walkTo(x, then) {
    const clamped = Math.max(40, Math.min(FIELD.width - 40, x));
    state.targetX = clamped;
    state.walking = true;
    state.dir = clamped >= state.px ? 1 : -1;
    state.pending = then ?? null;
  }

  function runHotspot(h) {
    const a = api();
    if (state.selected !== null) {
      const item = state.selected;
      state.selected = null;
      if (typeof h.onUse === 'function') {
        const handled = h.onUse(a, state, item);
        if (handled) return;
      }
      audio.fail();
      a.narrate(`The ${STORY.items[item].name.toLowerCase()} does nothing here.`);
      return;
    }
    if (typeof h.onClick === 'function') h.onClick(a, state);
  }

  /** A click in logical coordinates. Returns true when it did something. */
  function click(x, y) {
    audio.unlock();
    // A dialogue open: any click advances it.
    if (state.dialogue) {
      advanceDialogue();
      return true;
    }
    // Inventory strip: select or deselect an item. Slots start after the 150px
    // label area, mirroring render.js.
    const inv = inventoryGeometry();
    if (x >= inv.x && x <= inv.x + inv.width && y >= inv.y && y <= inv.y + inv.height) {
      const slot = Math.floor((x - inv.x - 8 - 150) / (inv.slot + inv.gap));
      const id = slot >= 0 ? state.inventory[slot] : undefined;
      if (id) {
        state.selected = state.selected === id ? null : id;
        audio.click();
      } else {
        state.selected = null;
      }
      return true;
    }
    const h = hotspotAt(x, y);
    if (h) {
      audio.click();
      walkTo(h.anchor.x, () => runHotspot(h));
      return true;
    }
    // Empty ground: just walk there.
    if (y > 360 && y < FIELD.groundY + 40) {
      walkTo(x, null);
      return true;
    }
    return false;
  }

  function advanceDialogue() {
    if (!state.dialogue) return;
    state.dialogue.index += 1;
    audio.click();
    if (state.dialogue.index >= state.dialogue.lines.length) state.dialogue = null;
  }

  function setHover(x, y) {
    const h = hotspotAt(x, y);
    state.hover = h;
    state.caption = h ? h.look : '';
  }

  /** Arrow-key walking: step the character directly, cancelling any click walk. */
  function nudge(dir, dt) {
    if (state.walking && state.pending) return;
    state.walking = true;
    state.targetX = null;
    state.px = Math.max(40, Math.min(FIELD.width - 40, state.px + dir * WALK_SPEED * dt));
    state.dir = dir;
  }

  function step(dt) {
    if (state.won) return;
    state.playSeconds += dt;
    if (!state.walking || state.targetX === null) return;
    const dx = state.targetX - state.px;
    const move = WALK_SPEED * dt;
    if (Math.abs(dx) <= move) {
      state.px = state.targetX;
      state.walking = false;
      state.targetX = null;
      const pending = state.pending;
      state.pending = null;
      if (pending) pending();
    } else {
      state.px += Math.sign(dx) * move;
      state.dir = Math.sign(dx);
    }
  }

  function inventoryGeometry() {
    // Mirrors config INVENTORY; kept here so world and render agree.
    return { x: 90, y: 578, width: 1100, height: 104, slot: 92, gap: 10 };
  }

  reset();
  return {
    state,
    reset,
    click,
    setHover,
    step,
    nudge,
    advanceDialogue,
    hotspotAt,
    inventoryGeometry,
    scene() {
      return sceneById(state.scene);
    },
  };
}
