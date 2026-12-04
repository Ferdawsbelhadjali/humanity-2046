import { IndexeddbPersistence } from "y-indexeddb";
import { ydoc } from "./yjs";

export const persistence = new IndexeddbPersistence(
  "humanity-2046-database",
  ydoc
);

persistence.on("synced", () => {
  console.log("IndexedDB synchronized successfully");
});