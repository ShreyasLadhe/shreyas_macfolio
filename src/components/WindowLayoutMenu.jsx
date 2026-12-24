import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ChevronRight, Maximize2, Minimize2 } from "lucide-react";
import { getPreviewRects } from "#utils/windowLayout.js";
import useWindowStore from "#store/window.js";

const MoveResizeIcon = ({ type }) => {
    switch (type) {
        case "left":
            return (
                <svg viewBox="0 0 26 20" className="w-6 h-[18px]" fill="none" aria-hidden="true">
                    <rect x="1.25" y="1.25" width="23.5" height="17.5" rx="3.25" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="3.5" y="3.5" width="8.5" height="13" rx="1.4" fill="currentColor" />
                </svg>
            );
        case "right":
            return (
                <svg viewBox="0 0 26 20" className="w-6 h-[18px]" fill="none" aria-hidden="true">
                    <rect x="1.25" y="1.25" width="23.5" height="17.5" rx="3.25" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="14" y="3.5" width="8.5" height="13" rx="1.4" fill="currentColor" />
                </svg>
            );
        case "top":
            return (
                <svg viewBox="0 0 26 20" className="w-6 h-[18px]" fill="none" aria-hidden="true">
                    <rect x="1.25" y="1.25" width="23.5" height="17.5" rx="3.25" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="3.5" y="3.5" width="19" height="5.5" rx="1.2" fill="currentColor" />
                </svg>
            );
        case "bottom":
            return (
                <svg viewBox="0 0 26 20" className="w-6 h-[18px]" fill="none" aria-hidden="true">
                    <rect x="1.25" y="1.25" width="23.5" height="17.5" rx="3.25" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="3.5" y="11" width="19" height="5.5" rx="1.2" fill="currentColor" />
                </svg>
            );
        default:
            return null;
    }
};

const ArrangeIcon = ({ type }) => {
    switch (type) {
        case "fill":
            return (
                <svg viewBox="0 0 26 20" className="w-6 h-[18px]" fill="none" aria-hidden="true">
                    <rect x="1.25" y="1.25" width="23.5" height="17.5" rx="3.25" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="3.5" y="3.5" width="19" height="13" rx="1.4" fill="currentColor" />
                </svg>
            );
        case "left-right":
            return (
                <svg viewBox="0 0 26 20" className="w-6 h-[18px]" fill="none" aria-hidden="true">
                    <rect x="1.25" y="1.25" width="23.5" height="17.5" rx="3.25" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="3.5" y="3.5" width="8.75" height="13" rx="1.3" fill="currentColor" />
                    <rect x="13.75" y="3.5" width="8.75" height="13" rx="1.3" fill="currentColor" fillOpacity="0.45" />
                </svg>
            );
        case "left-quarters":
            return (
                <svg viewBox="0 0 26 20" className="w-6 h-[18px]" fill="none" aria-hidden="true">
                    <rect x="1.25" y="1.25" width="23.5" height="17.5" rx="3.25" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="3.5" y="3.5" width="8.75" height="13" rx="1.3" fill="currentColor" />
                    <rect x="13.75" y="3.5" width="8.75" height="5.75" rx="1.1" fill="currentColor" fillOpacity="0.45" />
                    <rect x="13.75" y="10.75" width="8.75" height="5.75" rx="1.1" fill="currentColor" fillOpacity="0.45" />
                </svg>
            );
        case "quarters":
            return (
                <svg viewBox="0 0 26 20" className="w-6 h-[18px]" fill="none" aria-hidden="true">
                    <rect x="1.25" y="1.25" width="23.5" height="17.5" rx="3.25" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="3.5" y="3.5" width="8.75" height="5.75" rx="1.1" fill="currentColor" />
                    <rect x="13.75" y="3.5" width="8.75" height="5.75" rx="1.1" fill="currentColor" fillOpacity="0.55" />
                    <rect x="3.5" y="10.75" width="8.75" height="5.75" rx="1.1" fill="currentColor" fillOpacity="0.55" />
                    <rect x="13.75" y="10.75" width="8.75" height="5.75" rx="1.1" fill="currentColor" fillOpacity="0.55" />
                </svg>
            );
        default:
            return null;
    }
};

const MOVE_RESIZE_OPTIONS = [
    { id: "left", label: "Move to Left Half" },
    { id: "right", label: "Move to Right Half" },
    { id: "top", label: "Move to Top Half" },
    { id: "bottom", label: "Move to Bottom Half" },
];

const FILL_ARRANGE_OPTIONS = [
    { id: "fill", label: "Fill Screen", mode: "single" },
    { id: "left-right", label: "Arrange Left & Right", mode: "arrange" },
    { id: "left-quarters", label: "Arrange Left & Quarters", mode: "arrange" },
    { id: "quarters", label: "Arrange in Quarters", mode: "arrange" },
];

const MENU_WIDTH = 252;

