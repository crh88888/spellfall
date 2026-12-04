// Drawing only: the round's state, the falling tiles and the current screen in, pixels out.
// The 1280x800 playfield is scaled to fit the window and centred; the margin takes the
// backdrop colour. Everything is flat canvas shapes and text drawn in code — no images.
import { FIELD, FONT, HEARTS, PALETTE, ROUND_SECONDS, TILE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** The Play Again button on the end screen, in field coordinates (main.js hit-tests clicks). */
export const END_BUTTON = { x: FIELD.width / 2 - 130, y: 580, width: 260, height: 58 };

/** Decorative letters drifting behind the title panel: letter, x, y, size. */
const TITLE_RAIN = [
  ['S', 120, 150, 44], ['P', 220, 330, 34], ['E', 1060, 170, 40], ['L', 1150, 380, 34],
  ['A', 90, 560, 36], ['R', 1180, 590, 42], ['W', 300, 640, 30], ['O', 980, 660, 30],
  ['D', 180, 90, 28], ['G', 1100, 90, 28],
];

/** Where each crack appears on the ground, by crack count (fixed spots, left to right). */
const CRACK_X = [210, 480, 760, 1010, 330, 620, 900, 150, 1120, 540];

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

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

  /** Convert a client (CSS pixel) point to field coordinates, for pointer catching. */
  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const px = (clientX - rect.left) * ratio;
    const py = (clientY - rect.top) * ratio;
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  function text(value, x, y, size, color, align, bold) {
    context.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
  }

  function drawHeart(cx, cy, size, color) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(cx, cy + size * 0.9);
    context.bezierCurveTo(cx - size * 1.3, cy, cx - size * 0.7, cy - size * 1.1, cx, cy - size * 0.35);
    context.bezierCurveTo(cx + size * 0.7, cy - size * 1.1, cx + size * 1.3, cy, cx, cy + size * 0.9);
    context.fill();
  }

  function drawSky() {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.groundY);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.cloud;
    context.globalAlpha = 0.5;
    for (const [x, y, w] of [[150, 150, 130], [880, 128, 170], [520, 196, 100], [1120, 240, 110]]) {
      context.beginPath();
      context.ellipse(x, y, w / 2, 20, 0, 0, Math.PI * 2);
      context.ellipse(x + w / 4, y - 14, w / 3, 24, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawGround(state) {
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = PALETTE.groundTop;
    context.fillRect(0, FIELD.groundY, FIELD.width, 12);
    context.strokeStyle = PALETTE.crack;
    context.lineWidth = 3;
    for (let index = 0; index < state.cracks && index < CRACK_X.length; index += 1) {
      const x = CRACK_X[index];
      context.beginPath();
      context.moveTo(x, FIELD.groundY + 12);
      context.lineTo(x + 14, FIELD.groundY + 34);
      context.lineTo(x + 2, FIELD.groundY + 52);
      context.lineTo(x + 18, FIELD.groundY + 70);
      context.stroke();
    }
  }

  function drawSlots(state) {
    const size = 46;
    const gap = 8;
    const total = state.word.length * (size + gap) - gap;
    let x = (FIELD.width - total) / 2;
    context.textBaseline = 'middle';
    for (let index = 0; index < state.word.length; index += 1) {
      const filled = index < state.nextIndex;
      const isNext = index === state.nextIndex;
      context.fillStyle = filled ? PALETTE.slotFilled : PALETTE.slotEmpty;
      roundRect(x, 26, size, size, 9);
      context.fill();
      context.lineWidth = isNext ? 4 : 2;
      context.strokeStyle = isNext ? PALETTE.slotNext : PALETTE.slotEdge;
      context.stroke();
      if (filled) text(state.word[index], x + size / 2, 26 + size / 2 + 2, 28, '#ffffff', 'center', true);
      x += size + gap;
    }
    context.textBaseline = 'alphabetic';
  }

  function drawHud(state) {
    context.fillStyle = 'rgba(9, 16, 32, 0.55)';
    context.fillRect(0, 0, FIELD.width, 100);
    // The clock as a shrinking gold bar across the very top.
    context.fillStyle = PALETTE.accent;
    context.fillRect(0, 0, FIELD.width * (state.timeLeft / ROUND_SECONDS), 6);
    drawSlots(state);
    context.textBaseline = 'middle';
    text(`SCORE ${state.score}`, 24, 38, 27, PALETTE.text, 'left', true);
    text(`COMBO x${state.combo}`, 24, 74, 21, state.combo >= 3 ? PALETTE.accent : PALETTE.muted, 'left', true);
    text(`TIME ${Math.ceil(state.timeLeft)}`, FIELD.width - 24, 30, 25, PALETTE.text, 'right', true);
    text(`LEVEL ${state.level}`, FIELD.width - 24, 88, 19, PALETTE.muted, 'right', true);
    for (let index = 0; index < HEARTS; index += 1) {
      drawHeart(FIELD.width - 150 + index * 42, 66, 15, index < state.hearts ? PALETTE.heart : PALETTE.heartLost);
    }
    context.textBaseline = 'alphabetic';
    // The clue: half the game. It sits under the slots for the whole word.
    if (state.clue) {
      text(`CLUE: ${state.clue}`, FIELD.width / 2, 128, 20, '#dcebfb', 'center', false);
    }
    if (state.feedback.timer > 0 && state.feedback.text) {
      text(state.feedback.text, FIELD.width / 2, 160, 25, state.feedback.kind === 'bad' ? PALETTE.bad : PALETTE.good, 'center', true);
    }
  }

  function drawTiles(tiles, isNeeded) {
    context.textBaseline = 'middle';
    for (const tile of tiles) {
      if (!tile.active) continue;
      const half = TILE.size / 2;
      const sway = Math.sin(tile.wobble) * 4;
      const x = tile.x + sway - half;
      const y = tile.y - half;
      const needed = isNeeded(tile);
      const golden = needed && tile.golden;
      if (needed) {
        context.shadowColor = golden ? '#fff3a0' : PALETTE.tileNeeded;
        context.shadowBlur = golden ? 30 : 18;
      }
      context.fillStyle = golden ? '#ffe97a' : needed ? PALETTE.tileNeeded : PALETTE.tile;
      roundRect(x, y, TILE.size, TILE.size, 11);
      context.fill();
      context.shadowBlur = 0;
      context.lineWidth = golden ? 4 : 3;
      context.strokeStyle = needed ? PALETTE.tileNeededEdge : PALETTE.tileEdge;
      context.stroke();
      text(tile.letter, tile.x + sway, tile.y + 2, 31, PALETTE.tileText, 'center', true);
      if (golden) {
        // Sparkles at two corners, so a golden tile reads at a glance.
        context.fillStyle = '#fff8d6';
        for (const [sx, sy] of [[x + 8, y + 8], [x + TILE.size - 8, y + TILE.size - 10]]) {
          context.beginPath();
          context.moveTo(sx, sy - 7);
          context.lineTo(sx + 3, sy - 3);
          context.lineTo(sx + 7, sy);
          context.lineTo(sx + 3, sy + 3);
          context.lineTo(sx, sy + 7);
          context.lineTo(sx - 3, sy + 3);
          context.lineTo(sx - 7, sy);
          context.lineTo(sx - 3, sy - 3);
          context.closePath();
          context.fill();
        }
        text('GOLD x2', tile.x + sway, y - 13, 14, '#ffe97a', 'center', true);
      } else if (needed) {
        text('NEXT', tile.x + sway, y - 12, 13, PALETTE.tileNeeded, 'center', true);
      }
    }
    context.textBaseline = 'alphabetic';
  }

  function drawEffects(state) {
    for (const effect of state.effects) {
      const t = effect.age / effect.life;
      if (effect.kind === 'pop') {
        context.globalAlpha = 1 - t;
        text(effect.text, effect.x, effect.y - 14 - t * 44, 26, effect.color, 'center', true);
      } else if (effect.kind === 'shards') {
        context.globalAlpha = 1 - t;
        context.fillStyle = effect.color;
        for (let index = 0; index < 7; index += 1) {
          const angle = effect.seed * 6.28 + (index * 6.28) / 7;
          const dist = 12 + t * 46;
          context.fillRect(effect.x + Math.cos(angle) * dist - 4, effect.y + Math.sin(angle) * dist - 4 + t * 22, 8, 8);
        }
      } else {
        context.globalAlpha = 0.5 * (1 - t);
        context.fillStyle = effect.color;
        context.beginPath();
        context.ellipse(effect.x, effect.y, 20 + t * 30, 7, 0, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  }

  function drawBanner(state) {
    if (state.banner.timer <= 0) return;
    context.fillStyle = 'rgba(9, 16, 32, 0.72)';
    roundRect(FIELD.width / 2 - 360, 330, 720, 92, 16);
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = PALETTE.slotFilled;
    context.stroke();
    text(state.banner.text, FIELD.width / 2, 388, 34, PALETTE.good, 'center', true);
  }

  function drawFlash(state) {
    if (state.flash <= 0) return;
    context.strokeStyle = `rgba(255, 70, 55, ${Math.min(0.9, state.flash * 1.8)})`;
    context.lineWidth = 16;
    context.strokeRect(8, 8, FIELD.width - 16, FIELD.height - 16);
  }

  function drawPanel(x, y, width, height) {
    context.fillStyle = 'rgba(8, 13, 26, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(x, y, width, height, 20);
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = PALETTE.panelEdge;
    context.stroke();
  }

  function drawTitle(state, best) {
    context.textBaseline = 'middle';
    for (const [letter, x, y, size] of TITLE_RAIN) {
      context.globalAlpha = 0.35;
      context.fillStyle = PALETTE.tile;
      roundRect(x - size / 2, y - size / 2, size, size, 9);
      context.fill();
      context.globalAlpha = 1;
      text(letter, x, y + 2, size * 0.62, PALETTE.tileText, 'center', true);
    }
    const width = 900;
    const height = 620;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    drawPanel(x, y, width, height);
    text('SPELLFALL', FIELD.width / 2, y + 60, 66, PALETTE.accent, 'center', true);
    text('Solve the clue. Catch the word.', FIELD.width / 2, y + 108, 28, PALETTE.text, 'center', true);
    const lines = [
      'HOW TO PLAY',
      'Every word comes with a CLUE. Work out the word from its clue,',
      'then catch its letters IN ORDER as they rain down as tiles:',
      'CLICK a falling tile, or PRESS its letter key.',
      'Gold tiles marked NEXT are the letter you need right now.',
      'Catch any other letter and it shatters — your combo resets.',
      'A NEEDED letter that hits the ground cracks it: lose 1 of 3 hearts.',
      'A GOLDEN letter pays double points and adds +2 combo.',
      'Finish a word for a bonus: word length x combo x 10.',
      'You have 90 seconds. Pause: P or Esc.',
    ];
    for (let index = 0; index < lines.length; index += 1) {
      const isHead = index === 0;
      text(lines[index], FIELD.width / 2, y + 152 + index * 32, isHead ? 24 : 22, isHead ? PALETTE.accent : PALETTE.text, 'center', isHead);
    }
    if (best > 0) text(`BEST SCORE ${best}`, FIELD.width / 2, y + 492, 22, PALETTE.muted, 'center', true);
    context.fillStyle = PALETTE.accent;
    roundRect(FIELD.width / 2 - 170, y + 520, 340, 56, 14);
    context.fill();
    text('CLICK OR PRESS SPACE TO PLAY', FIELD.width / 2, y + 549, 21, '#2b2118', 'center', true);
    context.textBaseline = 'alphabetic';
  }

  function drawOver(state, best, accuracy) {
    const width = 760;
    const height = 560;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    drawPanel(x, y, width, height);
    context.textBaseline = 'middle';
    text('ROUND OVER', FIELD.width / 2, y + 62, 52, PALETTE.accent, 'center', true);
    text(state.overReason === 'Time up' ? 'Time is up!' : 'The ground cracked once too often.', FIELD.width / 2, y + 112, 24, PALETTE.text, 'center', false);
    const rows = [
      ['FINAL SCORE', `${state.score}`],
      ['WORDS COMPLETED', `${state.wordsCompleted}`],
      ['BEST COMBO', `x${state.bestCombo}`],
      ['ACCURACY', `${accuracy}%`],
      ['BEST SCORE EVER', `${Math.max(best, state.score)}`],
    ];
    for (let index = 0; index < rows.length; index += 1) {
      const ry = y + 168 + index * 52;
      text(rows[index][0], FIELD.width / 2 - 40, ry, 24, PALETTE.muted, 'right', true);
      text(rows[index][1], FIELD.width / 2 + 40, ry, 30, PALETTE.text, 'left', true);
    }
    context.fillStyle = PALETTE.accent;
    roundRect(END_BUTTON.x, END_BUTTON.y, END_BUTTON.width, END_BUTTON.height, 14);
    context.fill();
    text('PLAY AGAIN', FIELD.width / 2, END_BUTTON.y + END_BUTTON.height / 2 + 2, 26, '#2b2118', 'center', true);
    text('or press Space', FIELD.width / 2, END_BUTTON.y + END_BUTTON.height + 30, 19, PALETTE.muted, 'center', false);
    context.textBaseline = 'alphabetic';
  }

  function drawPaused() {
    const width = 560;
    const height = 240;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    drawPanel(x, y, width, height);
    context.textBaseline = 'middle';
    text('PAUSED', FIELD.width / 2, y + 84, 46, PALETTE.accent, 'center', true);
    text('The letters will wait for you.', FIELD.width / 2, y + 140, 23, PALETTE.text, 'center', false);
    text('Press P or Esc to resume', FIELD.width / 2, y + 190, 21, PALETTE.muted, 'center', false);
    context.textBaseline = 'alphabetic';
  }

  /** Paint one frame of the given screen. `scene` carries the round, tiles and helpers. */
  function draw(scene, screen, best) {
    const state = scene.round.state;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky();
    drawGround(state);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    drawTiles(scene.tiles, scene.isNeeded);
    drawEffects(state);
    drawHud(state);
    drawBanner(state);
    drawFlash(state);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best, scene.accuracy());
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
