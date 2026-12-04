import { WebrtcProvider } from "y-webrtc";
import { ydoc } from "./yjs";

export const ROOM_NAME = "humanity-2046-global";

// Local development uses localhost.
// Production will use the public WSS signaling server.
const SIGNALING_URL =
  import.meta.env.VITE_SIGNALING_URL || "ws://localhost:4444";

export const provider = new WebrtcProvider(
  ROOM_NAME,
  ydoc,
  {
    signaling: [SIGNALING_URL],
  }
);

provider.awareness.setLocalStateField("user", {
  name: "Museum Visitor",
  color: "#a78bfa",
});

provider.on("status", (event) => {
  console.log("FULL STATUS EVENT:", event);
});

provider.on("peers", (event) => {
  console.log("FULL PEERS EVENT:", event);
});

console.log("P2P provider initialized");
console.log("Room:", ROOM_NAME);
console.log("Signaling URL:", SIGNALING_URL);