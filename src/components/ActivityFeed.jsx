import { useEffect, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  Clock,
  Activity,
  Sparkles,
  Radio,
} from "lucide-react";

import { activities } from "../p2p/yjs";

import "./ActivityFeed.css";

function getRelativeTime(timestamp) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 10) return "Just now";
  if (seconds < 60) return `${seconds} seconds ago`;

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

  return date.toLocaleDateString();
}

function getActivityDetails(activity) {
  switch (activity.type) {
    case "added":
      return {
        icon: Plus,
        label: "New discovery",
        description: "added a discovery",
        className: "activity-added",
      };

    case "updated":
      return {
        icon: Pencil,
        label: "Updated discovery",
        description: "updated a discovery",
        className: "activity-updated",
      };

    case "deleted":
      return {
        icon: Trash2,
        label: "Removed discovery",
        description: "removed a discovery",
        className: "activity-deleted",
      };

    default:
      return {
        icon: Activity,
        label: "Museum activity",
        description: "performed an action",
        className: "",
      };
  }
}

export default function ActivityFeed() {
  const [entries, setEntries] = useState([]);
  const [timeVersion, setTimeVersion] = useState(0);

  useEffect(() => {
    const updateActivities = () => {
      const latest = activities
        .toArray()
        .filter((item) => item && item.id)
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() -
            new Date(a.timestamp).getTime()
        )
        .slice(0, 20);

      setEntries(latest);
    };

    activities.observe(updateActivities);
    updateActivities();

    return () => {
      activities.unobserve(updateActivities);
    };
  }, []);

  // Refresh relative timestamps periodically.
  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeVersion((value) => value + 1);
    }, 30000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="activity-section" id="activity">
      <div className="activity-heading">
        <div>
          <span className="activity-eyebrow">
            <Radio size={15} />
            COMMUNITY IN REAL TIME
          </span>

          <h2>
            The <span>Living Activity</span> Feed
          </h2>

          <p>
            Discover what's happening across the museum.
            Every contribution becomes part of our shared history.
          </p>
        </div>

        <div className="activity-live-status">
          <span className="activity-live-dot" />
          LIVE UPDATES
        </div>
      </div>

      <div className="activity-panel">
        <div className="activity-panel-header">
          <div className="activity-panel-title">
            <div className="activity-title-icon">
              <Activity size={19} />
            </div>

            <div>
              <h3>Recent community activity</h3>
              <p>Latest actions recorded in the museum</p>
            </div>
          </div>

          <span className="activity-count">
            {entries.length} / 20
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="activity-empty">
            <div className="activity-empty-icon">
              <Sparkles size={25} />
            </div>

            <h3>The museum is waiting for its next story.</h3>

            <p>
              When someone adds, updates, or removes a discovery,
              the activity will appear here.
            </p>
          </div>
        ) : (
          <div className="activity-list">
            {entries.map((entry) => {
              const details = getActivityDetails(entry);
              const Icon = details.icon;

              return (
                <article className="activity-item" key={entry.id}>
                  <div
                    className={`activity-item-icon ${details.className}`}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="activity-item-content">
                    <div className="activity-item-top">
                      <span className="activity-action-label">
                        {details.label}
                      </span>

                      <span className="activity-time">
                        <Clock size={12} />
                        {getRelativeTime(entry.timestamp)}
                      </span>
                    </div>

                    <p>
                      <strong>
                        {entry.contributor || "A visitor"}
                      </strong>{" "}
                      {details.description}{" "}
                      <span className="activity-discovery-title">
                        "{entry.discoveryTitle}"
                      </span>
                    </p>

                    <div className="activity-item-meta">
                      {entry.category && (
                        <span>{entry.category}</span>
                      )}

                      {entry.year && (
                        <span>{entry.year}</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="activity-panel-footer">
          <span>
            <span className="activity-footer-dot" />
            Synchronized through the shared museum network
          </span>

          <span>Powered by Yjs</span>
        </div>
      </div>
    </section>
  );
}