const WindowLayoutMenu = ({
    anchorRef,
    isOpen,
    layoutMode,
    snapZone,
    onSelectLayout,
    onSelectArrange,
    onToggleFullScreen,
    onRestore,
    onMouseEnter,
    onMouseLeave,
    onClose,
}) => {
    const setSnapPreview = useWindowStore((state) => state.setSnapPreview);
    const menuRef = useRef(null);
    const onCloseRef = useRef(onClose);
    const [coords, setCoords] = useState({ left: 0, top: 0, caretLeft: 24 });

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useLayoutEffect(() => {
        if (!isOpen || !anchorRef.current) return;
        const rect = anchorRef.current.getBoundingClientRect();
        const anchorCenterX = rect.left + rect.width / 2;

        const preferredLeft = anchorCenterX - 28;
        const maxLeft = Math.max(8, window.innerWidth - MENU_WIDTH - 8);
        const clampedLeft = Math.min(Math.max(8, preferredLeft), maxLeft);
        const caretLeft = Math.min(
            MENU_WIDTH - 24,
            Math.max(16, anchorCenterX - clampedLeft),
        );

        setCoords({
            left: clampedLeft,
            top: rect.bottom + 11,
            caretLeft,
        });
    }, [isOpen, anchorRef]);

    useEffect(() => {
        if (!isOpen || !menuRef.current) return;
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReducedMotion) return;

        gsap.fromTo(
            menuRef.current,
            { opacity: 0, scale: 0.96, y: -4 },
            { opacity: 1, scale: 1, y: 0, duration: 0.12, ease: "power2.out", overwrite: true },
        );
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setSnapPreview(null);
                onCloseRef.current();
            }
        };

        const handlePointerDown = (e) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target) &&
                anchorRef.current &&
                !anchorRef.current.contains(e.target)
            ) {
                setSnapPreview(null);
                onCloseRef.current();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("pointerdown", handlePointerDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("pointerdown", handlePointerDown);
            setSnapPreview(null);
        };
    }, [isOpen, anchorRef, setSnapPreview]);

    if (!isOpen) return null;

    const previewZone = (actionId) => {
        setSnapPreview(getPreviewRects(actionId));
    };

    const clearPreview = () => {
        setSnapPreview(null);
    };

    const isFullScreen = layoutMode === "fullscreen";
    const isModified = layoutMode !== "normal";

    return createPortal(
        <div
            ref={menuRef}
            className="window-layout-menu"
            style={{
                left: coords.left,
                top: coords.top,
                width: MENU_WIDTH,
                transformOrigin: `${coords.caretLeft}px -6px`,
            }}
            role="menu"
            aria-label="Window tiling and full screen options"
            data-genie-ignore="true"
            onMouseEnter={onMouseEnter}
            onMouseLeave={() => {
                clearPreview();
                onMouseLeave();
            }}
            onPointerDown={(e) => e.stopPropagation()}
        >
            {/* Top pointer caret aligned under green traffic light */}
            <span
                className="layout-menu-caret"
                style={{ left: coords.caretLeft }}
                aria-hidden="true"
            />

            <div className="layout-menu-section">
                <p className="layout-menu-heading">Move &amp; Resize</p>
                <div className="layout-menu-grid">
                    {MOVE_RESIZE_OPTIONS.map(({ id, label }) => {
                        const active = snapZone === id;
                        return (
                            <button
                                key={id}
                                type="button"
                                role="menuitem"
                                title={label}
                                aria-label={label}
                                data-active={active}
                                className="layout-icon-btn"
                                onMouseEnter={() => previewZone(id)}
                                onPointerEnter={() => previewZone(id)}
                                onFocus={() => previewZone(id)}
                                onMouseLeave={clearPreview}
                                onClick={() => {
                                    clearPreview();
                                    onSelectLayout(id);
                                    onClose();
                                }}
                            >
                                <MoveResizeIcon type={id} />
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="layout-menu-divider" />

            <div className="layout-menu-section">
                <p className="layout-menu-heading">Fill &amp; Arrange</p>
                <div className="layout-menu-grid">
                    {FILL_ARRANGE_OPTIONS.map(({ id, label, mode }) => {
                        const active = snapZone === id;
                        return (
                            <button
                                key={id}
                                type="button"
                                role="menuitem"
                                title={label}
                                aria-label={label}
                                data-active={active}
                                className="layout-icon-btn"
                                onMouseEnter={() => previewZone(id)}
                                onPointerEnter={() => previewZone(id)}
                                onFocus={() => previewZone(id)}
                                onMouseLeave={clearPreview}
                                onClick={() => {
                                    clearPreview();
                                    if (mode === "arrange") {
                                        onSelectArrange(id);
                                    } else {
                                        onSelectLayout(id);
                                    }
                                    onClose();
                                }}
                            >
                                <ArrangeIcon type={id} />
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="layout-menu-divider" />

            <div className="layout-menu-list">
                <button
                    type="button"
                    role="menuitem"
                    className="layout-row-btn"
                    onMouseEnter={() => previewZone(isFullScreen ? null : "fullscreen")}
                    onPointerEnter={() => previewZone(isFullScreen ? null : "fullscreen")}
                    onFocus={() => previewZone(isFullScreen ? null : "fullscreen")}
                    onMouseLeave={clearPreview}
                    onClick={() => {
                        clearPreview();
                        onToggleFullScreen();
                        onClose();
                    }}
                >
                    <span className="flex items-center gap-2.5">
                        {isFullScreen ? (
                            <Minimize2 className="size-3.5 text-white/80" />
                        ) : (
                            <Maximize2 className="size-3.5 text-white/80" />
                        )}
                        <span>{isFullScreen ? "Exit Full Screen" : "Full Screen"}</span>
                    </span>
                    <ChevronRight className="size-3.5 text-white/50" />
                </button>

                {isModified && (
                    <button
                        type="button"
                        role="menuitem"
                        className="layout-row-btn"
                        onMouseEnter={clearPreview}
                        onClick={() => {
                            clearPreview();
                            onRestore();
                            onClose();
                        }}
                    >
                        <span className="flex items-center gap-2.5">
                            <Minimize2 className="size-3.5 text-white/75" />
                            <span>Restore Default Size</span>
                        </span>
                    </button>
                )}
            </div>
        </div>,
        document.body,
    );
};

export default WindowLayoutMenu;
