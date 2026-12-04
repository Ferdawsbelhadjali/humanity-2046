import { useEffect, useState } from "react";
import "./App.css";
import {
  Globe,
  Telescope,
  Plus,
  Users,
  Clock,
  Sparkles,
  X,
  Search,
  Menu,
  ArrowUpRight,
  CalendarDays,
  Wifi,
  BookOpen,
  Lightbulb,
  ChevronRight,
  ExternalLink,
  Filter,
  Pencil,
  Trash2,
  Activity,
  CirclePlus,
  CircleDot,
} from "lucide-react";

import { initialDiscoveries } from "./data/discoveries";

import {
  discoveries,
  legacyDiscoveries,
  activities,
} from "./p2p/yjs";

import { provider } from "./p2p/provider";
import { persistence } from "./p2p/persistence";
import P2PNetwork from "./components/P2PNetwork";

// ==========================================
// IMAGE CONFIGURATION
// ==========================================

const categoryImages = {
  Technology:
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85",
  Science:
    "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=85",
  Environment:
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=85",
  Medicine:
    "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=85",
  Culture:
    "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85",
};

const futureImage =
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=85";

const categories = [
  "All",
  "Technology",
  "Science",
  "Environment",
  "Medicine",
  "Culture",
];

const emptyForm = {
  title: "",
  year: 2026,
  category: "Technology",
  description: "",
  contributor: "",
  source: "",
};

function getExhibitImage(item, isFuture = false) {
  return (
    item.image ||
    (isFuture
      ? futureImage
      : categoryImages[item.category] || categoryImages.Technology)
  );
}

function createBrowserId() {
  const storageKey = "humanity-2046-contributor-id";

  let id = localStorage.getItem(storageKey);

  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(storageKey, id);
  }

  return id;
}

