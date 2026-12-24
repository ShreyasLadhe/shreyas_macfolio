import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { INITIAL_Z_INDEX, WINDOW_CONFIG } from "#constants/index.js";
import { ARRANGE_PRESETS } from "#utils/windowLayout.js";
import { clearWindowRuntimeData } from "#utils/windowRegistry.js";

const useWindowStore = create(
    immer((set) => ({
        windows: WINDOW_CONFIG,
        nextZIndex: INITIAL_Z_INDEX + 1,
        snapPreview: null,

        setSnapPreview: (preview) =>
            set((state) => {
                state.snapPreview = preview;
            }),

        openWindow: (windowKey, data = null) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win) return;

                if (win.isOpen && (win.isMinimized || win.minimizeState === "minimized")) {
                    win.minimizeState = "restoring";
                    win.zIndex = state.nextZIndex++;
                    win.data = data ?? win.data;
                    return;
                }

                if (win.isOpen) {
                    win.zIndex = state.nextZIndex++;
                    win.data = data ?? win.data;
                    return;
                }

                win.isOpen = true;
                win.isMinimized = false;
                win.minimizeState = "idle";
                win.minimizedAt = null;
                win.thumbnailUrl = null;
                win.layoutMode = "normal";
                win.snapZone = null;
                win.restoreBounds = null;
                win.zIndex = state.nextZIndex++;
                win.data = data ?? win.data;
            }),

        closeWindow: (windowKey) => {
            clearWindowRuntimeData(windowKey);
            set((state) => {
                const win = state.windows[windowKey];
                if (!win) return;
                win.isOpen = false;
                win.isMinimized = false;
                win.minimizeState = "idle";
                win.minimizedAt = null;
                win.thumbnailUrl = null;
                win.layoutMode = "normal";
                win.snapZone = null;
                win.restoreBounds = null;
                win.zIndex = INITIAL_Z_INDEX;
                win.data = null;
            });
        },

        focusWindow: (windowKey) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win) return;
                win.zIndex = state.nextZIndex++;
            }),

        startMinimize: (windowKey, thumbnailUrl) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win || !win.isOpen || win.minimizeState !== "idle" || win.layoutMode === "fullscreen") {
                    return;
                }
                win.minimizeState = "minimizing";
                win.minimizedAt = Date.now();
                win.thumbnailUrl = thumbnailUrl ?? null;
            }),

        finishMinimize: (windowKey) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win) return;
                win.isMinimized = true;
                win.minimizeState = "minimized";
            }),

        requestRestore: (windowKey) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win || !win.isOpen) return;
                if (!win.isMinimized && win.minimizeState !== "minimized") {
                    win.zIndex = state.nextZIndex++;
                    return;
                }
                win.minimizeState = "restoring";
                win.zIndex = state.nextZIndex++;
            }),

        finishRestore: (windowKey) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win) return;
                win.isMinimized = false;
                win.minimizeState = "idle";
                win.minimizedAt = null;
                win.thumbnailUrl = null;
            }),

        setWindowLayout: (windowKey, zone, currentBounds = null) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win || !win.isOpen) return;

                if (zone === "normal") {
                    win.layoutMode = "normal";
                    win.snapZone = null;
                    win.zIndex = state.nextZIndex++;
                    return;
                }

                if ((win.layoutMode === "normal" || win.layoutMode === "custom") && currentBounds) {
                    win.restoreBounds = currentBounds;
                }

                win.snapZone = zone;
                win.layoutMode =
                    zone === "fullscreen" ? "fullscreen" : zone === "fill" ? "fill" : "tiled";
                win.zIndex = state.nextZIndex++;
            }),

        markManualResize: (windowKey, initialBounds = null) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win || !win.isOpen || win.layoutMode === "fullscreen") return;
                if (win.layoutMode === "normal" && !win.restoreBounds && initialBounds) {
                    win.restoreBounds = initialBounds;
                }
                win.layoutMode = "custom";
                win.snapZone = null;
            }),

        clearRestoreBounds: (windowKey) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win) return;
                win.restoreBounds = null;
            }),

        clearSnapOnDrag: (windowKey) =>
            set((state) => {
                const win = state.windows[windowKey];
                if (!win || win.layoutMode === "fullscreen") return;
                win.layoutMode = "custom";
                win.snapZone = null;
            }),

        arrangeWindows: (primaryKey, preset, capturedBoundsMap = {}) =>
            set((state) => {
                const zones = ARRANGE_PRESETS[preset];
                if (!zones) return;

                const candidates = Object.entries(state.windows)
                    .filter(
                        ([key, win]) =>
                            key !== primaryKey &&
                            win.isOpen &&
                            !win.isMinimized &&
                            win.minimizeState === "idle" &&
                            win.layoutMode !== "fullscreen",
                    )
                    .sort(([, a], [, b]) => b.zIndex - a.zIndex)
                    .map(([key]) => key);

                const orderedKeys = [primaryKey, ...candidates].slice(0, zones.length);

                orderedKeys.forEach((key, idx) => {
                    const win = state.windows[key];
                    if (!win || !win.isOpen) return;
                    if (
                        (win.layoutMode === "normal" || win.layoutMode === "custom") &&
                        capturedBoundsMap[key]
                    ) {
                        win.restoreBounds = capturedBoundsMap[key];
                    }
                    win.snapZone = zones[idx];
                    win.layoutMode = "tiled";
                    win.zIndex = state.nextZIndex++;
                });
            }),
    })),
);

export default useWindowStore;
