
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  UserRound,
  LogOut,
} from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
const navigate = useNavigate();

const handleLogout = () => {
  localStorage.removeItem("evconnect_admin_logged_in");
  sessionStorage.removeItem("evconnect_admin_logged_in");

  setProfileOpen(false);
  navigate("/", { replace: true });
};
  return (
    <header className="ev-admin-header">
      <div className="ev-header-left">
        <button
          className="ev-menu-toggle"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={23} />
        </button>

        <div className="ev-header-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search users, stations, bookings..."
            aria-label="Search dashboard"
          />
          <span className="ev-search-shortcut">⌘ K</span>
        </div>
      </div>

      <div className="ev-header-actions">
        <button
          className="ev-header-icon"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={20} />
          <span className="ev-notification-dot" />
        </button>

        <div className="ev-header-divider" />

        <div className="ev-profile-container">
  <div className="ev-admin-profile">
    <div className="ev-profile-avatar">
      <UserRound size={19} />
    </div>

    <div className="ev-profile-info">
      <strong>Administrator</strong>
      <span>Super Admin</span>
    </div>

    <button
      type="button"
      className="ev-profile-chevron"
      onClick={() => setProfileOpen(!profileOpen)}
      aria-label="Toggle admin menu"
    >
      <ChevronDown size={17} />
    </button>
  </div>

  {profileOpen && (
    <>
      <div
        className="ev-profile-dismiss"
        onClick={() => setProfileOpen(false)}
      />

      <div className="ev-profile-dropdown">
        <button
          type="button"
          onClick={handleLogout}
          className="ev-dropdown-item ev-logout-item"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </>
  )}
</div>
      </div>
    </header>
  );
}
