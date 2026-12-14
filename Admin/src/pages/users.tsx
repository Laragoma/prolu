
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  ShieldAlert,
  Eye,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  CalendarDays,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

import "../styles/users.css";
import { deleteItem, getJson } from "../api";

type UserStatus = "Active" | "Inactive" | "Blocked";

interface ApiUser {
  userId: number;
  name: string;
  email: string;
  phone: string;
  location: string;
  joined: string;
  vehicle: string;
}

interface EVUser extends ApiUser {
  id: string;
  status: UserStatus;
}

export default function UserManagement() {
  const [users, setUsers] = useState<EVUser[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<EVUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getJson<ApiUser[]>("/admin/users")
      .then((rows) =>
        setUsers(
          rows.map((u) => ({
            ...u,
            id: `EVU${String(u.userId).padStart(3, "0")}`,
            // Blocking is not built yet, so every account is active.
            status: "Active",
          }))
        )
      )
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const pageSize = 5;

  const stats = {
    total: users.length,
    active: users.filter((user) => user.status === "Active").length,
    inactive: users.filter((user) => user.status === "Inactive").length,
    blocked: users.filter((user) => user.status === "Blocked").length,
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        user.name.toLowerCase().includes(searchValue) ||
        user.email.toLowerCase().includes(searchValue) ||
        user.phone.toLowerCase().includes(searchValue) ||
        user.id.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [users, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const openView = (user: EVUser) => setSelectedUser(user);

  const handleDelete = async (user: EVUser) => {
    if (!window.confirm(`Delete user ${user.name}?`)) return;

    try {
      await deleteItem(`/admin/users/${user.userId}`);
      setUsers((previous) => previous.filter((u) => u.userId !== user.userId));
      setCurrentPage(1);
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const closeModal = () => setSelectedUser(null);

  const changeSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const changeFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="ev-users-page">
      {/* Page heading */}
      <div className="ev-users-heading">
        <div>
          <p className="ev-users-breadcrumb">
            Platform Management <span>/</span> Users
          </p>
          <h1>User Management</h1>
          <p className="ev-users-subtitle">
            Manage and monitor registered EVConnect users.
          </p>
        </div>

        <div className="ev-users-heading-icon">
          <Users size={25} />
        </div>
      </div>

      {/* Sample data notice */}
      <div className="ev-users-demo-notice">
        <span />
        {loading ? "Loading users..." : error || "Showing registered users."}
      </div>

      {/* Statistics */}
      <div className="ev-users-stats">
        <div className="ev-user-stat-card">
          <div className="ev-user-stat-icon green">
            <Users size={21} />
          </div>
          <div>
            <p>Total Users</p>
            <h2>{stats.total.toLocaleString("en-IN")}</h2>
            <span>Registered accounts</span>
          </div>
        </div>

        <div className="ev-user-stat-card">
          <div className="ev-user-stat-icon blue">
            <UserCheck size={21} />
          </div>
          <div>
            <p>Active Users</p>
            <h2>{stats.active.toLocaleString("en-IN")}</h2>
            <span>Active accounts</span>
          </div>
        </div>

        <div className="ev-user-stat-card">
          <div className="ev-user-stat-icon orange">
            <UserX size={21} />
          </div>
          <div>
            <p>Inactive Users</p>
            <h2>{stats.inactive.toLocaleString("en-IN")}</h2>
            <span>Inactive accounts</span>
          </div>
        </div>

        <div className="ev-user-stat-card">
          <div className="ev-user-stat-icon red">
            <ShieldAlert size={21} />
          </div>
          <div>
            <p>Blocked Users</p>
            <h2>{stats.blocked.toLocaleString("en-IN")}</h2>
            <span>Restricted accounts</span>
          </div>
        </div>
      </div>

      {/* User table panel */}
      <div className="ev-users-panel">
        <div className="ev-users-panel-heading">
          <div>
            <h2>Registered Users</h2>
            <p>View and manage EVConnect user accounts.</p>
          </div>

          <span className="ev-users-count">
            {filteredUsers.length} users found
          </span>
        </div>

        {/* Search and filters */}
        <div className="ev-users-toolbar">
          <div className="ev-users-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search by name, email, phone or ID..."
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
            />
          </div>

          <div className="ev-users-filter">
            <Filter size={17} />
            <select
              value={statusFilter}
              onChange={(event) => changeFilter(event.target.value)}
              aria-label="Filter by account status"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="ev-users-table-wrapper">
          <table className="ev-users-table">
            <thead>
              <tr>
                <th>USER</th>
                <th>CONTACT</th>
                <th>LOCATION</th>
                <th>JOINED DATE</th>
                <th>VEHICLE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {paginatedUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="ev-user-identity">
                      <div className="ev-user-avatar">
                        {user.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div>
                        <strong>{user.name}</strong>
                        <span>{user.id}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="ev-user-contact">
                      <span>{user.email}</span>
                      <span>{user.phone}</span>
                    </div>
                  </td>

                  <td>{user.location}</td>
                  <td>{formatDate(user.joined)}</td>
                  <td>
                    {user.vehicle || "-"}
                  </td>

                  <td>
                    <span
                      className={`ev-user-status ${user.status.toLowerCase()}`}
                    >
                      <span />
                      {user.status}
                    </span>
                  </td>

                  <td>
                    <div className="ev-user-actions">
                      <button
                        title="View user"
                        aria-label={`View ${user.name}`}
                        onClick={() => openView(user)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Delete user"
                        aria-label={`Delete ${user.name}`}
                        className="block"
                        onClick={() => handleDelete(user)}
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </td>
                </tr>
              ))}

              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="ev-users-empty">
                      <Users size={30} />
                      <strong>No users found</strong>
                      <span>Try changing your search or status filter.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="ev-users-pagination">
          <span>
            Showing{" "}
            {filteredUsers.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}
            {" - "}
            {Math.min(currentPage * pageSize, filteredUsers.length)} of{" "}
            {filteredUsers.length} users
          </span>

          <div>
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* View / Edit modal */}
      {selectedUser && (
        <div className="ev-user-modal-overlay" onClick={closeModal}>
          <div
            className="ev-user-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="ev-user-modal-header">
              <div>
                <p>USER DETAILS</p>
                <h2>User Information</h2>
              </div>

              <button onClick={closeModal} aria-label="Close dialog">
                <X size={20} />
              </button>
            </div>

              <div className="ev-user-details">
                <div className="ev-user-details-profile">
                  <div className="ev-user-avatar large">
                    {selectedUser.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <h3>{selectedUser.name}</h3>
                    <span>{selectedUser.id}</span>
                  </div>
                  <span
                    className={`ev-user-status ${selectedUser.status.toLowerCase()}`}
                  >
                    <span />
                    {selectedUser.status}
                  </span>
                </div>

                <div className="ev-user-detail-grid">
                  <div>
                    <span><Mail size={15} /> Email Address</span>
                    <strong>{selectedUser.email}</strong>
                  </div>
                  <div>
                    <span><Phone size={15} /> Phone Number</span>
                    <strong>{selectedUser.phone}</strong>
                  </div>
                  <div>
                    <span><MapPin size={15} /> Location</span>
                    <strong>{selectedUser.location}</strong>
                  </div>
                  <div>
                    <span><CalendarDays size={15} /> Registration Date</span>
                    <strong>{formatDate(selectedUser.joined)}</strong>
                  </div>
                  <div>
                    <span>Vehicle</span>
                    <strong>{selectedUser.vehicle || "-"}</strong>
                  </div>
                </div>

                <div className="ev-user-modal-footer">
                  <button className="ev-user-secondary-btn" onClick={closeModal}>
                    Close
                  </button>
                </div>
              </div>
          </div>
        </div>
      )}
    </div>
  );
}
