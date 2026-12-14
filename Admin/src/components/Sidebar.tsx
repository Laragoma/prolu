
import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  CarFront,
  MapPin,
  CalendarCheck,
  Zap,
  Wallet,
  ChartNoAxesCombined,
  Headset,
  Bell,
  Settings,
  ClipboardList,
  X,
} from "lucide-react";

import "../styles/admin_dashboard.css";

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "PLATFORM MANAGEMENT",
    items: [
      { label: "Users", path: "/users", icon: Users },
      { label: "Suppliers", path: "/suppliers", icon: Building2 },
      { label: "Drivers", path: "/driver", icon: CarFront },
      { label: "Charging Stations", path: "/stations", icon: MapPin },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { label: "Bookings", path: "/bookings", icon: CalendarCheck },
      { label: "Charging Sessions", path: "/sessions", icon: Zap },
      { label: "Payments", path: "/payments", icon: Wallet },
      { label: "Complaints & Support", path: "/support", icon: Headset },
    ],
  },
  {
    title: "BUSINESS & INSIGHTS",
    items: [
      { label: "Analytics & Reports", path: "/analytics", icon: ChartNoAxesCombined },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Notifications", path: "/notifications", icon: Bell },
      { label: "Activity Logs", path: "/activity-logs", icon: ClipboardList },
      { label: "Admin Settings", path: "/settings", icon: Settings },
    ],
  },
];

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div className="ev-sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`ev-admin-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="ev-sidebar-brand">
          <div className="ev-brand-icon">
            <Zap size={25} fill="currentColor" />
          </div>

          <div>
            <h2>EV<span>Connect</span></h2>
            <p>ADMIN PORTAL</p>
          </div>

          <button
            className="ev-sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={21} />
          </button>
        </div>

        <nav className="ev-sidebar-nav">
          {menuGroups.map((group) => (
            <div className="ev-menu-group" key={group.title}>
              <p className="ev-menu-heading">{group.title}</p>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `ev-nav-link ${isActive ? "active" : ""}`
                    }
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="ev-sidebar-footer">
          <div className="ev-sidebar-status">
            <span className="ev-status-dot" />
            <span>Platform systems</span>
            <strong>Online</strong>
          </div>
          <p>EVConnect Admin v1.0</p>
        </div>
      </aside>
    </>
  );
}