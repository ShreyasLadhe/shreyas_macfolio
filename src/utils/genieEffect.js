import gsap from "gsap";
import { domToCanvas } from "modern-screenshot";
import { WINDOW_META } from "#constants/index.js";

const TRANSPARENT_PIXEL =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

const createFallbackCanvas = (windowKey, width, height) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(120, Math.round(width));
    const h = Math.max(90, Math.round(height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;

    ctx.scale(dpr, dpr);

    // Rounded window card
    const radius = 12;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, radius);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.clip();

    // Header bar
    ctx.fillStyle = "#f9fafb";
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = "#e5e7eb";
    ctx.fillRect(0, 39, w, 1);

    // Traffic lights
    const dots = ["#ff6157", "#ffc030", "#2acb42"];
    dots.forEach((color, idx) => {
        ctx.beginPath();
        ctx.arc(20 + idx * 20, 20, 6, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
    });

    // Title
    const title = WINDOW_META[windowKey]?.title || windowKey;
    ctx.fillStyle = "#4b5563";
    ctx.font = "600 14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, w / 2, 20);

    // Subtle body placeholder lines
    ctx.fillStyle = "#f3f4f6";
    ctx.beginPath();
    ctx.roundRect(24, 60, w - 48, Math.max(24, h - 84), 8);
    ctx.fill();

    return canvas;
};

const createThumbnailDataUrl = (sourceCanvas) => {
    try {
        const maxWidth = 180;
        const ratio = sourceCanvas.width > 0 ? sourceCanvas.height / sourceCanvas.width : 0.72;
        const thumbW = Math.min(maxWidth, Math.max(80, sourceCanvas.width));
        const thumbH = Math.max(54, Math.round(thumbW * ratio));

        const thumb = document.createElement("canvas");
        thumb.width = thumbW;
        thumb.height = thumbH;
        const ctx = thumb.getContext("2d");
        if (!ctx) return null;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(sourceCanvas, 0, 0, thumbW, thumbH);
        return thumb.toDataURL("image/png");
    } catch {
        return null;
    }
};

export const captureWindowSnapshot = async (el, windowKey) => {
    const rect = el.getBoundingClientRect();
    const fallback = () => {
        const canvas = createFallbackCanvas(windowKey, rect.width || 640, rect.height || 420);
        return {
            canvas,
            dataUrl: createThumbnailDataUrl(canvas),
            width: rect.width,
            height: rect.height,
        };
    };

    try {
        const scale = Math.min(window.devicePixelRatio || 1, 1.5);
        const capturePromise = domToCanvas(el, {
            scale,
            backgroundColor: null,
            features: {
                removeControlCharacter: true,
            },
            fetch: {
                requestInit: { mode: "cors" },
                placeholderImage: TRANSPARENT_PIXEL,
            },
            filter: (node) => {
                if (node?.dataset?.genieIgnore === "true") return false;
                return true;
            },
        });

        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Snapshot capture timed out")), 900),
        );

        const canvas = await Promise.race([capturePromise, timeoutPromise]);
        if (!canvas || canvas.width === 0 || canvas.height === 0) {
            return fallback();
        }

        // Verify canvas is not tainted before returning
        const dataUrl = createThumbnailDataUrl(canvas);
        if (!dataUrl) {
            return fallback();
        }

        return {
            canvas,
            dataUrl,
            width: rect.width,
            height: rect.height,
        };
    } catch {
        return fallback();
    }
};

// Smooth macOS Genie S-curve with zero horizontal slope at both ends
const sCurve = (u) => {
    const clamped = Math.max(0, Math.min(1, u));
    return 0.5 * (1 - Math.cos(Math.PI * clamped));
};

const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Runs an authentic GSAP-driven macOS Genie warp on a fixed full-viewport Canvas 2D overlay.
 *
 * @param {object} params
 * @param {HTMLCanvasElement} params.snapshotCanvas - Captured window bitmap
 * @param {{ left: number, top: number, width: number, height: number }} params.windowRect - Window screen rect
 * @param {{ left: number, top: number, width: number, height: number }} params.dockRect - Target Dock tile rect
 * @param {"minimize" | "restore"} params.direction - Animation direction
 * @param {number} [params.zIndex] - Overlay z-index
 * @param {() => void} [params.onComplete] - Called when the GSAP timeline completes
 * @returns {gsap.core.Timeline}
 */
