# 🌍 HUMANITY 2046 — The Living Museum

### A decentralized, collaborative digital museum preserving humanity's achievements from 2006 to 2046.

![Project Status](https://img.shields.io/badge/Status-Development-purple)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-yellow?logo=javascript)
![P2P](https://img.shields.io/badge/Network-Peer--to--Peer-blue)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📖 About the Project

**HUMANITY 2046 – The Living Museum** is a collaborative digital archive designed to preserve and explore humanity's achievements, discoveries, innovations, and important milestones.

The project transforms the traditional concept of a museum into a living digital experience where visitors can explore historical discoveries, contribute new knowledge, and participate in building a shared collection.

Instead of relying exclusively on a centralized database, the application uses a **local-first and peer-to-peer architecture**.

Each visitor can access locally stored museum data, while connected browsers synchronize collaborative updates through WebRTC and Yjs.

The museum covers two periods:

- **2006–2026:** A retrospective collection of historical achievements and discoveries.
- **2027–2046:** A future-oriented space for exploring ideas, possibilities, and imagined innovations.

Our goal is to create a collaborative archive that connects people, technology, science, and culture.

---

## 🎯 Project Objectives

- Preserve important achievements and discoveries from 2006 to 2046.
- Build an accessible and interactive digital museum.
- Encourage visitors to contribute to a shared knowledge archive.
- Demonstrate decentralized peer-to-peer communication.
- Explore local-first application architecture.
- Provide collaborative synchronization without relying on a traditional centralized application database.
- Visualize network activity and community contributions in real time.

---

## ✨ Main Features

### 1. 🏛️ Digital Museum

Explore a collection of discoveries and achievements from different fields.

Each discovery can contain:

- Title
- Description
- Year
- Category
- Contributor
- Image

Visitors can browse the collection and access additional information about individual discoveries.

### 2. 🔍 Search and Filtering

Find discoveries using:

- Text-based search.
- Category filters.
- Historical and future collections.

The interface helps visitors navigate the museum and explore specific subjects.

### 3. ✍️ Community Contributions

Visitors can participate in expanding the museum by:

- Adding discoveries.
- Editing their contributions.
- Removing their contributions.

The application associates contributions with a browser-generated contributor identifier.

### 4. 🌐 Living Network — Peer-to-Peer Communication

The Living Network visualizes the decentralized architecture behind the museum.

It provides information about:

- Browser internet connectivity.
- Signaling server status.
- Direct WebRTC peer connections.
- Local database synchronization.
- Connected visitors.

The network uses:

**WebRTC:** Establishes direct communication between participating browsers.

**Yjs:** Provides collaborative data structures and synchronization.

**Signaling server:** Helps browsers discover one another and establish peer connections.

The signaling server coordinates connections; it does not act as the museum's central content database.

### 5. 📡 Live Activity Feed

The Live Activity Feed presents recent actions happening across the museum.

It can display:

| Activity | Description |
|---|---|
| New discovery | A visitor adds a discovery. |
| Updated discovery | A visitor modifies a discovery. |
| Removed discovery | A visitor removes a discovery. |

Each activity can include:

- Contributor name.
- Discovery title.
- Category.
- Year.
- Relative timestamp.

Activity records are stored in a shared Yjs array and synchronized through the existing collaboration architecture.

The feed displays the latest 20 activities.

**Note:** Activity events must be explicitly recorded by the application when discovery actions occur. Existing discoveries are not automatically converted into historical activity events.

### 6. 💾 Local-First Storage

The application uses IndexedDB through `y-indexeddb`.

This provides:

- Local persistence of museum data.
- Data availability after refreshing the browser.
- Local access when temporarily offline.
- Persistence of collaborative document state.

When visitors reconnect to the network, synchronization can resume through the collaboration provider.

### 7. 🔮 Future Lab

A dedicated space for exploring possible future innovations and imagining what humanity could achieve by 2046.

### 8. 📅 Historical Timeline

Explore important milestones and discoveries through a chronological timeline.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| CSS3 | Styling and responsive design |
| Lucide React | Interface icons |
| Yjs | Collaborative data structures and synchronization |
| y-webrtc | Peer-to-peer communication |
| y-indexeddb | Local data persistence |
| WebRTC | Direct browser-to-browser communication |
| IndexedDB | Browser-based local storage |
| Render | Signaling server hosting |
| Vercel | Frontend deployment |

---

## 🏗️ System Architecture

HUMANITY 2046 follows a local-first architecture supported by peer-to-peer synchronization.

```text
                 HUMANITY 2046
                       |
             React Application
                       |
          ┌────────────┴────────────┐
          |                         |
     Digital Museum           Collaboration
          |                         |
     Discoveries             Yjs Document
          |                         |
          |                ┌────────┴────────┐
          |                |                 |
          |             WebRTC           IndexedDB
          |                |                 |
          |          P2P Connections    Local Storage
          |                |
          |          Signaling Server
          |                |
          └────────────────┘
```

### How synchronization works

1. A visitor opens the museum.
2. The application loads its locally persisted data.
3. The WebRTC provider connects to the signaling server.
4. The signaling server helps participating browsers discover one another.
5. WebRTC establishes direct peer connections when network conditions allow.
6. Yjs synchronizes collaborative document updates between connected peers.
7. IndexedDB persists the document locally.

**Important architectural distinction:**

The signaling server is used for peer discovery and connection establishment. Museum updates are synchronized through the peer-to-peer collaboration layer when direct WebRTC connections are available.

Some network configurations may require a TURN relay for connectivity.

---

## 📁 Project Structure

```text
humanity-2046/
│
├── public/
│
├── src/
│   │
│   ├── components/
│   │   ├── P2PNetwork.jsx
│   │   ├── P2PNetwork.css
│   │   ├── ActivityFeed.jsx
│   │   └── ActivityFeed.css
│   │
│   ├── data/
│   │   └── discoveries.js
│   │
│   ├── p2p/
│   │   ├── yjs.js
│   │   ├── provider.js
│   │   └── persistence.js
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Before installing the project, make sure you have:

- Node.js installed.
- npm installed.
- Git installed.
- A modern web browser.

### 1. Clone the repository

```bash
git clone https://github.com/Ferdawsbelhadjali/humanity-2046.git
```

### 2. Navigate to the project directory

```bash
cd humanity-2046
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

```env
VITE_SIGNALING_URL=ws://localhost:4444
```

For the deployed signaling server, use:

```env
VITE_SIGNALING_URL=wss://humanity-2046-395q.onrender.com
```

### 5. Start the development server

```bash
npm run dev
```

Vite will display the local development address in the terminal.

Open that address in your browser to access the museum.

---

## 🌐 Signaling Server Configuration

The application uses a signaling server to help WebRTC peers discover one another.

The deployed signaling service is hosted on Render.

### Production signaling URL

```text
wss://humanity-2046-395q.onrender.com
```

### Local signaling server

For local development, you can run the y-webrtc signaling server.

Install the project dependencies first:

```bash
npm install
```

Then start the signaling server:

```bash
node ./node_modules/y-webrtc/bin/server.js
```

The default local WebSocket address is:

```text
ws://localhost:4444
```

Configure the frontend accordingly:

```env
VITE_SIGNALING_URL=ws://localhost:4444
```

Keep the signaling server running while testing local peer connections.

---

## 🚀 Deployment

### Frontend Deployment — Vercel

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the environment variable:

```env
VITE_SIGNALING_URL=wss://humanity-2046-395q.onrender.com
```

4. Use the following build configuration:

| Setting | Value |
|---|---|
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` |

5. Deploy the application.

### Signaling Server Deployment — Render

The signaling server can be deployed as a Node.js service.

Example configuration:

| Setting | Value |
|---|---|
| Service type | Web Service |
| Runtime | Node |
| Build command | `npm install` |
| Start command | `node ./node_modules/y-webrtc/bin/server.js` |

Configure the service and verify that its WebSocket endpoint is reachable.

**Note:** A browser displaying `ok` at the service's HTTP address does not, by itself, prove that WebSocket signaling or WebRTC peer connections are working.

---

## 🧪 Testing the Peer-to-Peer Network

To test collaboration:

1. Deploy the frontend and signaling server.
2. Open the museum in one browser.
3. Open the same application in another browser or device.
4. Make sure both browsers can reach the signaling server.
5. Open the Living Network section.
6. Observe the connection status.
7. Check whether the direct WebRTC peer count increases.
8. Add a discovery in one browser.
9. Check whether the update appears in the other browser.

### Understanding network statuses

| Status | Meaning |
|---|---|
| Offline | The browser reports no internet connection. |
| Waiting for peers | No direct peer connections have been detected. |
| Searching for peers | Signaling is connected, but direct peers have not yet connected. |
| P2P Network Active | At least one direct WebRTC peer connection exists. |

A successful signaling connection does not necessarily mean that direct peer communication has been established.

---

## 🔐 Privacy and Data Considerations

HUMANITY 2046 explores decentralized collaboration and local-first data storage.

Some important considerations:

- Museum data is persisted in the visitor's browser using IndexedDB.
- Collaborative updates can synchronize between connected peers.
- The signaling server facilitates peer discovery.
- Browser-generated contributor identifiers are not equivalent to verified user accounts.
- The current ownership mechanism is client-side and should not be treated as secure authentication.
- Local browser data can be lost if the visitor clears browser storage.
- Direct WebRTC connectivity depends on network conditions and may require relay infrastructure.

The project does not currently provide a centralized authentication or authorization system.

---

## 🔮 Future Improvements

Potential improvements include:

- More detailed peer-to-peer network visualization.
- Improved activity-feed filtering.
- Contributor profiles and verified identity.
- Discovery image uploads.
- Advanced museum search.
- Better accessibility.
- Improved offline synchronization.
- TURN relay support for restrictive networks.
- Data export and backup functionality.
- More detailed collaboration statistics.
- Expanded historical and future collections.

---

## 👥 Project Team

Developed as a collaborative digital museum project for the Nuit de l'Info challenge.

**Project:** HUMANITY 2046 — The Living Museum

**Repository:** `Ferdawsbelhadjali/humanity-2046`

---

## 📜 License

This project is distributed under the MIT License.

See the `LICENSE` file for more information.