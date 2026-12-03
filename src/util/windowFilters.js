import Meta from 'gi://Meta';

// Helper windows that must never be tiled.  wl-clipboard (wl-copy/wl-paste)
// maps an invisible toplevel for a few milliseconds to gain the focus it
// needs to set the clipboard; tiling it makes a neighbour shrink and spring
// back on every copy.
const NEVER_TILE_CLASSES = new Set([
    'wl-clipboard',
    'io.github.bugaevc.wl-clipboard',
]);

// Anything smaller than this in either dimension is a helper surface, not
// a window the user can work in.
const MIN_TILE_SIZE = 16;

/**
 * Determine whether a window should be auto-tiled.
 * @param {Meta.Window} metaWindow
 * @param {string[]} floatList - WM_CLASS values that should always float
 * @returns {boolean}
 */
export function shouldTile(metaWindow, floatList) {
    try {
        if (metaWindow.get_window_type() !== Meta.WindowType.NORMAL)
            return false;

        if (metaWindow.is_skip_taskbar())
            return false;

        if (metaWindow.get_transient_for() !== null)
            return false;

        if (metaWindow.minimized)
            return false;

        if (metaWindow.is_fullscreen())
            return false;

        const wmClass = metaWindow.get_wm_class();
        if (wmClass && floatList.includes(wmClass))
            return false;
        if (wmClass && NEVER_TILE_CLASSES.has(wmClass))
            return false;
        if (NEVER_TILE_CLASSES.has(metaWindow.get_title()))
            return false;

        return true;
    } catch (_e) {
        return false;
    }
}

/**
 * Whether a mapped window is too small to be a real application window.
 * Only meaningful after the window's first frame — before that a Wayland
 * window has no geometry yet, which is why this is not part of shouldTile.
 * @param {Meta.Window} metaWindow
 * @returns {boolean}
 */
export function isHelperSized(metaWindow) {
    try {
        const frame = metaWindow.get_frame_rect();
        return frame.width < MIN_TILE_SIZE || frame.height < MIN_TILE_SIZE;
    } catch (_e) {
        return true;
    }
}