export const runGenieAnimation = ({
    snapshotCanvas,
    windowRect,
    dockRect,
    direction,
    zIndex = 99990,
    onComplete,
}) => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const overlay = document.createElement("canvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    overlay.width = Math.round(vw * dpr);
    overlay.height = Math.round(vh * dpr);
    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.width = `${vw}px`;
    overlay.style.height = `${vh}px`;
    overlay.style.pointerEvents = "none";
    overlay.style.zIndex = String(zIndex);
    overlay.dataset.genieIgnore = "true";

    document.body.appendChild(overlay);
    const ctx = overlay.getContext("2d");

    const wLeft = windowRect.left;
    const wTop = windowRect.top;
    const wWidth = Math.max(1, windowRect.width);
    const wHeight = Math.max(1, windowRect.height);
    const wRight = wLeft + wWidth;
    const wBottom = wTop + wHeight;

    const dLeft = dockRect.left;
    const dTop = dockRect.top;
    const dWidth = Math.max(1, dockRect.width);
    const dHeight = Math.max(1, dockRect.height);
    const dRight = dLeft + dWidth;
    const dBottom = dTop + dHeight;

    const srcW = snapshotCanvas.width;
    const srcH = snapshotCanvas.height;

    const state =
        direction === "minimize"
            ? { bend: 0, slide: 0, alpha: 1 }
            : { bend: 1, slide: 1, alpha: 0.92 };

    const cleanup = () => {
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
    };

    const drawFrame = () => {
        if (!ctx) return;
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, vw, vh);
        ctx.globalAlpha = state.alpha;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        if (prefersReducedMotion) {
            const x = lerp(wLeft, dLeft, state.slide);
            const y = lerp(wTop, dTop, state.slide);
            const w = lerp(wWidth, dWidth, state.slide);
            const h = lerp(wHeight, dHeight, state.slide);
            ctx.drawImage(snapshotCanvas, 0, 0, srcW, srcH, x, y, w, h);
            ctx.restore();
            return;
        }

        const currentTop = lerp(wTop, dTop, state.slide);
        const currentBottom = lerp(wBottom, dBottom, state.slide);
        const currentHeight = Math.max(2, currentBottom - currentTop);

        // Funnel spans from window's top edge down to the top lip of the Dock tile
        // so that anything entering the Dock tile [dTop..dBottom] aligns exactly to [dLeft..dRight].
        const funnelSpan = dTop - wTop;
        const canFunnel = funnelSpan > 30;

        // Horizontal strip count scales smoothly with visible height for silky edges at 60fps
        const slices = Math.min(180, Math.max(48, Math.ceil(currentHeight / 2)));
        const srcSliceH = srcH / slices;
        const dstSliceH = currentHeight / slices;

        for (let i = 0; i < slices; i++) {
            const v0 = i / slices;
            const sy = currentTop + v0 * currentHeight;

            let leftX;
            let rightX;

            if (canFunnel) {
                const u = (sy - wTop) / funnelSpan;
                // Slightly accelerate the pinch near the spout for authentic macOS Genie feel
                const curved = sCurve(Math.pow(Math.max(0, Math.min(1, u)), 1.08));
                const factor = curved * state.bend;
                leftX = lerp(wLeft, dLeft, factor);
                rightX = lerp(wRight, dRight, factor);
            } else {
                // Graceful fallback if the window was dragged below the dock lip
                const factor = state.slide;
                leftX = lerp(wLeft, dLeft, factor);
                rightX = lerp(wRight, dRight, factor);
            }

            const sliceW = Math.max(1, rightX - leftX);
            const srcY = i * srcSliceH;

            // Slight vertical overlap prevents subpixel seams on Retina displays
            ctx.drawImage(
                snapshotCanvas,
                0,
                srcY,
                srcW,
                Math.max(1, srcSliceH + 0.5),
                leftX,
                sy,
                sliceW,
                dstSliceH + 0.65,
            );
        }

        ctx.restore();
    };

    const tl = gsap.timeline({
        onUpdate: drawFrame,
        onComplete: () => {
            cleanup();
            onComplete?.();
        },
        onInterrupt: cleanup,
    });

    if (prefersReducedMotion) {
        if (direction === "minimize") {
            tl.to(state, { slide: 1, bend: 1, alpha: 0.75, duration: 0.2, ease: "power2.in" });
        } else {
            tl.to(state, { slide: 0, bend: 0, alpha: 1, duration: 0.2, ease: "power2.out" });
        }
    } else if (direction === "minimize") {
        // Phase 1: Form the curved Genie spout toward the Dock
        tl.to(
            state,
            {
                bend: 1,
                duration: 0.28,
                ease: "power2.inOut",
            },
            0,
        );
        // Phase 2: Pull the window smoothly down through the curved funnel into the Dock tile
        tl.to(
            state,
            {
                slide: 1,
                duration: 0.42,
                ease: "power3.in",
            },
            0.12,
        );
        tl.to(
            state,
            {
                alpha: 0.94,
                duration: 0.14,
                ease: "none",
            },
            0.4,
        );
    } else {
        // Reverse Genie: Emerge upward out of the Dock tile, then un-pinch back to full width
        tl.to(
            state,
            {
                slide: 0,
                alpha: 1,
                duration: 0.4,
                ease: "power3.out",
            },
            0,
        );
        tl.to(
            state,
            {
                bend: 0,
                duration: 0.3,
                ease: "power2.out",
            },
            0.18,
        );
    }

    drawFrame();
    return tl;
};
