import * as Y from "yjs";

export const ydoc = new Y.Doc();

// Discoveries
export const legacyDiscoveries = ydoc.getArray("discoveries");
export const discoveries = ydoc.getMap("discoveriesById");

// Other shared museum data
export const exhibitions = ydoc.getArray("exhibitions");
export const votes = ydoc.getArray("votes");

// Live activity feed
export const activities = ydoc.getArray("activities");