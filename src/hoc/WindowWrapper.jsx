import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { WINDOW_META } from "#constants/index.js";
import useWindowStore from "#store/window.js";
import { getNavBottom, getWorkspaceBounds, getZoneRect } from "#utils/windowLayout.js";
import { runGenieAnimation } from "#utils/genieEffect.js";
import {
    clearWindowRuntimeData,
    getDockTileElement,
    getPreMinimizeRect,
    getWindowSnapshot,
    registerWindowElement,
    setPreMinimizeRect,
} from "#utils/windowRegistry.js";

const CLEAR_LAYOUT_PROPS =
    "left,top,right,bottom,width,height,maxWidth,maxHeight,borderRadius,x,y,xPercent,yPercent,scale,opacity,translate";

const RESIZE_HANDLES = [
    { dir: "n", className: "resize-handle resize-n", cursor: "ns-resize" },
    { dir: "s", className: "resize-handle resize-s", cursor: "ns-resize" },
    { dir: "e", className: "resize-handle resize-e", cursor: "ew-resize" },
    { dir: "w", className: "resize-handle resize-w", cursor: "ew-resize" },
    { dir: "nw", className: "resize-handle resize-nw", cursor: "nwse-resize" },
    { dir: "ne", className: "resize-handle resize-ne", cursor: "nesw-resize" },
    { dir: "sw", className: "resize-handle resize-sw", cursor: "nesw-resize" },
    { dir: "se", className: "resize-handle resize-se", cursor: "nwse-resize" },
];

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

