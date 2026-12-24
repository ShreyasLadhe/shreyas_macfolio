import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import useWindowStore from "#store/window.js";
import WindowLayoutMenu from "#components/WindowLayoutMenu.jsx";
import { captureWindowSnapshot } from "#utils/genieEffect.js";
import {
    getWindowElement,
    setPreMinimizeRect,
    setWindowSnapshot,
} from "#utils/windowRegistry.js";

const WindowControls = ({ target }) => {
    const win = useWindowStore((state) => state.windows[target]);
    const closeWindow = useWindowStore((state) => state.closeWindow);
    const startMinimize = useWindowStore((state) => state.startMinimize);
    const setWindowLayout = useWindowStore((state) => state.setWindowLayout);
    const arrangeWindows = useWindowStore((state) => state.arrangeWindows);
    const setSnapPreview = useWindowStore((state) => state.setSnapPreview);

    const [menuOpen, setMenuOpen] = useState(false);
    const [altPressed, setAltPressed] = useState(false);

    const greenBtnRef = useRef(null);
    const openTimerRef = useRef(null);
    const closeTimerRef = useRef(null);
    const isBusyRef = useRef(false);

    const isFullScreen = win?.layoutMode === "fullscreen";
    const isMinimizing = win?.minimizeState !== "idle";
    const isMenuOpen = menuOpen && Boolean(win?.isOpen) && !win?.isMinimized && !isMinimizing;

    const clearTimers = useCallback(() => {
        if (openTimerRef.current) {
            clearTimeout(openTimerRef.current);
            openTimerRef.current = null;
        }
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    }, []);

    useEffect(() => {
        const handleKey = (e) => setAltPressed(e.altKey);
        const handleBlur = () => setAltPressed(false);
        window.addEventListener("keydown", handleKey);
        window.addEventListener("keyup", handleKey);
        window.addEventListener("blur", handleBlur);
        return () => {
            window.removeEventListener("keydown", handleKey);
            window.removeEventListener("keyup", handleKey);
            window.removeEventListener("blur", handleBlur);
        };
    }, []);

    useEffect(() => {
        return () => clearTimers();
    }, [clearTimers]);

    useEffect(() => {
        if (!win?.isOpen || win?.isMinimized) {
            clearTimers();
        }
    }, [win?.isOpen, win?.isMinimized, clearTimers]);

    const readCurrentBounds = (key) => {
        const el = getWindowElement(key);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
        };
    };

    const handleClose = (e) => {
        e.stopPropagation();
        if (isBusyRef.current) return;
        clearTimers();
        setMenuOpen(false);
        setSnapPreview(null);

        const el = getWindowElement(target);
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!el || prefersReducedMotion) {
            closeWindow(target);
            return;
        }

        isBusyRef.current = true;
        gsap.to(el, {
            scale: 0.92,
            opacity: 0,
            duration: 0.16,
            ease: "power2.in",
            onComplete: () => {
                isBusyRef.current = false;
                closeWindow(target);
            },
        });
    };

    const handleMinimize = async (e) => {
        e.stopPropagation();
        // Native macOS disables minimize while a window is in Full Screen
        if (isFullScreen || isMinimizing || isBusyRef.current) return;

        clearTimers();
        setMenuOpen(false);
        setSnapPreview(null);

        const el = getWindowElement(target);
        if (!el) return;

        isBusyRef.current = true;
        try {
            const rect = el.getBoundingClientRect();
            setPreMinimizeRect(target, {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
            });
            const snapshot = await captureWindowSnapshot(el, target);
            setWindowSnapshot(target, snapshot);
            startMinimize(target, snapshot.dataUrl);
        } finally {
            isBusyRef.current = false;
        }
    };

    const handleToggleFullScreen = () => {
        if (isMinimizing) return;
        if (isFullScreen) {
            setWindowLayout(target, "normal");
        } else {
            setWindowLayout(target, "fullscreen", readCurrentBounds(target));
        }
    };

    const handleGreenClick = (e) => {
        e.stopPropagation();
        if (isMinimizing) return;
        clearTimers();
        setMenuOpen(false);
        setSnapPreview(null);

        // Native macOS: Option/Alt + Click toggles Fill; standard Click toggles Full Screen
        if (e.altKey) {
            if (win?.snapZone === "fill") {
                setWindowLayout(target, "normal");
            } else {
                setWindowLayout(target, "fill", readCurrentBounds(target));
            }
            return;
        }

        handleToggleFullScreen();
    };

    const handleSelectLayout = (zone) => {
        if (isMinimizing) return;
        setWindowLayout(target, zone, readCurrentBounds(target));
    };

    const handleSelectArrange = (preset) => {
        if (isMinimizing) return;
        const allWindows = useWindowStore.getState().windows;
        const boundsMap = {};
        Object.entries(allWindows).forEach(([key, w]) => {
            if (w.isOpen && !w.isMinimized && w.minimizeState === "idle") {
                const bounds = readCurrentBounds(key);
                if (bounds) boundsMap[key] = bounds;
            }
        });
        arrangeWindows(target, preset, boundsMap);
    };

    const handleRestore = () => {
        setWindowLayout(target, "normal");
    };

    const scheduleOpenMenu = () => {
        if (isMinimizing) return;
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
        if (menuOpen) return;
        openTimerRef.current = setTimeout(() => {
            setMenuOpen(true);
        }, 240);
    };

    const scheduleCloseMenu = () => {
        if (openTimerRef.current) {
            clearTimeout(openTimerRef.current);
            openTimerRef.current = null;
        }
        closeTimerRef.current = setTimeout(() => {
            setMenuOpen(false);
            setSnapPreview(null);
        }, 180);
    };

    const keepMenuOpen = () => {
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    };

    const handleMenuClose = useCallback(() => {
        clearTimers();
        setMenuOpen(false);
    }, [clearTimers]);

    return (
        <div
            id="window-controls"
            className="window-controls-group"
            onPointerDown={(e) => e.stopPropagation()}
        >
            <button
                type="button"
                className="close"
                aria-label="Close window"
                title="Close"
                onClick={handleClose}
            >
                <svg viewBox="0 0 12 12" className="traffic-glyph" aria-hidden="true">
                    <path
                        d="M3.5 3.5L8.5 8.5M8.5 3.5L3.5 8.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    />
                </svg>
            </button>

            <button
                type="button"
                className={`minimize ${isFullScreen ? "is-disabled" : ""}`}
                aria-label="Minimize window"
                title={isFullScreen ? "Minimize unavailable in Full Screen" : "Minimize"}
                disabled={isFullScreen}
                onClick={handleMinimize}
            >
                {!isFullScreen && (
                    <svg viewBox="0 0 12 12" className="traffic-glyph" aria-hidden="true">
                        <path
                            d="M2.75 6H9.25"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </svg>
                )}
            </button>

            <button
                ref={greenBtnRef}
                type="button"
                className="maximize"
                aria-label={isFullScreen ? "Exit Full Screen" : "Full Screen and Tile Options"}
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                title={
                    isFullScreen
                        ? "Exit Full Screen"
                        : altPressed
                          ? "Fill Screen"
                          : "Full Screen (hover for Move & Resize)"
                }
                onClick={handleGreenClick}
                onMouseEnter={scheduleOpenMenu}
                onMouseLeave={scheduleCloseMenu}
            >
                {altPressed ? (
                    <svg viewBox="0 0 12 12" className="traffic-glyph" aria-hidden="true">
                        <path
                            d="M6 2.75V9.25M2.75 6H9.25"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </svg>
                ) : isFullScreen ? (
                    <svg viewBox="0 0 12 12" className="traffic-glyph" aria-hidden="true">
                        <path
                            d="M2.5 5.5H5.5V2.5M9.5 6.5H6.5V9.5"
                            stroke="currentColor"
                            strokeWidth="1.35"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                        />
                    </svg>
                ) : (
                    <svg viewBox="0 0 12 12" className="traffic-glyph" aria-hidden="true">
                        <path
                            d="M3.2 7.2V3.2H7.2M8.8 4.8V8.8H4.8"
                            stroke="currentColor"
                            strokeWidth="1.35"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                        />
                    </svg>
                )}
            </button>

            <WindowLayoutMenu
                anchorRef={greenBtnRef}
                isOpen={isMenuOpen}
                layoutMode={win?.layoutMode ?? "normal"}
                snapZone={win?.snapZone ?? null}
                onSelectLayout={handleSelectLayout}
                onSelectArrange={handleSelectArrange}
                onToggleFullScreen={handleToggleFullScreen}
                onRestore={handleRestore}
                onMouseEnter={keepMenuOpen}
                onMouseLeave={scheduleCloseMenu}
                onClose={handleMenuClose}
            />
        </div>
    );
};

export default WindowControls;
