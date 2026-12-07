// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. Hotspots draw a glint and, when
// hovered (or when staging a screenshot), a label pill, so the player always sees
// what answers back. The dialogue box, the inventory strip and the screens are here.
import { DIALOGUE, FIELD, FONT, INVENTORY, UI_FONT } from './config.js';
import { STORY } from './story.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

export { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const P = STORY.palette;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font = FONT) {
    if (!fonts.has(size + font)) fonts.set(size + font, `${size}px ${font}`);
    context.font = fonts.get(size + font);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function drawHotspotMarkers(state, scene, t) {
    for (const h of scene.hotspots) {
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const hovered = state.hover === h;
      const labelled = state.showLabels || hovered;
      // A soft glint at the hotspot's centre so it reads as usable at a glance.
      const pulse = 0.45 + 0.3 * Math.sin(t * 3 + h.x);
      const glow = context.createRadialGradient(cx, cy, 2, cx, cy, 26);
      glow.addColorStop(0, `rgba(255, 210, 122, ${hovered ? 0.85 : pulse})`);
      glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
      context.fillStyle = glow;
      context.beginPath();
      context.arc(cx, cy, 26, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = hovered ? '#fff3c4' : '#ffd27a';
      context.beginPath();
      context.arc(cx, cy, 4, 0, Math.PI * 2);
      context.fill();
      if (hovered) {
        context.strokeStyle = 'rgba(255, 210, 122, 0.9)';
        context.lineWidth = 2;
        roundRect(context, h.x, h.y, h.w, h.h, 8);
        context.stroke();
      }
      if (labelled) {
        const label = `${h.verb === 'go' ? 'Go: ' : h.verb === 'talk' ? 'Talk: ' : h.verb === 'take' ? 'Take: ' : 'Use: '}${h.label}`;
        context.font = `15px ${UI_FONT}`;
        const w = context.measureText(label).width + 20;
        const lx = Math.max(8, Math.min(FIELD.width - w - 8, cx - w / 2));
        const ly = h.labelBelow ? h.y + h.h + 6 : Math.max(8, h.y - 30);
        context.fillStyle = 'rgba(16, 28, 46, 0.92)';
        roundRect(context, lx, ly, w, 24, 12);
        context.fill();
        context.strokeStyle = P.panelEdge;
        context.lineWidth = 1;
        context.stroke();
        text(label, lx + w / 2, ly + 17, 15, P.accent, 'center', UI_FONT);
      }
    }
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    const line = d ? d.lines[d.index] : state.caption;
    if (!line) return;
    const { x, y, width, height } = DIALOGUE;
    context.fillStyle = 'rgba(16, 28, 46, 0.92)';
    roundRect(context, x, y, width, height, 12);
    context.fill();
    context.strokeStyle = P.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    context.textBaseline = 'alphabetic';
    if (d && d.speaker) {
      text(d.speaker, x + 22, y + 26, 17, P.accent, 'left', UI_FONT);
    } else if (d) {
      text('—', x + 22, y + 26, 17, P.panelMuted, 'left', UI_FONT);
    } else {
      text('Look', x + 22, y + 26, 15, P.panelMuted, 'left', UI_FONT);
    }
    // Wrap the line to the box width.
    context.font = `20px ${FONT}`;
    const words = line.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (context.measureText(next).width > width - 44 && current) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    if (current) lines.push(current);
    lines.slice(0, 2).forEach((l, i) => {
      text(l, x + 22, y + 54 + i * 24, 20, P.panelText, 'left');
    });
    if (d && d.lines.length > 1) {
      text(`(${d.index + 1}/${d.lines.length} — click to continue)`, x + width - 22, y + height - 12, 13, P.panelMuted, 'right', UI_FONT);
    } else if (d) {
      text('click to continue ▼', x + width - 22, y + height - 12, 13, P.panelMuted, 'right', UI_FONT);
    }
  }

  function drawInventory(state) {
    const { x, y, width, height, slot, gap } = INVENTORY;
    context.fillStyle = 'rgba(16, 28, 46, 0.92)';
    roundRect(context, x, y, width, height, 12);
    context.fill();
    context.strokeStyle = P.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    text('Inventory', x + 18, y + 24, 14, P.panelMuted, 'left', UI_FONT);
    text(state.selected ? '— click a hotspot to use the glowing item —' : 'click an item to pick it up, then click where to use it', x + width - 18, y + 24, 14, P.panelMuted, 'right', UI_FONT);
    state.inventory.forEach((id, i) => {
      const sx = x + 8 + 150 + i * (slot + gap);
      const sy = y + 30;
      const selected = state.selected === id;
      context.fillStyle = selected ? 'rgba(255, 210, 122, 0.25)' : 'rgba(255, 255, 255, 0.06)';
      roundRect(context, sx, sy, slot, 54, 8);
      context.fill();
      context.strokeStyle = selected ? P.accent : 'rgba(255,255,255,0.18)';
      context.lineWidth = selected ? 2.5 : 1;
      context.stroke();
      const item = STORY.items[id];
      if (item) item.draw(context, sx + slot / 2, sy + 27, 0.85);
      text(item ? item.name : id, sx + slot / 2, sy + 70, 13, selected ? P.accent : P.panelText, 'center', UI_FONT);
    });
    if (state.inventory.length === 0) {
      text('empty — the night is young', x + 170, y + 62, 16, P.panelMuted, 'left');
    }
  }

  function drawHud(state, scene, t) {
    context.textBaseline = 'top';
    text(scene.name, 24, 18, 22, P.text, 'left');
    const solved = `◆ ${state.solved}/${STORY.totalPuzzles} puzzles lit`;
    text(solved, FIELD.width - 24, 18, 20, P.accent, 'right', UI_FONT);
    const mins = Math.floor(state.playSeconds / 60);
    const secs = Math.floor(state.playSeconds % 60);
    text(`${mins}:${String(secs).padStart(2, '0')}`, FIELD.width - 24, 46, 16, P.muted, 'right', UI_FONT);
  }

  function drawPanel(title, lines, prompt, accent) {
    const width = 760;
    // Wrap every line to the panel so long sentences never spill past its edges.
    context.font = `19px ${FONT}`;
    const wrapped = [];
    for (const line of lines) {
      const words = line.split(' ');
      let current = '';
      for (const word of words) {
        const next = current ? `${current} ${word}` : word;
        if (context.measureText(next).width > width - 80 && current) {
          wrapped.push(current);
          current = word;
        } else current = next;
      }
      if (current) wrapped.push(current);
    }
    const height = 150 + wrapped.length * 30;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(13, 26, 44, 0.94)';
    roundRect(context, x, y, width, height, 16);
    context.fill();
    context.strokeStyle = P.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 72, 44, accent ?? P.panelText, 'center');
    wrapped.forEach((line, i) => {
      text(line, FIELD.width / 2, y + 116 + i * 30, 19, P.panelMuted, 'center');
    });
    text(prompt, FIELD.width / 2, y + height - 30, 20, P.accent, 'center');
  }

  /** Paint one frame: the scene, the character, markers, dialogue and inventory — or a panel screen. */
  function draw(state, screen, bestSeconds, t) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#050a14';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const scene = STORY.scenes.find((s) => s.id === state.scene) ?? STORY.scenes[0];
    if (screen === SCREEN_TITLE) {
      scene.paint(context, FIELD.width, FIELD.height, state, t);
      drawPanel(STORY.title, [STORY.subtitle, ...STORY.intro], 'Click to begin — relight the lamp before dawn', P.accent);
      context.textBaseline = 'alphabetic';
      text('Click to walk · click a glowing hotspot to use it · click an item, then a hotspot, to use it there', FIELD.width / 2, 620, 18, P.muted, 'center', UI_FONT);
      text('2 scenes · 3 puzzles · 1 very hungry gull · P pauses · M mutes', FIELD.width / 2, 652, 16, P.muted, 'center', UI_FONT);
      return;
    }
    scene.paint(context, FIELD.width, FIELD.height, state, t);
    drawHotspotMarkers(state, scene, t);
    STORY.player.draw(context, state.px, state.py, state.dir, state.walking, t);
    drawHud(state, scene, t);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The lamp waits. The gull waits. The storm does not.'], 'Press P or click to carry on');
    } else if (screen === SCREEN_OVER) {
      const mins = Math.floor(state.playSeconds / 60);
      const secs = Math.floor(state.playSeconds % 60);
      const best = bestSeconds === null ? '' : `Best time ${Math.floor(bestSeconds / 60)}:${String(Math.floor(bestSeconds % 60)).padStart(2, '0')}. `;
      drawPanel(STORY.win.title, [...STORY.win.lines, '', `Solved ${state.solved}/${STORY.totalPuzzles} puzzles in ${mins}:${String(secs).padStart(2, '0')}. ${best}`], 'Press R or click to play again', P.accent);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
