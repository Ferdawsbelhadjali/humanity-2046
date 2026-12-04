import { WebrtcProvider } from "y-webrtc";
import { ydoc } from "./yjs";

export const ROOM_NAME = "humanity-2046-global";

export const provider = new WebrtcProvider(
  ROOM_NAME,
  ydoc,
  {
    signaling: ["ws://192.168.56.1:4444"],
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