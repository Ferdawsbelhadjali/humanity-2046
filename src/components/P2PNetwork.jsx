import { useEffect, useState } from "react";
import {
  Wifi,
  WifiOff,
  Database,
  Network,
  Radio,
  ShieldCheck,
  CloudOff,
  RefreshCw,
} from "lucide-react";

import { provider } from "../p2p/provider";
import { persistence } from "../p2p/persistence";

import "./P2PNetwork.css";

const PEER_POSITIONS = [
  { left: "50%", top: "12%" },
  { left: "80%", top: "32%" },
  { left: "80%", top: "70%" },
  { left: "50%", top: "88%" },
  { left: "20%", top: "70%" },
  { left: "20%", top: "32%" },
];

export default function P2PNetwork() {
  const [online, setOnline] = useState(navigator.onLine);
  const [signalingConnected, setSignalingConnected] = useState(false);
  const [peerIds, setPeerIds] = useState([]);
  const [databaseSynced, setDatabaseSynced] = useState(
    Boolean(persistence.synced)
  );

  useEffect(() => {
    // Browser internet connection
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Signaling server status
    const handleStatus = (event) => {
      setSignalingConnected(Boolean(event?.connected));
    };

    // Actual WebRTC peer connections
    const handlePeers = (event) => {
      const peers = Array.isArray(event?.webrtcPeers)
        ? event.webrtcPeers
        : [];

      setPeerIds(peers.map((peer) => String(peer)));
    };

    // Local IndexedDB synchronization
    const handleDatabaseSync = () => {
      setDatabaseSynced(true);
    };

    provider.on("status", handleStatus);
    provider.on("peers", handlePeers);
    persistence.on("synced", handleDatabaseSync);

    // Read existing peer connections if the component mounts later
    const existingConnections = provider.room?.webrtcConns;

    if (existingConnections instanceof Map) {
      setPeerIds(Array.from(existingConnections.keys()).map(String));
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);

      provider.off("status", handleStatus);
      provider.off("peers", handlePeers);
      persistence.off("synced", handleDatabaseSync);
    };
  }, []);

  const peerCount = peerIds.length;

  const p2pActive = online && peerCount > 0;

  let connectionLabel = "Waiting for peers";
  let connectionDescription =
    "Your museum is ready. Waiting for another visitor to connect.";

  if (!online) {
    connectionLabel = "Offline";
    connectionDescription =
      "You can still explore discoveries saved in this browser.";
  } else if (p2pActive) {
    connectionLabel = "P2P Network Active";
    connectionDescription =
      "Your browser is directly connected to other museum visitors.";
  } else if (signalingConnected) {
    connectionLabel = "Searching for peers";
    connectionDescription =
      "Signaling is connected. Waiting for direct WebRTC connections.";
  }

  const visiblePeers = peerIds.slice(0, 6);
  const extraPeers = Math.max(0, peerCount - visiblePeers.length);

  return (
    <section className="p2p-section" id="living-network">
      <div className="p2p-heading">
        <div>
          <span className="p2p-eyebrow">
            <Radio size={15} />
            DECENTRALIZED COLLABORATION
          </span>

          <h2>
            The Living <span>Network</span>
          </h2>

          <p>
            Every visitor becomes part of a living archive. Discoveries travel
            directly between connected browsers through peer-to-peer
            communication.
          </p>
        </div>

        <div className={`p2p-status ${p2pActive ? "active" : ""}`}>
          <span className="p2p-status-dot" />
          {connectionLabel}
        </div>
      </div>

      <div className="p2p-dashboard">
        {/* NETWORK VISUALIZATION */}

        <div className="network-card">
          <div className="network-card-header">
            <div>
              <Network size={18} />
              <span>Live network map</span>
            </div>

            <span className="network-live-label">
              <span />
              LIVE
            </span>
          </div>

          <div className="network-visual">
            <svg
              className="network-lines"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {visiblePeers.map((peer, index) => {
                const angle = (index * 60 - 90) * (Math.PI / 180);
                const x = 50 + 35 * Math.cos(angle);
                const y = 50 + 35 * Math.sin(angle);

                return (
                  <line
                    key={peer}
                    x1="50"
                    y1="50"
                    x2={x}
                    y2={y}
                    className="network-line"
                  />
                );
              })}
            </svg>

            <div className="network-center">
              <div className="network-center-pulse" />
              <div className="network-center-icon">
                <Database size={25} />
              </div>
              <strong>Your browser</strong>
              <small>Local museum</small>
            </div>

            {visiblePeers.map((peer, index) => (
              <div
                className="network-peer"
                key={peer}
                style={PEER_POSITIONS[index]}
                title={`Connected peer: ${peer}`}
              >
                <div className="network-peer-icon">
                  <Wifi size={17} />
                </div>
                <span>Peer {index + 1}</span>
              </div>
            ))}

            {peerCount === 0 && (
              <div className="network-empty">
                <span>No direct peers yet</span>
                <small>Open the museum in another browser or device.</small>
              </div>
            )}
          </div>

          <div className="network-card-footer">
            <div>
              <span className="network-count">{peerCount}</span>
              <span>Direct WebRTC peers</span>
            </div>

            {extraPeers > 0 && (
              <span className="network-extra">+{extraPeers} more</span>
            )}
          </div>
        </div>

        {/* CONNECTION DETAILS */}

        <div className="p2p-info-column">
          <div className="connection-card">
            <div className="info-icon purple">
              {online ? <Wifi size={20} /> : <WifiOff size={20} />}
            </div>

            <div className="info-content">
              <span className="info-label">NETWORK CONNECTION</span>
              <strong>{connectionLabel}</strong>
              <p>{connectionDescription}</p>
            </div>
          </div>

          <div className="connection-card">
            <div className="info-icon gold">
              <Radio size={20} />
            </div>

            <div className="info-content">
              <span className="info-label">SIGNALING SERVER</span>

              <strong>
                {signalingConnected ? "Connected" : "Not connected"}
              </strong>

              <p>
                Signaling helps browsers discover each other. It does not
                represent the transfer of museum updates.
              </p>
            </div>
          </div>

          <div className="connection-card">
            <div className="info-icon green">
              <Database size={20} />
            </div>

            <div className="info-content">
              <span className="info-label">LOCAL DATABASE</span>

              <strong>
                {databaseSynced ? "Local storage ready" : "Initializing..."}
              </strong>

              <p>
                Your discoveries are stored in this browser using IndexedDB.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* LOCAL-FIRST EXPLANATION */}

      <div className="local-first-card">
        <div className="local-first-icon">
          {online ? <ShieldCheck size={25} /> : <CloudOff size={25} />}
        </div>

        <div className="local-first-content">
          <span>LOCAL-FIRST ARCHITECTURE</span>

          <h3>
            Your browser is part of the museum.
          </h3>

          <p>
            Museum data is persisted locally in your browser. When other
            visitors connect, collaborative updates synchronize directly
            between peers using WebRTC and Yjs.
          </p>

          <div className="local-first-tags">
            <span>
              <Database size={14} />
              IndexedDB
            </span>

            <span>
              <Network size={14} />
              WebRTC
            </span>

            <span>
              <RefreshCw size={14} />
              Yjs synchronization
            </span>
          </div>
        </div>

        <div className={`offline-indicator ${online ? "online" : "offline"}`}>
          <span />
          {online ? "Browser online" : "Offline mode"}
        </div>
      </div>
    </section>
  );
}