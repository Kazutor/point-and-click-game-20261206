// Every tuning number in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 440 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How fast the character walks, in logical pixels per second. */
export const WALK_SPEED = 260;

/** Dialogue box and inventory strip geometry, in logical pixels. The scene itself
 * lives above the dialogue box (y < 470); the character stands on groundY. */
export const DIALOGUE = { x: 90, y: 476, width: 1100, height: 92 };
export const INVENTORY = { x: 90, y: 578, width: 1100, height: 104, slot: 92, gap: 10 };

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best time is kept between visits (this browser only). */
export const BEST_KEY = 'marrow-bay.best-seconds';
