import { useMemo, useState } from "react";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  Calendar,
  Filter,
  Search,
} from "lucide-react";
import "../styles/notifications.css";

interface AdminNotification {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  isRead: boolean;
}

// Placeholder demo data until backend Admin notifications API is connected
const MOCK_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "NTF-101",
    title: "New Supplier Onboarding Request",
    description:
      "GreenGrid Energy submitted station documents and bank details for Hyderabad Jubilee Hills hub.",
    date: "2026-12-13",
    time: "03:45 PM",
    isRead: false,
  },
  {
    id: "NTF-102",
    title: "High Charger Utilization Alert",
    description:
      "Hitech City Fast Charging Bay #2 reached 92% session occupancy over the last 3 hours.",
    date: "2026-12-13",
    time: "01:20 PM",
    isRead: false,
  },
  {
    id: "NTF-103",
    title: "Payout Batch Processed",
    description:
      "Weekly supplier payout batch #PAY-884 completed without settlement errors.",
    date: "2026-12-12",
    time: "06:10 PM",
    isRead: true,
  },
  {
    id: "NTF-104",
    title: "User Support Ticket Escalated",
    description:
      "Booking #B-44102 refund request was flagged for admin review after session interruption.",
    date: "2026-12-12",
    time: "11:05 AM",
    isRead: false,
  },
  {
    id: "NTF-105",
    title: "Scheduled Maintenance Window Completed",
    description:
      "Telemetry ingestion workers updated and verified across all active charging stations.",
    date: "2026-12-11",
    time: "09:30 PM",
    isRead: true,
  },
];

type ReadFilter = "all" | "unread" | "read";

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState<AdminNotification[]>(MOCK_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");

  const totalCount = notifications.length;
  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );
  const readCount = totalCount - unreadCount;

  const filteredNotifications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((item) => {
      if (readFilter === "unread" && item.isRead) return false;
      if (readFilter === "read" && !item.isRead) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [notifications, searchQuery, readFilter]);

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  };

  return (
    <div className="ev-notif-page">
      <div className="ev-notif-heading">
        <div>
          <p className="ev-notif-breadcrumb">
            Admin <span>/</span> System <span>/</span> Notifications
          </p>
          <h1>Notifications</h1>
          <p className="ev-notif-subtitle">
            Monitor platform alerts, supplier approvals, and operational updates.
          </p>
        </div>

        <div className="ev-notif-heading-actions">
          <button
            type="button"
            className="ev-notif-mark-all-btn"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={16} />
            Mark All as Read
          </button>

          <div className="ev-notif-heading-icon">
            <Bell size={22} />
          </div>
        </div>
      </div>

      <div className="ev-notif-demo-notice">
        <span />
        <span>
          Mock / Demo Data: Displaying sample notification items until backend
          notification endpoints are connected.
        </span>
      </div>

      <div className="ev-notif-stats">
        <div className="ev-notif-stat-card">
          <div className="ev-notif-stat-icon green">
            <Bell size={20} />
          </div>
          <div>
            <p>Total Notifications</p>
            <h2>{totalCount}</h2>
            <span>All system alerts</span>
          </div>
        </div>

        <div className="ev-notif-stat-card">
          <div className="ev-notif-stat-icon orange">
            <Clock size={20} />
          </div>
          <div>
            <p>Unread</p>
            <h2>{unreadCount}</h2>
            <span>Requires attention</span>
          </div>
        </div>

        <div className="ev-notif-stat-card">
          <div className="ev-notif-stat-icon blue">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p>Read</p>
            <h2>{readCount}</h2>
            <span>Acknowledged alerts</span>
          </div>
        </div>
      </div>

      <div className="ev-notif-panel">
        <div className="ev-notif-panel-heading">
          <div>
            <h2>Notification Feed</h2>
            <p>Filter by read status or search by title and description.</p>
          </div>
          <span className="ev-notif-count">
            {filteredNotifications.length} shown
          </span>
        </div>

        <div className="ev-notif-toolbar">
          <div className="ev-notif-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search notifications by title, description, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="ev-notif-filter">
            <Filter size={15} />
            <select
              aria-label="Filter notifications by status"
              value={readFilter}
              onChange={(e) => setReadFilter(e.target.value as ReadFilter)}
            >
              <option value="all">All Status</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </div>
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="ev-notif-empty">
            <Bell size={24} />
            <strong>No notifications found</strong>
            <span>
              Try adjusting your search query or status filter to see alerts.
            </span>
          </div>
        ) : (
          <div className="ev-notif-list">
            {filteredNotifications.map((item) => (
              <div
                key={item.id}
                className={`ev-notif-card ${item.isRead ? "read" : "unread"}`}
              >
                <div className="ev-notif-card-main">
                  <span className="ev-notif-indicator" />
                  <div className="ev-notif-card-body">
                    <div className="ev-notif-card-top">
                      <h3>{item.title}</h3>
                      <span
                        className={`ev-notif-badge ${
                          item.isRead ? "read" : "unread"
                        }`}
                      >
                        <span />
                        {item.isRead ? "Read" : "Unread"}
                      </span>
                    </div>

                    <p className="ev-notif-desc">{item.description}</p>

                    <div className="ev-notif-meta">
                      <span>
                        <Calendar size={13} />
                        {item.date}
                      </span>
                      <span>
                        <Clock size={13} />
                        {item.time}
                      </span>
                      <span>ID: {item.id}</span>
                    </div>
                  </div>
                </div>

                <div className="ev-notif-card-actions">
                  {!item.isRead ? (
                    <button
                      type="button"
                      className="ev-notif-read-btn"
                      onClick={() => handleMarkAsRead(item.id)}
                    >
                      <CheckCircle2 size={14} />
                      Mark as Read
                    </button>
                  ) : (
                    <span className="ev-notif-read-label">
                      <CheckCircle2 size={14} />
                      Read
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}