function getRelativeTime(timestamp) {
  if (!timestamp) return "Recently";

  const difference = Date.now() - new Date(timestamp).getTime();

  if (Number.isNaN(difference) || difference < 0) {
    return "Recently";
  }

  const seconds = Math.floor(difference / 1000);

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return new Date(timestamp).toLocaleDateString();
}

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
  const [items, setItems] = useState([]);
  const [activityItems, setActivityItems] = useState([]);
  const [peers, setPeers] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const [editingId, setEditingId] = useState(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const [ownerId] = useState(createBrowserId);

  const [form, setForm] = useState(emptyForm);

  // ==========================================
  // LOAD AND OBSERVE SHARED DISCOVERIES
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const updateItems = () => {
      setItems(Array.from(discoveries.values()));
    };

    discoveries.observe(updateItems);

    persistence.whenSynced.then(() => {
      if (cancelled) return;

      // Migrate records from the previous Y.Array.
      legacyDiscoveries.toArray().forEach((item) => {
        if (item.id && !discoveries.has(item.id)) {
          discoveries.set(item.id, item);
        }
      });

      // Add initial records without overwriting contributions.
      initialDiscoveries.forEach((item) => {
        if (!discoveries.has(item.id)) {
          discoveries.set(item.id, item);
        }
      });

      // Update archive images when the default image changes.
      initialDiscoveries.forEach((item) => {
        const existing = discoveries.get(item.id);

        if (
          existing &&
          item.image &&
          existing.image !== item.image
        ) {
          discoveries.set(item.id, {
            ...existing,
            image: item.image,
          });
        }
      });

      updateItems();

      console.log("Museum discoveries loaded:", discoveries.size);
    });

    return () => {
      cancelled = true;
      discoveries.unobserve(updateItems);
    };
  }, []);

  // ==========================================
  // LOAD AND OBSERVE LIVE ACTIVITY
  // ==========================================

  useEffect(() => {
    const updateActivities = () => {
      const latestActivities = activities
        .toArray()
        .slice()
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() -
            new Date(a.timestamp).getTime()
        );

      setActivityItems(latestActivities);
    };

    activities.observe(updateActivities);
    updateActivities();

    return () => {
      activities.unobserve(updateActivities);
    };
  }, []);

  // ==========================================
  // ADD A SHARED ACTIVITY EVENT
  // ==========================================

  const addActivity = (action, item) => {
    const activity = {
      id: crypto.randomUUID(),
      action,
      title: item.title,
      year: item.year,
      category: item.category,
      contributor: item.contributor || "Anonymous",
      ownerId,
      timestamp: new Date().toISOString(),
    };

    activities.push([activity]);

    // Keep only the 100 most recent events.
    if (activities.length > 100) {
      activities.delete(0, activities.length - 100);
    }
  };

  // ==========================================
  // MONITOR CONNECTED VISITORS
  // ==========================================

  useEffect(() => {
    const updatePeers = () => {
      const count = Math.max(
        0,
        provider.awareness.getStates().size - 1
      );

      setPeers(count);
    };

    provider.awareness.on("change", updatePeers);
    updatePeers();

    return () => {
      provider.awareness.off("change", updatePeers);
    };
  }, []);

  // ==========================================
  // MODAL KEYBOARD AND SCROLL MANAGEMENT
  // ==========================================

  useEffect(() => {
    const modalOpen = showForm || Boolean(selectedItem);

    if (!modalOpen) return;

    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowForm(false);
        setSelectedItem(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showForm, selectedItem]);

  // ==========================================
  // OPEN A NEW CONTRIBUTION FORM
  // ==========================================

  const openForm = (year = 2026) => {
    setForm({
      ...emptyForm,
      year,
    });

    setEditingId(null);
    setShowForm(true);
    setSelectedItem(null);
    setMenuOpen(false);
  };

  // ==========================================
  // EDIT A CONTRIBUTION
  // ==========================================

  const editDiscovery = (item) => {
  setForm({
    title: item.title || "",
    year: item.year || 2026,
    category: item.category || "Technology",
    description: item.description || "",
    contributor: item.contributor || "",
    source: item.source || "",
  });

  setEditingId(item.id);
  setSelectedItem(null);
  setShowForm(true);
};
  // ==========================================
  // SAVE A CONTRIBUTION
  // ==========================================

const saveDiscovery = (event) => {
  event.preventDefault();

  const title = form.title.trim();
  const description = form.description.trim();
  const year = Number(form.year);

  if (!title || !description) {
    alert("Please complete the required fields.");
    return;
  }

  if (!Number.isInteger(year) || year < 2006 || year > 2046) {
    alert("Please enter a year between 2006 and 2046.");
    return;
  }

  // EDIT EXISTING DISCOVERY
  if (editingId) {
    const existing = discoveries.get(editingId);

    if (!existing) {
      alert("This discovery no longer exists.");
      setShowForm(false);
      setEditingId(null);
      return;
    }

    const updatedDiscovery = {
      ...existing,
      title,
      description,
      year,
      category: form.category,
      contributor: form.contributor.trim(),
      source: form.source.trim(),
      type: year > 2026 ? "imagined" : "historical",
      updatedAt: new Date().toISOString(),
    };

    discoveries.set(editingId, updatedDiscovery);

    addActivity("updated", updatedDiscovery);
  }

  // CREATE NEW DISCOVERY
  else {
    const newDiscovery = {
      ...form,
      id: crypto.randomUUID(),
      ownerId,
      title,
      description,
      contributor: form.contributor.trim(),
      source: form.source.trim(),
      year,
      type: year > 2026 ? "imagined" : "historical",
      createdAt: new Date().toISOString(),
    };

    discoveries.set(newDiscovery.id, newDiscovery);

    addActivity("added", newDiscovery);
  }

  setShowForm(false);
  setEditingId(null);
  setForm(emptyForm);
};
  // ==========================================
  // DELETE A CONTRIBUTION
  // ==========================================

const deleteDiscovery = (item) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${item.title}"? This action will be shared with connected visitors.`
  );

  if (!confirmed) return;

  addActivity("deleted", item);

  discoveries.delete(item.id);

  setSelectedItem(null);
};
  // ==========================================
  // FILTER AND SEARCH
  // ==========================================

  const filteredItems = items.filter((item) => {
    const query = searchTerm.toLowerCase();

    const matchesSearch =
      item.title?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      item.category?.toLowerCase().includes(query);

    const matchesCategory =
      activeCategory === "All" ||
      item.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  const historicalItems = filteredItems
    .filter(
      (item) =>
        Number(item.year) >= 2006 &&
        Number(item.year) <= 2026
    )
    .sort((a, b) => Number(b.year) - Number(a.year));

  const futureItems = filteredItems
    .filter(
      (item) =>
        Number(item.year) >= 2027 &&
        Number(item.year) <= 2046
    )
    .sort((a, b) => Number(a.year) - Number(b.year));

  const totalHistorical = items.filter(
    (item) => Number(item.year) <= 2026
  ).length;

  const totalFuture = items.filter(
    (item) => Number(item.year) >= 2027
  ).length;

  // ==========================================
  // DISCOVERY CARD
  // ==========================================

const DiscoveryCard = ({ item, isFuture = false }) => (
  <article className="discovery-card">
    <button
      className="card-image-button"
      onClick={() => setSelectedItem(item)}
      aria-label={`Open ${item.title}`}
    >
      <div className="exhibit-image">
        <img
          src={getExhibitImage(item, isFuture)}
          alt={`Illustrative visual for ${item.title}`}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />

        <span className="image-label">
          {isFuture ? "FUTURE CONCEPT" : "HISTORICAL ARCHIVE"}
        </span>

        <span className="image-year">{item.year}</span>
      </div>
    </button>

    <div className="card-content">
      <div className="card-meta">
        <span className="category-badge">{item.category}</span>

        <span className="card-period">
          {isFuture ? "Prediction" : "Archive"}
        </span>
      </div>

      <button
        className="card-title-button"
        onClick={() => setSelectedItem(item)}
      >
        <h3>{item.title}</h3>
        <ArrowUpRight size={17} />
      </button>

      <p className="card-description">{item.description}</p>

      <div className="card-footer">
        <span className="contributor">
          <Users size={14} />
          {item.contributor || "Anonymous"}
        </span>

        <button
          className="details-link"
          onClick={() => setSelectedItem(item)}
        >
          Details
          <ChevronRight size={15} />
        </button>
      </div>

      {item.ownerId === ownerId && (
        <div className="card-owner-label">
          Your contribution
        </div>
      )}

      {/* EDIT AND DELETE BUTTONS */}
      <div className="card-management">
        <button
          type="button"
          className="edit-button"
          onClick={() => editDiscovery(item)}
          aria-label={`Edit ${item.title}`}
        >
          <Pencil size={15} />
          Edit
        </button>

        <button
          type="button"
          className="delete-button"
          onClick={() => deleteDiscovery(item)}
          aria-label={`Delete ${item.title}`}
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>
    </div>
  </article>
);

  // ==========================================
  // LIVE ACTIVITY FEED
  // ==========================================

  const ActivityFeed = () => {
    const displayedActivities = activityItems.slice(0, 20);

    const getActivityLabel = (action) => {
      if (action === "added") return "added a discovery";
      if (action === "updated") return "updated a discovery";
      if (action === "deleted") return "removed a discovery";
      return "performed an action";
    };

    const getActivityIcon = (action) => {
      if (action === "added") {
        return <CirclePlus size={18} />;
      }

      if (action === "updated") {
        return <Pencil size={17} />;
      }

      if (action === "deleted") {
        return <Trash2 size={17} />;
      }

      return <CircleDot size={18} />;
    };

    return (
      <section className="activity-section section-container" id="activity">
        <div className="section-heading">
          <div>
            <span className="section-kicker purple-kicker">
              <Activity size={15} />
              COMMUNITY CONTRIBUTIONS
            </span>

            <h2>
              Live Activity
              <br />
              <span className="purple-text">Feed</span>
            </h2>

            <p>
              Follow the latest updates and contributions
              made by visitors across the shared museum.
            </p>
          </div>

          <div className="section-side-note purple-side-note">
            <span className="side-note-number">04</span>
            <span>LIVE UPDATES</span>
          </div>
        </div>

        <div className="activity-feed-card">
          <div className="activity-feed-header">
            <div className="activity-feed-title">
              <span className="activity-live-dot"></span>
              <div>
                <h3>Recent activity</h3>
                <p>Shared museum events</p>
              </div>
            </div>

            <span className="activity-count">
              {activityItems.length} events
            </span>
          </div>

          {displayedActivities.length === 0 ? (
            <div className="activity-empty">
              <Activity size={30} />
              <h3>No activity yet</h3>
              <p>
                New contributions and updates will appear here
                as visitors interact with the museum.
              </p>
            </div>
          ) : (
            <div className="activity-list">
              {displayedActivities.map((activity) => (
                <div
                  className={`activity-item activity-${activity.action}`}
                  key={activity.id}
                >
                  <div className="activity-icon">
                    {getActivityIcon(activity.action)}
                  </div>

                  <div className="activity-details">
                    <p className="activity-description">
                      <strong>
                        {activity.contributor || "Anonymous"}
                      </strong>{" "}
                      {getActivityLabel(activity.action)}
                    </p>

                    <div className="activity-discovery">
                      <span>{activity.title}</span>
                      <span className="activity-year">
                        {activity.year}
                      </span>
                      <span className="activity-category">
                        {activity.category}
                      </span>
                    </div>

                    <span className="activity-time">
                      <Clock size={12} />
                      {getRelativeTime(activity.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="activity-feed-footer">
            <span>
              <Wifi size={14} />
              Synchronized through the P2P network
            </span>

            <span>Latest 20 events displayed</span>
          </div>
        </div>
      </section>
    );
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="app">

      {/* NAVIGATION */}

      <nav className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">
            <Globe size={22} />
          </span>

          <span>
            HUMANITY<span className="logo-accent">2046</span>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#museum" onClick={() => setMenuOpen(false)}>Museum</a>
          <a href="#future" onClick={() => setMenuOpen(false)}>Future Lab</a>
          <a href="#activity" onClick={() => setMenuOpen(false)}>Activity</a>
          <a href="#timeline" onClick={() => setMenuOpen(false)}>Timeline</a>
          <a href="#community" onClick={() => setMenuOpen(false)}>Community</a>
        </div>

        <div className="connection">
          <Wifi size={15} />
          <span>{peers} other visitors</span>
        </div>
      </nav>

      {/* HERO */}

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-eyebrow">
            A DECENTRALIZED DIGITAL MUSEUM
          </div>

          <h1>
            Preserving
            <br />
            <span>Humanity's</span>
            <br />
            <span className="gold-text">Legacy.</span>
          </h1>

          <p className="hero-description">
            Explore the discoveries, ideas and breakthroughs that shaped
            our world — then help us imagine what humanity could achieve
            by 2046.
          </p>

          <div className="hero-actions">
            <a href="#museum" className="primary-button">
              <BookOpen size={17} />
              Explore the Museum
              <ArrowUpRight size={16} />
            </a>

            <button
              className="secondary-button"
              onClick={() => openForm(2026)}
            >
              <Lightbulb size={17} />
              Contribute a Discovery
            </button>
          </div>

          <p className="hero-note">
            A collective memory, built by everyone.
          </p>
        </div>

        <div className="hero-visual">
          <div className="hero-planet">
            <Globe size={110} strokeWidth={0.9} />
          </div>

          <div className="hero-visual-caption">
            <span>2006 — 2046</span>
            <span>Living archive</span>
          </div>
        </div>
      </section>

      {/* STATISTICS */}

      <section className="stats-section section-container">
        <div className="stats-heading">
          <span className="section-kicker">THE ARCHIVE AT A GLANCE</span>
          <h2>One world. Countless stories.</h2>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon gold-icon">
              <BookOpen size={21} />
            </div>
            <div>
              <h3>{items.length}</h3>
              <p>Total discoveries</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon gold-icon">
              <Clock size={21} />
            </div>
            <div>
              <h3>{totalHistorical}</h3>
              <p>Historical records</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple-icon">
              <Sparkles size={21} />
            </div>
            <div>
              <h3>{totalFuture}</h3>
              <p>Future visions</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple-icon">
              <Users size={21} />
            </div>
            <div>
              <h3>{peers}</h3>
              <p>Other visitors</p>
            </div>
          </div>
        </div>
      </section>

      {/* MUSEUM */}

      <section className="museum section-container" id="museum">
        <div className="section-heading">
          <div>
            <span className="section-kicker gold-kicker">
              THE HUMAN ARCHIVE · 2006–2026
            </span>

            <h2>
              The <span className="gold-text">Museum</span>
              <br />
              of Human Achievement
            </h2>

            <p>
              Real milestones. Remarkable discoveries.
              The moments that changed our world.
            </p>
          </div>

          <div className="section-side-note">
            <span className="side-note-number">01</span>
            <span>THE PAST</span>
          </div>
        </div>

        <div className="collection-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search discoveries, topics..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {searchTerm && (
              <button
                className="clear-search"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="filter-label">
            <Filter size={15} />
            Filter:
          </div>

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={`filter-chip ${
                  activeCategory === category ? "active" : ""
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="collection-heading">
          <h3>Historical Collection</h3>
          <span>{historicalItems.length} exhibits</span>
        </div>

        {historicalItems.length === 0 ? (
          <div className="empty-state">
            <Search size={28} />
            <h3>No discoveries found</h3>
            <p>Try another search or change the category filter.</p>

            <button
              className="text-button"
              onClick={() => {
                setSearchTerm("");
                setActiveCategory("All");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="discovery-grid">
            {historicalItems.map((item) => (
              <DiscoveryCard key={item.id} item={item} />
            ))}
          </div>
        )}

        <div className="collection-action">
          <button
            className="outline-button"
            onClick={() => openForm(2026)}
          >
            <Plus size={17} />
            Contribute to the archive
          </button>
        </div>
      </section>

      {/* FUTURE LAB */}

      <section className="future-lab" id="future">
        <div className="section-container future-container">
          <div className="section-heading">
            <div>
              <span className="section-kicker purple-kicker">
                THE FUTURE COLLECTION · 2027–2046
              </span>

              <h2>
                The Future
                <br />
                <span className="purple-text">Memory Lab</span>
              </h2>

              <p>
                History records what happened.
                Imagination explores what could happen next.
              </p>
            </div>

            <div className="section-side-note purple-side-note">
              <span className="side-note-number">02</span>
              <span>THE FUTURE</span>
            </div>
          </div>

          <div className="future-banner">
            <div className="future-banner-icon">
              <Telescope size={29} />
            </div>

            <div className="future-banner-text">
              <span className="banner-kicker">YOUR IMAGINATION MATTERS</span>
              <h3>What will humanity achieve next?</h3>
              <p>
                Imagine a better world and leave a vision
                for the generations of tomorrow.
              </p>
            </div>

            <button
              className="future-button"
              onClick={() => openForm(2027)}
            >
              <Plus size={18} />
              Create a vision
            </button>
          </div>

          <div className="collection-heading future-collection-heading">
            <h3>Visions of Tomorrow</h3>
            <span>{futureItems.length} predictions</span>
          </div>

          {futureItems.length === 0 ? (
            <div className="empty-state future-empty">
              <Sparkles size={30} />
              <h3>The future is unwritten.</h3>
              <p>
                Be the first to contribute an imagined achievement
                to our collective future archive.
              </p>

              <button
                className="future-button"
                onClick={() => openForm(2027)}
              >
                <Plus size={17} />
                Add the first vision
              </button>
            </div>
          ) : (
            <div className="discovery-grid">
              {futureItems.map((item) => (
                <DiscoveryCard
                  key={item.id}
                  item={item}
                  isFuture
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* LIVE ACTIVITY FEED */}

      <ActivityFeed />

      {/* P2P NETWORK */}

      <P2PNetwork />

      {/* TIMELINE */}

      <section className="timeline-section section-container" id="timeline">
        <div className="section-heading">
          <div>
            <span className="section-kicker gold-kicker">
              <CalendarDays size={14} />
              FOUR DECADES OF HUMANITY
            </span>

            <h2>
              Journey Through
              <br />
              <span className="gold-text">Time</span>
            </h2>

            <p>
              Explore the milestones that connect our past,
              present and imagined future.
            </p>
          </div>

          <div className="section-side-note">
            <span className="side-note-number">05</span>
            <span>THE JOURNEY</span>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <Clock size={30} />
            <h3>Your timeline is waiting.</h3>
            <p>Discoveries will appear here as they are added.</p>
          </div>
        ) : (
          <div className="timeline-list">
            {items
              .slice()
              .sort((a, b) => Number(a.year) - Number(b.year))
              .map((item) => {
                const isFuture = Number(item.year) >= 2027;

                return (
                  <button
                    className={`timeline-item ${
                      isFuture ? "timeline-future" : ""
                    }`}
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                  >
                    <span className="timeline-year">{item.year}</span>

                    <span className="timeline-marker"></span>

                    <span className="timeline-details">
                      <strong>{item.title}</strong>
                      <small>{item.category}</small>
                    </span>

                    <ArrowUpRight
                      className="timeline-arrow"
                      size={17}
                    />
                  </button>
                );
              })}
          </div>
        )}
      </section>

      {/* COMMUNITY */}

      <section className="community" id="community">
        <div className="community-content">
          <span className="section-kicker purple-kicker">
            <Globe size={15} />
            A SHARED HUMAN LEGACY
          </span>

          <h2>
            History belongs
            <br />
            to <span className="gold-text">everyone.</span>
          </h2>

          <p>
            Every person has a story. Every discovery matters.
            Together, we can preserve humanity's achievements
            and imagine what comes next.
          </p>

          <div className="community-actions">
            <button
              className="primary-button"
              onClick={() => openForm(2026)}
            >
              <Plus size={17} />
              Share a discovery
            </button>

            <button
              className="secondary-button"
              onClick={() => openForm(2027)}
            >
              <Lightbulb size={17} />
              Imagine tomorrow
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="footer">
        <div className="footer-main">
          <a href="#home" className="logo">
            <span className="logo-icon">
              <Globe size={21} />
            </span>

            <span>
              HUMANITY<span className="logo-accent">2046</span>
            </span>
          </a>

          <p>
            A decentralized digital museum preserving
            humanity's past and imagining its future.
          </p>

          <a href="#home" className="back-top">
            Back to top
            <ArrowUpRight size={15} />
          </a>
        </div>

        <div className="footer-bottom">
          <span>© 2046 HUMANITY 2046</span>
          <span>Built by humanity, for humanity.</span>
        </div>
      </footer>

      {/* DISCOVERY DETAILS MODAL */}

      {selectedItem && (
        <div
          className="modal-overlay"
          onMouseDown={() => setSelectedItem(null)}
        >
          <div
            className="detail-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedItem(null)}
              aria-label="Close details"
            >
              <X size={20} />
            </button>

            <div className="detail-image">
              <img
                src={getExhibitImage(
                  selectedItem,
                  Number(selectedItem.year) >= 2027
                )}
                alt={selectedItem.title}
              />

              <span className="detail-image-label">
                {Number(selectedItem.year) >= 2027
                  ? "FUTURE CONCEPT · IMAGINED"
                  : "HISTORICAL ARCHIVE"}
              </span>
            </div>

            <div className="detail-content">
              <div className="detail-meta">
                <span className="category-badge">
                  {selectedItem.category}
                </span>

                <span className="detail-year">
                  {selectedItem.year}
                </span>
              </div>

              <h2>{selectedItem.title}</h2>

              <p className="detail-description">
                {selectedItem.description}
              </p>

              <div className="detail-contributor">
                <Users size={17} />
                <span>
                  Contributed by{" "}
                  <strong>
                    {selectedItem.contributor || "Anonymous"}
                  </strong>
                </span>
              </div>

              {selectedItem.source && (
                <a
                  className="source-button"
                  href={selectedItem.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={16} />
                  Explore original source
                </a>
              )}

              {Number(selectedItem.year) >= 2027 && (
                <div className="imagined-notice">
                  <Sparkles size={16} />
                  This is an imagined future achievement,
                  not a confirmed historical event.
                </div>
              )}

              <div className="owner-actions">
  <p>Manage this contribution.</p>

  <div className="owner-buttons">
    <button
      className="edit-button"
      onClick={() => editDiscovery(selectedItem)}
    >
      <Pencil size={16} />
      Edit
    </button>

    <button
      className="delete-button"
      onClick={() => deleteDiscovery(selectedItem)}
    >
      <Trash2 size={16} />
      Delete
    </button>
  </div>
</div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT CONTRIBUTION MODAL */}

      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={() => {
            setShowForm(false);
            setEditingId(null);
          }}
        >
          <div
            className="form-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              aria-label="Close form"
            >
              <X size={20} />
            </button>

            <div className="form-heading">
              <span className="form-icon">
                {Number(form.year) >= 2027
                  ? <Sparkles size={23} />
                  : <BookOpen size={23} />}
              </span>

              <span className="section-kicker">
                {editingId
                  ? "UPDATE YOUR CONTRIBUTION"
                  : "CONTRIBUTE TO THE MUSEUM"}
              </span>

              <h2>
                {editingId
                  ? "Edit Contribution"
                  : Number(form.year) >= 2027
                    ? "Imagine the Future"
                    : "Add to History"}
              </h2>

              <p>
                {editingId
                  ? "Update the information in your contribution."
                  : Number(form.year) >= 2027
                    ? "Share an idea that could shape humanity's future."
                    : "Preserve an achievement that deserves to be remembered."}
              </p>
            </div>

            <form onSubmit={saveDiscovery} className="discovery-form">
              <div className="form-field">
                <label htmlFor="discovery-title">
                  Discovery title *
                </label>

                <input
                  id="discovery-title"
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                    })
                  }
                  placeholder="Give your discovery a title"
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="discovery-year">
                    {Number(form.year) >= 2027
                      ? "Predicted year *"
                      : "Year *"}
                  </label>

                  <input
                    id="discovery-year"
                    type="number"
                    min="2006"
                    max="2046"
                    required
                    value={form.year}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        year: event.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="discovery-category">
                    Category *
                  </label>

                  <select
                    id="discovery-category"
                    value={form.category}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        category: event.target.value,
                      })
                    }
                  >
                    <option>Technology</option>
                    <option>Science</option>
                    <option>Environment</option>
                    <option>Medicine</option>
                    <option>Culture</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="discovery-description">
                  Description *
                </label>

                <textarea
                  id="discovery-description"
                  required
                  maxLength={1000}
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  placeholder="Explain why this achievement matters..."
                  rows={4}
                />

                <span className="character-count">
                  {form.description.length}/1000
                </span>
              </div>

              <div className="form-field">
                <label htmlFor="discovery-contributor">
                  Contributor
                </label>

                <input
                  id="discovery-contributor"
                  maxLength={60}
                  value={form.contributor}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      contributor: event.target.value,
                    })
                  }
                  placeholder="Your name or nickname"
                />
              </div>

              <div className="form-field">
                <label htmlFor="discovery-source">
                  Reference source (optional)
                </label>

                <input
                  id="discovery-source"
                  type="url"
                  value={form.source}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      source: event.target.value,
                    })
                  }
                  placeholder="https://example.com"
                />
              </div>

              <button className="submit-button" type="submit">
                {editingId ? <Pencil size={17} /> : <Plus size={17} />}
                {editingId ? "Save Changes" : "Publish to the Museum"}
                <ArrowUpRight size={17} />
              </button>

              <p className="form-footnote">
                Your contribution is stored locally and shared
                with connected visitors through the P2P network.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;