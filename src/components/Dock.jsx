import gsap from "gsap";
import { useEffect, useMemo, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Tooltip } from "react-tooltip";
import { Award } from "lucide-react";
import useWindowStore from "#store/window.js";
import { dockApps, WINDOW_META } from "#constants/index.js";
import { registerDockTileElement } from "#utils/windowRegistry.js";

const Dock = () => {
    const { openWindow, closeWindow, requestRestore, windows } = useWindowStore();
    const sectionRef = useRef(null);
    const dockRef = useRef(null);

    const primaryApps = useMemo(() => dockApps.filter((app) => app.id !== "trash"), []);
    const trashApp = useMemo(() => dockApps.find((app) => app.id === "trash"), []);

    const minimizedWindows = useMemo(
        () =>
            Object.entries(windows)
                .filter(
                    ([, win]) =>
                        win.isOpen &&
                        (win.minimizeState === "minimizing" ||
                            win.minimizeState === "minimized" ||
                            win.minimizeState === "restoring"),
                )
                .sort(([, a], [, b]) => (a.minimizedAt ?? 0) - (b.minimizedAt ?? 0)),
        [windows],
    );

    const hasFullScreenWindow = useMemo(
        () =>
            Object.values(windows).some(
                (win) => win.isOpen && !win.isMinimized && win.layoutMode === "fullscreen",
            ),
        [windows],
    );

    // Smoothly slide Dock away during macOS Full Screen and restore on exit
    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        gsap.to(el, {
            y: hasFullScreenWindow ? 120 : 0,
            opacity: hasFullScreenWindow ? 0 : 1,
            duration: 0.32,
            ease: hasFullScreenWindow ? "power2.in" : "power3.out",
            overwrite: true,
        });
    }, [hasFullScreenWindow]);

    useGSAP(() => {
        const dock = dockRef.current;
        if (!dock) return;

        const animateIcons = (mouseX) => {
            const { left } = dock.getBoundingClientRect();
            const icons = dock.querySelectorAll(".dock-icon");

            icons.forEach((icon) => {
                const { left: iconLeft, width } = icon.getBoundingClientRect();
                const center = iconLeft - left + width / 2;
                const distance = Math.abs(mouseX - center);
                const intensity = Math.exp(-(distance ** 2) / 2000);
                gsap.to(icon, {
                    scale: 1 + 0.25 * intensity,
                    y: -15 * intensity,
                    duration: 0.2,
                    ease: "power1.out",
                });
            });
        };

        const handleMouseMove = (e) => {
            const { left } = dock.getBoundingClientRect();
            animateIcons(e.clientX - left);
        };

        const resetIcons = () => {
            const icons = dock.querySelectorAll(".dock-icon");
            icons.forEach((icon) =>
                gsap.to(icon, { scale: 1, y: 0, duration: 0.3, ease: "power1.out" }),
            );
        };

        dock.addEventListener("mousemove", handleMouseMove);
        dock.addEventListener("mouseleave", resetIcons);

        return () => {
            dock.removeEventListener("mousemove", handleMouseMove);
            dock.removeEventListener("mouseleave", resetIcons);
        };
    }, []);

    const toggleApp = (app) => {
        if (!app.canOpen) return;
        const win = windows[app.id];

        if (!win) {
            console.error(`Window not found for app: ${app.id}`);
            return;
        }

        if (win.isOpen && (win.isMinimized || win.minimizeState === "minimized")) {
            requestRestore(app.id);
            return;
        }

        if (win.isOpen && win.minimizeState === "idle") {
            closeWindow(app.id);
        } else if (!win.isOpen) {
            openWindow(app.id);
        }
    };

    const getWindowLabel = (key, win) => {
        if (win.data?.name) return win.data.name;
        return WINDOW_META[key]?.title ?? key;
    };

    return (
        <section
            id="dock"
            ref={sectionRef}
            className={hasFullScreenWindow ? "pointer-events-none" : ""}
        >
            <div ref={dockRef} className="dock-container">
                {primaryApps.map(({ id, name, icon, canOpen }) => {
                    const isOpen = Boolean(windows[id]?.isOpen);
                    return (
                        <div key={id} className="relative flex justify-center">
                            <button
                                type="button"
                                className="dock-icon"
                                aria-label={name}
                                aria-pressed={isOpen}
                                data-tooltip-id="dock-tooltip"
                                data-tooltip-content={name}
                                data-tooltip-delay-show={150}
                                disabled={!canOpen}
                                onClick={() => toggleApp({ id, canOpen })}
                            >
                                <img
                                    src={`/images/${icon}`}
                                    alt={name}
                                    loading="lazy"
                                    className={canOpen ? "" : "opacity-60"}
                                />
                            </button>
                            {isOpen && <span className="dock-dot" aria-hidden="true" />}
                        </div>
                    );
                })}

                <div className="dock-divider" aria-hidden="true" />

                {minimizedWindows.map(([key, win]) => {
                    const meta = WINDOW_META[key] ?? { title: key, icon: null };
                    const label = getWindowLabel(key, win);
                    const isVisible = win.minimizeState === "minimized";

                    return (
                        <div key={`min-${key}`} className="relative flex items-end justify-center">
                            <button
                                ref={(node) => registerDockTileElement(key, node)}
                                type="button"
                                className="dock-icon dock-minimized-tile"
                                aria-label={`Restore ${label}`}
                                data-tooltip-id="dock-tooltip"
                                data-tooltip-content={label}
                                data-tooltip-delay-show={150}
                                style={{
                                    opacity: isVisible ? 1 : 0,
                                    pointerEvents: isVisible ? "auto" : "none",
                                }}
                                onClick={() => requestRestore(key)}
                            >
                                <span className="dock-thumb-frame">
                                    {win.thumbnailUrl ? (
                                        <img
                                            src={win.thumbnailUrl}
                                            alt={`${label} preview`}
                                            className="dock-thumb-img"
                                        />
                                    ) : (
                                        <span className="dock-thumb-fallback">{label}</span>
                                    )}
                                </span>

                                <span className="dock-thumb-badge" aria-hidden="true">
                                    {meta.icon ? (
                                        <img src={meta.icon} alt="" />
                                    ) : (
                                        <span className="dock-thumb-badge-award">
                                            <Award className="size-3 text-white" />
                                        </span>
                                    )}
                                </span>
                            </button>
                        </div>
                    );
                })}

                {trashApp && (
                    <div key={trashApp.id} className="relative flex justify-center">
                        <button
                            type="button"
                            className="dock-icon"
                            aria-label={trashApp.name}
                            data-tooltip-id="dock-tooltip"
                            data-tooltip-content={trashApp.name}
                            data-tooltip-delay-show={150}
                            disabled={!trashApp.canOpen}
                            onClick={() => toggleApp(trashApp)}
                        >
                            <img
                                src={`/images/${trashApp.icon}`}
                                alt={trashApp.name}
                                loading="lazy"
                                className={trashApp.canOpen ? "" : "opacity-60"}
                            />
                        </button>
                    </div>
                )}

                <Tooltip id="dock-tooltip" place="top" className="tooltip" />
            </div>
        </section>
    );
};

export default Dock;