const WindowWrapper = (Component, windowKey) => {
    const Wrapped = (props) => {
        const win = useWindowStore((state) => state.windows[windowKey]);
        const focusWindow = useWindowStore((state) => state.focusWindow);
        const finishMinimize = useWindowStore((state) => state.finishMinimize);
        const finishRestore = useWindowStore((state) => state.finishRestore);
        const setWindowLayout = useWindowStore((state) => state.setWindowLayout);
        const clearRestoreBounds = useWindowStore((state) => state.clearRestoreBounds);
        const clearSnapOnDrag = useWindowStore((state) => state.clearSnapOnDrag);
        const markManualResize = useWindowStore((state) => state.markManualResize);

        const {
            isOpen,
            isMinimized,
            minimizeState,
            layoutMode,
            snapZone,
            restoreBounds,
            zIndex,
        } = win;

        const ref = useRef(null);
        const draggableRef = useRef(null);
        const genieTimelineRef = useRef(null);
        const resizeSessionRef = useRef(null);
        const prevOpenRef = useRef(false);
        const prevLayoutRef = useRef({ layoutMode: "normal", snapZone: null });

        // Register DOM element for controls, multi-window arrange, and Genie capture
        useEffect(() => {
            const el = ref.current;
            registerWindowElement(windowKey, el);
            return () => registerWindowElement(windowKey, null);
        }, []);

        // Cleanup any active manual resize session on unmount
        useEffect(() => {
            return () => {
                const session = resizeSessionRef.current;
                if (session) {
                    if (session.rafId) cancelAnimationFrame(session.rafId);
                    document.body.style.cursor = "";
                    document.body.style.userSelect = "";
                    resizeSessionRef.current = null;
                }
            };
        }, []);

        // Open / Close GSAP lifecycle (with viewport-safe open clamping across any screen size)
        useLayoutEffect(() => {
            const el = ref.current;
            if (!el) return;

            const wasOpen = prevOpenRef.current;
            prevOpenRef.current = isOpen;

            if (!isOpen) {
                genieTimelineRef.current?.kill();
                genieTimelineRef.current = null;
                gsap.killTweensOf(el);
                el.style.display = "none";
                el.style.visibility = "";
                el.style.pointerEvents = "";
                gsap.set(el, { clearProps: CLEAR_LAYOUT_PROPS });
                prevLayoutRef.current = { layoutMode: "normal", snapZone: null };
                return;
            }

            if (!wasOpen && isOpen) {
                gsap.set(el, { clearProps: CLEAR_LAYOUT_PROPS });
                el.style.display = "flex";
                el.style.visibility = "visible";
                el.style.pointerEvents = "";

                // Ensure the newly opened window always fits comfortably within the active viewport
                const ws = getWorkspaceBounds();
                const rect = el.getBoundingClientRect();
                const clampedWidth = Math.min(rect.width, ws.width);
                const clampedHeight = Math.min(rect.height, ws.height);
                const maxLeft = Math.max(ws.left, ws.left + ws.width - clampedWidth);
                const maxTop = Math.max(ws.top, ws.top + ws.height - clampedHeight);
                const needsAdjust =
                    rect.left < ws.left ||
                    rect.top < ws.top ||
                    rect.right > ws.left + ws.width ||
                    rect.bottom > ws.top + ws.height;

                if (needsAdjust) {
                    gsap.set(el, {
                        left: Math.round(clamp(rect.left, ws.left, maxLeft)),
                        top: Math.round(clamp(rect.top, ws.top, maxTop)),
                        right: "auto",
                        bottom: "auto",
                        translate: "none",
                        ...(rect.width > ws.width ? { width: clampedWidth } : {}),
                        ...(rect.height > ws.height ? { height: clampedHeight } : {}),
                    });
                }

                const prefersReducedMotion = window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                ).matches;
                if (prefersReducedMotion) {
                    gsap.set(el, { scale: 1, opacity: 1, y: 0 });
                } else {
                    gsap.fromTo(
                        el,
                        { scale: 0.85, opacity: 0, y: 36 },
                        { scale: 1, opacity: 1, y: 0, duration: 0.36, ease: "power3.out" },
                    );
                }
            }
        }, [isOpen]);

        // Draggable setup (re-binds when window opens so dynamic windows like Text/Image find #window-header)
        useGSAP(() => {
            const el = ref.current;
            if (!el || !isOpen) return;

            const header = el.querySelector("#window-header");
            const [instance] = Draggable.create(el, {
                trigger: header || el,
                onPress: () => focusWindow(windowKey),
                onDragStart: () => {
                    const currentWin = useWindowStore.getState().windows[windowKey];
                    if (
                        currentWin &&
                        (currentWin.layoutMode === "tiled" || currentWin.layoutMode === "fill")
                    ) {
                        clearSnapOnDrag(windowKey);
                    }
                },
            });

            draggableRef.current = instance;
            if (useWindowStore.getState().windows[windowKey]?.layoutMode === "fullscreen") {
                instance.disable();
            }

            return () => {
                instance.kill();
                draggableRef.current = null;
            };
        }, [isOpen]);

        // Disable drag during Full Screen
        useEffect(() => {
            const instance = draggableRef.current;
            if (!instance) return;
            if (layoutMode === "fullscreen") {
                instance.disable();
            } else {
                instance.enable();
            }
        }, [layoutMode]);

        // Escape exits Full Screen (native macOS behavior)
        useEffect(() => {
            if (!isOpen || isMinimized || layoutMode !== "fullscreen") return;

            const handleKeyDown = (e) => {
                if (e.key === "Escape") {
                    setWindowLayout(windowKey, "normal");
                }
            };
            window.addEventListener("keydown", handleKeyDown);
            return () => window.removeEventListener("keydown", handleKeyDown);
        }, [isOpen, isMinimized, layoutMode, setWindowLayout]);

        // GSAP Tiling / Fill / Full Screen / Restore layout transitions
        useEffect(() => {
            const el = ref.current;
            if (!el || !isOpen) return;

            const prev = prevLayoutRef.current;
            const changed = prev.layoutMode !== layoutMode || prev.snapZone !== snapZone;
            prevLayoutRef.current = { layoutMode, snapZone };
            if (!changed) return;

            // Manual resize updates bounds directly at 60fps — never tween over it
            if (layoutMode === "custom") return;

            const prefersReducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)",
            ).matches;
            const duration = prefersReducedMotion ? 0.01 : 0.36;

            if (snapZone) {
                const target = getZoneRect(snapZone);
                const current = el.getBoundingClientRect();

                gsap.set(el, {
                    left: current.left,
                    top: current.top,
                    right: "auto",
                    bottom: "auto",
                    width: current.width,
                    height: current.height,
                    x: 0,
                    y: 0,
                    xPercent: 0,
                    yPercent: 0,
                    translate: "none",
                    maxWidth: "none",
                    maxHeight: "none",
                });

                gsap.to(el, {
                    left: target.left,
                    top: target.top,
                    width: target.width,
                    height: target.height,
                    borderRadius: layoutMode === "fullscreen" ? 0 : 12,
                    duration,
                    ease: "power3.inOut",
                    overwrite: "auto",
                    onComplete: () => {
                        draggableRef.current?.update();
                    },
                });
                return;
            }

            // Transitioning back to "normal"
            if (layoutMode === "normal" && restoreBounds) {
                const current = el.getBoundingClientRect();
                gsap.set(el, {
                    left: current.left,
                    top: current.top,
                    right: "auto",
                    bottom: "auto",
                    width: current.width,
                    height: current.height,
                    x: 0,
                    y: 0,
                    xPercent: 0,
                    yPercent: 0,
                    translate: "none",
                });

                gsap.to(el, {
                    left: restoreBounds.left,
                    top: restoreBounds.top,
                    width: restoreBounds.width,
                    height: restoreBounds.height,
                    borderRadius: 12,
                    duration: prefersReducedMotion ? 0.01 : 0.34,
                    ease: "power3.inOut",
                    overwrite: "auto",
                    onComplete: () => {
                        gsap.set(el, {
                            clearProps: "width,height,maxWidth,maxHeight,borderRadius",
                        });
                        clearRestoreBounds(windowKey);
                        draggableRef.current?.update();
                    },
                });
            }
        }, [isOpen, layoutMode, snapZone, restoreBounds, clearRestoreBounds]);

        // Keep snapped/filled/fullscreen and manually resized windows within bounds on viewport resize
        useEffect(() => {
            if (!isOpen || isMinimized) return;

            const handleResize = () => {
                const el = ref.current;
                if (!el) return;

                if (snapZone) {
                    const target = getZoneRect(snapZone);
                    gsap.set(el, {
                        left: target.left,
                        top: target.top,
                        width: target.width,
                        height: target.height,
                        x: 0,
                        y: 0,
                        translate: "none",
                    });
                    draggableRef.current?.update();
                    return;
                }

                // Gently keep custom / normal windows reachable if the viewport shrinks
                const ws = getWorkspaceBounds();
                const rect = el.getBoundingClientRect();
                const meta = WINDOW_META[windowKey] ?? { minWidth: 320, minHeight: 240 };
                const maxW = Math.max(meta.minWidth, ws.width);
                const maxH = Math.max(meta.minHeight, ws.height);

                if (
                    rect.width > maxW ||
                    rect.height > maxH ||
                    rect.left > window.innerWidth - 100 ||
                    rect.top > window.innerHeight - 100
                ) {
                    const nextW = Math.min(rect.width, maxW);
                    const nextH = Math.min(rect.height, maxH);
                    const nextL = clamp(rect.left, ws.left, Math.max(ws.left, window.innerWidth - nextW - ws.gap));
                    const nextT = clamp(rect.top, ws.top, Math.max(ws.top, window.innerHeight - nextH - ws.gap));
                    gsap.set(el, {
                        left: Math.round(nextL),
                        top: Math.round(nextT),
                        right: "auto",
                        bottom: "auto",
                        width: Math.round(nextW),
                        height: Math.round(nextH),
                        x: 0,
                        y: 0,
                        translate: "none",
                    });
                    draggableRef.current?.update();
                }
            };

            window.addEventListener("resize", handleResize);
            return () => window.removeEventListener("resize", handleResize);
        }, [isOpen, isMinimized, snapZone]);

        // 8-direction native macOS manual edge & corner resizing
        const handleResizePointerDown = useCallback(
            (dir, cursor) => (e) => {
                if (e.pointerType === "mouse" && e.button !== 0) return;
                const el = ref.current;
                if (!el || layoutMode === "fullscreen" || minimizeState !== "idle") return;

                e.stopPropagation();
                e.preventDefault();

                focusWindow(windowKey);

                const handleEl = e.currentTarget;
                handleEl.setPointerCapture?.(e.pointerId);

                const startRect = el.getBoundingClientRect();
                const initialBounds = {
                    left: startRect.left,
                    top: startRect.top,
                    width: startRect.width,
                    height: startRect.height,
                };

                // Lock exact current visual rect so resizing never jumps from CSS positioning
                gsap.killTweensOf(el);
                gsap.set(el, {
                    left: startRect.left,
                    top: startRect.top,
                    right: "auto",
                    bottom: "auto",
                    width: startRect.width,
                    height: startRect.height,
                    x: 0,
                    y: 0,
                    xPercent: 0,
                    yPercent: 0,
                    translate: "none",
                    maxWidth: "none",
                    maxHeight: "none",
                });

                markManualResize(windowKey, initialBounds);
                draggableRef.current?.disable();

                document.body.style.cursor = cursor;
                document.body.style.userSelect = "none";

                const meta = WINDOW_META[windowKey] ?? { minWidth: 320, minHeight: 240 };
                const navBottom = getNavBottom();
                const startX = e.clientX;
                const startY = e.clientY;
                const centerX = startRect.left + startRect.width / 2;
                const centerY = startRect.top + startRect.height / 2;

                const session = {
                    pointerId: e.pointerId,
                    rafId: null,
                    pending: null,
                };
                resizeSessionRef.current = session;

                const flushResize = () => {
                    session.rafId = null;
                    const next = session.pending;
                    if (!next || !ref.current) return;
                    gsap.set(ref.current, {
                        left: Math.round(next.left),
                        top: Math.round(next.top),
                        width: Math.round(next.width),
                        height: Math.round(next.height),
                    });
                };

                const onPointerMove = (moveEvent) => {
                    if (moveEvent.pointerId !== session.pointerId) return;

                    const vw = window.innerWidth;
                    const vh = window.innerHeight;
                    const minW = Math.min(meta.minWidth, vw - 16);
                    const minH = Math.min(meta.minHeight, vh - navBottom - 16);

                    const dx = moveEvent.clientX - startX;
                    const dy = moveEvent.clientY - startY;

                    let nextLeft = startRect.left;
                    let nextTop = startRect.top;
                    let nextWidth = startRect.width;
                    let nextHeight = startRect.height;

                    const isEast = dir.includes("e");
                    const isWest = dir.includes("w");
                    const isSouth = dir.includes("s");
                    const isNorth = dir.includes("n");

                    // Option/Alt + Drag resizes symmetrically around center (native macOS behavior)
                    if (moveEvent.altKey) {
                        if (isEast || isWest) {
                            const deltaW = (isEast ? dx : -dx) * 2;
                            nextWidth = clamp(startRect.width + deltaW, minW, vw - 8);
                            nextLeft = clamp(centerX - nextWidth / 2, 0, Math.max(0, vw - nextWidth));
                        }
                        if (isSouth || isNorth) {
                            const deltaH = (isSouth ? dy : -dy) * 2;
                            nextHeight = clamp(startRect.height + deltaH, minH, vh - navBottom - 4);
                            nextTop = clamp(
                                centerY - nextHeight / 2,
                                navBottom,
                                Math.max(navBottom, vh - nextHeight),
                            );
                        }
                    } else {
                        if (isEast) {
                            const maxW = Math.max(minW, vw - startRect.left);
                            nextWidth = clamp(startRect.width + dx, minW, maxW);
                        } else if (isWest) {
                            const maxW = Math.max(minW, startRect.right);
                            nextWidth = clamp(startRect.width - dx, minW, maxW);
                            nextLeft = startRect.right - nextWidth;
                        }

                        if (isSouth) {
                            const maxH = Math.max(minH, vh - startRect.top);
                            nextHeight = clamp(startRect.height + dy, minH, maxH);
                        } else if (isNorth) {
                            const maxH = Math.max(minH, startRect.bottom - navBottom);
                            nextHeight = clamp(startRect.height - dy, minH, maxH);
                            nextTop = startRect.bottom - nextHeight;
                        }
                    }

                    session.pending = {
                        left: nextLeft,
                        top: nextTop,
                        width: nextWidth,
                        height: nextHeight,
                    };

                    if (!session.rafId) {
                        session.rafId = requestAnimationFrame(flushResize);
                    }
                };

                const endResize = (endEvent) => {
                    if (endEvent.pointerId !== session.pointerId) return;
                    if (session.rafId) {
                        cancelAnimationFrame(session.rafId);
                        flushResize();
                    }

                    handleEl.removeEventListener("pointermove", onPointerMove);
                    handleEl.removeEventListener("pointerup", endResize);
                    handleEl.removeEventListener("pointercancel", endResize);
                    if (handleEl.hasPointerCapture?.(session.pointerId)) {
                        handleEl.releasePointerCapture(session.pointerId);
                    }

                    document.body.style.cursor = "";
                    document.body.style.userSelect = "";
                    resizeSessionRef.current = null;

                    if (useWindowStore.getState().windows[windowKey]?.layoutMode !== "fullscreen") {
                        draggableRef.current?.enable();
                        draggableRef.current?.update();
                    }
                };

                handleEl.addEventListener("pointermove", onPointerMove);
                handleEl.addEventListener("pointerup", endResize);
                handleEl.addEventListener("pointercancel", endResize);
            },
            [focusWindow, layoutMode, markManualResize, minimizeState],
        );

        // GSAP Genie Minimize & Restore orchestration
        useEffect(() => {
            const el = ref.current;
            if (!el || !isOpen) return;

            const getTargetDockRect = () => {
                const tileEl = getDockTileElement(windowKey);
                const frameEl = tileEl?.querySelector(".dock-thumb-frame") ?? tileEl;
                if (frameEl) {
                    const r = frameEl.getBoundingClientRect();
                    if (r.width > 0 && r.height > 0) {
                        return { left: r.left, top: r.top, width: r.width, height: r.height };
                    }
                }
                const dockEl = document.getElementById("dock");
                const dockRect = dockEl?.getBoundingClientRect();
                return {
                    left: dockRect ? dockRect.right - 96 : window.innerWidth / 2 + 120,
                    top: dockRect ? dockRect.top + 10 : window.innerHeight - 68,
                    width: 56,
                    height: 44,
                };
            };

            if (minimizeState === "minimizing") {
                let rafId = requestAnimationFrame(() => {
                    rafId = requestAnimationFrame(() => {
                        const snapshot = getWindowSnapshot(windowKey);
                        const preRect = getPreMinimizeRect(windowKey) ?? el.getBoundingClientRect();
                        const dockRect = getTargetDockRect();

                        if (!snapshot?.canvas) {
                            el.style.display = "none";
                            finishMinimize(windowKey);
                            return;
                        }

                        el.style.visibility = "hidden";
                        el.style.pointerEvents = "none";

                        genieTimelineRef.current?.kill();
                        genieTimelineRef.current = runGenieAnimation({
                            snapshotCanvas: snapshot.canvas,
                            windowRect: preRect,
                            dockRect,
                            direction: "minimize",
                            zIndex: Math.max(zIndex + 100, 99920),
                            onComplete: () => {
                                genieTimelineRef.current = null;
                                el.style.display = "none";
                                el.style.visibility = "";
                                el.style.pointerEvents = "";
                                finishMinimize(windowKey);
                            },
                        });
                    });
                });

                return () => cancelAnimationFrame(rafId);
            }

            if (minimizeState === "restoring") {
                const snapshot = getWindowSnapshot(windowKey);
                const dockRect = getTargetDockRect();

                el.style.display = "flex";
                el.style.visibility = "hidden";
                el.style.pointerEvents = "none";

                let targetRect = getPreMinimizeRect(windowKey);
                if (snapZone) {
                    const fresh = getZoneRect(snapZone);
                    gsap.set(el, {
                        left: fresh.left,
                        top: fresh.top,
                        right: "auto",
                        bottom: "auto",
                        width: fresh.width,
                        height: fresh.height,
                        x: 0,
                        y: 0,
                        translate: "none",
                        maxWidth: "none",
                        maxHeight: "none",
                    });
                    targetRect = fresh;
                    setPreMinimizeRect(windowKey, fresh);
                } else {
                    const measured = el.getBoundingClientRect();
                    if (measured.width > 0 && measured.height > 0) {
                        targetRect = {
                            left: measured.left,
                            top: measured.top,
                            width: measured.width,
                            height: measured.height,
                        };
                    }
                }

                if (!snapshot?.canvas || !targetRect) {
                    el.style.visibility = "visible";
                    el.style.pointerEvents = "";
                    clearWindowRuntimeData(windowKey);
                    finishRestore(windowKey);
                    return;
                }

                genieTimelineRef.current?.kill();
                genieTimelineRef.current = runGenieAnimation({
                    snapshotCanvas: snapshot.canvas,
                    windowRect: targetRect,
                    dockRect,
                    direction: "restore",
                    zIndex: Math.max(zIndex + 100, 99920),
                    onComplete: () => {
                        genieTimelineRef.current = null;
                        el.style.visibility = "visible";
                        el.style.pointerEvents = "";
                        gsap.set(el, { opacity: 1, scale: 1 });
                        clearWindowRuntimeData(windowKey);
                        finishRestore(windowKey);
                    },
                });
            }
        }, [isOpen, minimizeState, snapZone, zIndex, finishMinimize, finishRestore]);

        const showResizeHandles =
            isOpen && !isMinimized && minimizeState === "idle" && layoutMode !== "fullscreen";

        return (
            <section
                id={windowKey}
                ref={ref}
                style={{ zIndex }}
                data-layout-mode={layoutMode}
                data-snap-zone={snapZone ?? undefined}
                className="mac-window absolute flex-col"
                onMouseDown={() => focusWindow(windowKey)}
            >
                <Component {...props} />

                {showResizeHandles &&
                    RESIZE_HANDLES.map(({ dir, className, cursor }) => (
                        <div
                            key={dir}
                            className={className}
                            aria-hidden="true"
                            data-genie-ignore="true"
                            onPointerDown={handleResizePointerDown(dir, cursor)}
                        />
                    ))}
            </section>
        );
    };

    Wrapped.displayName = `WindowWrapper(${Component.displayName || Component.name || "Component"})`;

    return Wrapped;
};

export default WindowWrapper;
