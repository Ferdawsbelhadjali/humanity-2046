# HUMANITY 2046 | The Living Museum

### A Decentralized Digital Museum of Humanity's Achievements (2006–2046)

HUMANITY 2046 is a collaborative digital museum that preserves, explores, and shares humanity's achievements from 2006 to 2046.

Built around a decentralized, peer-to-peer architecture, the project allows visitors to contribute discoveries and synchronize museum data directly between connected browsers.

The museum combines historical milestones with imagined future achievements, creating a living archive shaped by its community.

---

## Project Vision

What if humanity could preserve its collective achievements without depending on a centralized application server?

HUMANITY 2046 explores this idea through a local-first architecture in which each visitor maintains a local copy of the museum and exchanges collaborative updates with other visitors.

## Features

- **Digital Museum:** Explore historical achievements from 2006 to 2026.
- **Future Memory Lab:** Discover imagined achievements from 2027 to 2046.
- **Community Contributions:** Add new discoveries to the shared collection.
- **Peer-to-Peer Synchronization:** Exchange collaborative updates directly between connected browsers using WebRTC.
- **Local Persistence:** Store museum data in the browser using IndexedDB.
- **Live Network Dashboard:** Visualize WebRTC peers and network status.
- **Search and Filtering:** Explore discoveries by keyword and category.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| Vite | Development and production build |
| JavaScript | Application logic |
| Yjs | Collaborative data synchronization |
| y-webrtc | Peer-to-peer communication |
| WebRTC | Direct browser-to-browser connections |
| y-indexeddb | Local data persistence |
| Lucide React | Interface icons |
| CSS | Responsive visual design |

## Architecture

HUMANITY 2046 follows a local-first, peer-to-peer architecture.

1. Each browser maintains its own local museum data.
2. IndexedDB persists data between visits.
3. Yjs manages collaborative document updates.
4. WebRTC establishes direct connections between browsers.
5. A signaling server helps peers discover each other and establish connections.

**Important:** The signaling server is used for connection coordination. Collaborative museum updates are synchronized through peer-to-peer connections rather than being routed through an application backend.

## Run Locally

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd humanity-2046
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the signaling server

Open a terminal in the project directory:

```bash
set PORT=4444
node ./node_modules/y-webrtc/bin/server.js
```

Keep this terminal running.

### 4. Start the development server

Open another terminal:

```bash
npm run dev
```

Open the local address displayed by Vite, normally:

```text
http://localhost:5173/
```

For local peer-to-peer testing, open the application in two different browsers on the same computer.

## Production Build

To generate the production build:

```bash
npm run build
```

The generated files are placed in the `dist` directory.

## Current Implementation Status

- React application implemented.
- Museum interface and discovery collection implemented.
- Yjs collaborative data structures configured.
- IndexedDB persistence implemented.
- Local WebRTC signaling server configured.
- Browser-to-browser synchronization tested locally.
- Production build successfully generated.

The current signaling configuration uses localhost for development. Public deployment requires a secure, publicly accessible signaling endpoint and appropriate WebRTC network configuration.

## Project Information

**Project:** HUMANITY 2046 — The Living Museum  
**Event:** Nuit de l'Info  
**Theme:** Decentralized collaboration and peer-to-peer communication

---

*Preserving humanity's past. Imagining its future. Connecting its people.*