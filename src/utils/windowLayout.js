export const getDesktopGap = () =>
    Math.round(Math.min(14, Math.max(8, window.innerWidth * 0.0055)));

export const getNavBottom = () => {
    const navEl = document.querySelector("nav");
    return navEl ? Math.ceil(navEl.getBoundingClientRect().bottom) : 38;
};

export const getWorkspaceBounds = () => {
    const gap = getDesktopGap();
    const navBottom = getNavBottom();
    const dockEl = document.getElementById("dock");

    let dockReservedBottom = 92;
    if (dockEl) {
        const computedBottom = parseFloat(window.getComputedStyle(dockEl).bottom) || 20;
        dockReservedBottom = Math.ceil(dockEl.offsetHeight + computedBottom);
    }

    const top = navBottom + gap;
    const left = gap;
    const width = Math.max(300, Math.floor(window.innerWidth - gap * 2));
    const height = Math.max(
        220,
        Math.floor(window.innerHeight - top - dockReservedBottom - gap),
    );

    return { left, top, width, height, gap };
};

export const getZoneRect = (zone) => {
    if (zone === "fullscreen") {
        return {
            left: 0,
            top: 0,
            width: window.innerWidth,
            height: window.innerHeight,
        };
    }

    const { left, top, width, height, gap } = getWorkspaceBounds();
    const halfW = Math.floor((width - gap) / 2);
    const rightW = width - halfW - gap;
    const halfH = Math.floor((height - gap) / 2);
    const bottomH = height - halfH - gap;

    switch (zone) {
        case "fill":
            return { left, top, width, height };
        case "left":
            return { left, top, width: halfW, height };
        case "right":
            return { left: left + halfW + gap, top, width: rightW, height };
        case "top":
            return { left, top, width, height: halfH };
        case "bottom":
            return { left, top: top + halfH + gap, width, height: bottomH };
        case "top-left":
            return { left, top, width: halfW, height: halfH };
        case "top-right":
            return { left: left + halfW + gap, top, width: rightW, height: halfH };
        case "bottom-left":
            return { left, top: top + halfH + gap, width: halfW, height: bottomH };
        case "bottom-right":
            return {
                left: left + halfW + gap,
                top: top + halfH + gap,
                width: rightW,
                height: bottomH,
            };
        default:
            return { left, top, width, height };
    }
};

export const ARRANGE_PRESETS = {
    "left-right": ["left", "right"],
    "left-quarters": ["left", "top-right", "bottom-right"],
    quarters: ["top-left", "top-right", "bottom-left", "bottom-right"],
};

export const getPreviewRects = (actionId) => {
    if (!actionId) return null;
    if (ARRANGE_PRESETS[actionId]) {
        return ARRANGE_PRESETS[actionId].map((zone, idx) => ({
            zone,
            rect: getZoneRect(zone),
            primary: idx === 0,
        }));
    }
    return [
        {
            zone: actionId,
            rect: getZoneRect(actionId),
            primary: true,
        },
    ];
};
