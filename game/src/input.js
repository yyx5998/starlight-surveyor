// Starlight Surveyor — keyboard and mouse input.
// The game reads this one object every frame; it never touches the DOM
// event handlers directly, which keeps the physics easy to test.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    // Where the player last clicked inside the canvas (play area coords),
    // or null when there is no active click-to-fly target.
    clickTarget: null,
    // True for exactly one frame after a click, so menus can react to it.
    clicked: false,
    mouse: { x: 0, y: 0 },

    isDown(code) {
      return this.keys.has(code);
    },

    // The thrust direction from WASD / arrow keys, as a unit-ish vector.
    thrustVector() {
      let x = 0;
      let y = 0;
      if (this.isDown('KeyA') || this.isDown('ArrowLeft')) x -= 1;
      if (this.isDown('KeyD') || this.isDown('ArrowRight')) x += 1;
      if (this.isDown('KeyW') || this.isDown('ArrowUp')) y -= 1;
      if (this.isDown('KeyS') || this.isDown('ArrowDown')) y += 1;
      if (x !== 0 && y !== 0) {
        const len = Math.hypot(x, y);
        x /= len;
        y /= len;
      }
      return { x, y };
    },

    endFrame() {
      this.clicked = false;
    },
  };

  function canvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    input.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
  });
  canvas.addEventListener('mousemove', (e) => {
    input.mouse = canvasPoint(e);
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = canvasPoint(e);
    input.mouse = p;
    input.clicked = true;
    // A click inside the play area (left of the log panel, below the HUD)
    // becomes a fly-to target; a click elsewhere just wakes the menus.
    if (p.x < 1016 && p.y > 44) {
      input.clickTarget = p;
    }
  });

  return input;
}
