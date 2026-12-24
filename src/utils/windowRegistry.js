const windowElements = new Map();
const dockTileElements = new Map();
const windowSnapshots = new Map();
const preMinimizeRects = new Map();

export const registerWindowElement = (key, el) => {
    if (el) windowElements.set(key, el);
    else windowElements.delete(key);
};

export const getWindowElement = (key) => windowElements.get(key) ?? null;

export const registerDockTileElement = (key, el) => {
    if (el) dockTileElements.set(key, el);
    else dockTileElements.delete(key);
};

export const getDockTileElement = (key) => dockTileElements.get(key) ?? null;

export const setWindowSnapshot = (key, snapshot) => {
    if (snapshot) windowSnapshots.set(key, snapshot);
    else windowSnapshots.delete(key);
};

export const getWindowSnapshot = (key) => windowSnapshots.get(key) ?? null;

export const setPreMinimizeRect = (key, rect) => {
    if (rect) preMinimizeRects.set(key, rect);
    else preMinimizeRects.delete(key);
};

export const getPreMinimizeRect = (key) => preMinimizeRects.get(key) ?? null;

export const clearWindowRuntimeData = (key) => {
    windowSnapshots.delete(key);
    preMinimizeRects.delete(key);
};
