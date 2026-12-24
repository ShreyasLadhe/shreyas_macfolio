import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import useWindowStore from "#store/window.js";

const SnapPreviewOverlay = () => {
    const snapPreview = useWindowStore((state) => state.snapPreview);
    const containerRef = useRef(null);

    useEffect(() => {
        const el = containerRef.current;
        if (!el || !snapPreview?.length) return;

        const boxes = el.querySelectorAll(".snap-preview-box");
        if (!boxes.length) return;

        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReducedMotion) {
            gsap.set(boxes, { opacity: 1, scale: 1 });
            return;
        }

        gsap.fromTo(
            boxes,
            { opacity: 0, scale: 0.975 },
            {
                opacity: 1,
                scale: 1,
                duration: 0.16,
                ease: "power2.out",
                stagger: 0.02,
                overwrite: true,
            },
        );
    }, [snapPreview]);

    if (!snapPreview?.length) return null;

    return createPortal(
        <div
            ref={containerRef}
            className="fixed inset-0 pointer-events-none z-[99900]"
            aria-hidden="true"
            data-genie-ignore="true"
        >
            {snapPreview.map(({ zone, rect, primary }) => (
                <div
                    key={zone}
                    className={`snap-preview-box fixed rounded-xl ${
                        primary
                            ? "bg-[#0a84ff]/16 border-2 border-[#0a84ff]/80 ring-1 ring-inset ring-white/55 shadow-[0_14px_42px_rgba(10,132,255,0.24)] backdrop-blur-[4px]"
                            : "bg-[#0a84ff]/8 border border-[#0a84ff]/45 ring-1 ring-inset ring-white/35 shadow-[0_8px_28px_rgba(10,132,255,0.12)] backdrop-blur-[3px]"
                    }`}
                    style={{
                        left: rect.left,
                        top: rect.top,
                        width: rect.width,
                        height: rect.height,
                        borderRadius: zone === "fullscreen" ? 0 : 12,
                    }}
                />
            ))}
        </div>,
        document.body,
    );
};

export default SnapPreviewOverlay;
