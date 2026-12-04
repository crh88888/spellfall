// Mouse and keyboard catching. Letter keys (A-Z) ask for a catch of the lowest tile showing
// that letter; a pointer press asks for the tile under the point (in field coordinates, which
// the renderer converts). One-shot presses (start/restart, pause) are queued as bit flags and
// taken once by the loop, so a press between two frames is never lost or counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas, toField) {
  let actions = 0;
  const catches = [];

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (/^Key[A-Z]$/.test(event.code)) {
      if (!event.repeat) catches.push({ letter: event.code.slice(3) });
    } else return;
    event.preventDefault();
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toField(event.clientX, event.clientY);
    catches.push({ x: point.x, y: point.y });
    actions |= ACTION_CONFIRM;
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The catch requests since the last call: {letter} for a key, {x, y} for a pointer press. */
    takeCatches() {
      return catches.splice(0, catches.length);
    },
  };
}
