import * as Y from "yjs";

export const ydoc = new Y.Doc();

// Legacy array: preserves discoveries already stored locally
export const legacyDiscoveries = ydoc.getArray("discoveries");

// New map: one entry per discovery ID
export const discoveries = ydoc.getMap("discoveriesById");

export const exhibitions = ydoc.getArray("exhibitions");

export const votes = ydoc.getArray("votes");