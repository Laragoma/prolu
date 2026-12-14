
import React, { useMemo, useState } from "react";
import "../styles/admin-booking.css";

type Module = "All" | "Users" | "Suppliers" | "Approvals";
type BookingStatus = "Confirmed" | "Pending" | "Completed" | "Cancelled";
type BookingKind = "User" | "Supplier";
type StationStatus = "Running" | "Offline" | "Maintenance";
type ApprovalStatus = "Pending" | "Approved" | "Rejected";

type Booking = {
  id: string;
  kind: BookingKind;
  customer: string;
  supplier: string;
  station: string;
  location: string;
  date: string;
  time: string;
  duration: string;
  charger: string;
  energy: string;
  status: BookingStatus;
};

type Station = {
  id: string;
  name: string;
  supplier: string;
  location: string;
  chargers: number;
  status: StationStatus;
};

type StationRequest = {
  id: string;
  station: string;
  supplier: string;
  contact: string;
  email: string;
  location: string;
  chargers: number;
  chargerTypes: string;
  capacity: string;
  submitted: string;
  status: ApprovalStatus;
  rejectionReason?: string;
  licenseFileUrl?: string;
};

const dateKey = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const prettyDate = (value: string) => {
  if (!value) return "—";

  return new Date(value + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const slug = (value: string) =>
  value.toLowerCase().replace(/\s+/g, "-");

const bookingSeed: Booking[] = [
  {
    id: "BK-1028",
    kind: "User",
    customer: "Arjun Kumar",
    supplier: "Green Energy Ltd.",
    station: "Kondapur EV Point",
    location: "Kondapur, Hyderabad",
    date: dateKey(0),
    time: "10:30 AM – 11:30 AM",
    duration: "1 Hour",
    charger: "DC Fast Charger",
    energy: "30 kWh",
    status: "Confirmed",
  },
  {
    id: "ST-2041",
    kind: "Supplier",
    customer: "—",
    supplier: "GreenVolt Charging",
    station: "Madhapur Fast Charge",
    location: "Madhapur, Hyderabad",
    date: dateKey(0),
    time: "12:00 PM – 01:00 PM",
    duration: "1 Hour",
    charger: "6 Chargers",
    energy: "180 kW",
    status: "Pending",
  },
  {
    id: "BK-1029",
    kind: "User",
    customer: "Priya Sharma",
    supplier: "EV Power Pvt. Ltd.",
    station: "EV Power Hub",
    location: "Banjara Hills, Hyderabad",
    date: dateKey(-1),
    time: "09:00 AM – 10:00 AM",
    duration: "1 Hour",
    charger: "AC Type 2",
    energy: "7.4 kWh",
    status: "Cancelled",
  },
  {
    id: "BK-1031",
    kind: "User",
    customer: "Sneha Rao",
    supplier: "ABC Mobility",
    station: "ABC Charging Hub",
    location: "Gachibowli, Hyderabad",
    date: dateKey(0),
    time: "11:00 AM – 12:00 PM",
    duration: "1 Hour",
    charger: "DC Fast Charger",
    energy: "60 kWh",
    status: "Completed",
  },
  {
    id: "ST-2042",
    kind: "Supplier",
    customer: "—",
    supplier: "Green Energy Ltd.",
    station: "Kondapur EV Point",
    location: "Kondapur, Hyderabad",
    date: dateKey(1),
    time: "02:00 PM – 03:00 PM",
    duration: "1 Hour",
    charger: "8 Chargers",
    energy: "240 kW",
    status: "Confirmed",
  },
  {
    id: "ST-2043",
    kind: "Supplier",
    customer: "—",
    supplier: "ABC Energy",
    station: "ABC Charging Hub",
    location: "Gachibowli, Hyderabad",
    date: dateKey(2),
    time: "06:00 PM – 07:00 PM",
    duration: "1 Hour",
    charger: "4 Chargers",
    energy: "120 kW",
    status: "Completed",
  },
];

const stationSeed: Station[] = [
  {
    id: "CS-001",
    name: "Kondapur EV Point",
    supplier: "Green Energy Ltd.",
    location: "Kondapur, Hyderabad",
    chargers: 8,
    status: "Running",
  },
  {
    id: "CS-002",
    name: "Madhapur Fast Charge",
    supplier: "GreenVolt Charging",
    location: "Madhapur, Hyderabad",
    chargers: 6,
    status: "Running",
  },
  {
    id: "CS-003",
    name: "EV Power Hub",
    supplier: "EV Power Pvt. Ltd.",
    location: "Banjara Hills, Hyderabad",
    chargers: 4,
    status: "Offline",
  },
  {
    id: "CS-004",
    name: "ABC Charging Hub",
    supplier: "ABC Energy",
    location: "Gachibowli, Hyderabad",
    chargers: 4,
    status: "Maintenance",
  },
];

const requestSeed: StationRequest[] = [
  {
    id: "NEW-301",
    station: "GreenVolt Station",
    supplier: "Green Energy Ltd.",
    contact: "+91 90000 11122",
    email: "operations@greenenergy.example",
    location: "Madhapur, Hyderabad",
    chargers: 6,
    chargerTypes: "DC Fast Charger",
    capacity: "180 kW",
    submitted: "07 Dec 2026",
    status: "Pending",
  },
  {
    id: "NEW-302",
    station: "CityCharge Hub",
    supplier: "City Energy Solutions",
    contact: "+91 90000 33344",
    email: "admin@cityenergy.example",
    location: "Kukatpally, Hyderabad",
    chargers: 4,
    chargerTypes: "AC Type 2",
    capacity: "120 kW",
    submitted: "06 Dec 2026",
    status: "Pending",
  },
  {
    id: "NEW-303",
    station: "EV Park Station",
    supplier: "EV Park Pvt. Ltd.",
    contact: "+91 90000 55566",
    email: "support@evpark.example",
    location: "Hitech City, Hyderabad",
    chargers: 8,
    chargerTypes: "DC Fast Charger",
    capacity: "240 kW",
    submitted: "05 Dec 2026",
    status: "Approved",
  },
  {
    id: "NEW-304",
    station: "PowerPoint Charging",
    supplier: "PowerPoint Energy",
    contact: "+91 90000 77788",
    email: "contact@powerpoint.example",
    location: "Gachibowli, Hyderabad",
    chargers: 4,
    chargerTypes: "AC Type 2",
    capacity: "120 kW",
    submitted: "04 Dec 2026",
    status: "Pending",
  },
  {
    id: "NEW-305",
    station: "Metro EV Station",
    supplier: "Metro Energy",
    contact: "+91 90000 99900",
    email: "admin@metroenergy.example",
    location: "Miyapur, Hyderabad",
    chargers: 6,
    chargerTypes: "DC Fast Charger",
    capacity: "180 kW",
    submitted: "03 Dec 2026",
    status: "Pending",
  },
];

const AdminBookings: React.FC = () => {
  const [bookings] = useState<Booking[]>(bookingSeed);
  const [stations] = useState<Station[]>(stationSeed);
  const [requests, setRequests] = useState<StationRequest[]>(requestSeed);

  const [activeModule, setActiveModule] = useState<Module>("All");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [statusSearch, setStatusSearch] = useState("");
  const [message, setMessage] = useState("");

  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const [selectedRequest, setSelectedRequest] =
    useState<StationRequest | null>(null);

  const [approvalReason, setApprovalReason] = useState("");

  const statusOptions =
    activeModule === "Approvals"
      ? ["Pending", "Approved", "Rejected"]
      : ["Confirmed", "Pending", "Completed", "Cancelled"];

  const filteredStatusOptions = statusOptions.filter((status) =>
    status.toLowerCase().includes(statusSearch.toLowerCase())
  );

  const selectStatus = (status: string) => {
    setStatusFilter(status);
    setStatusDropdownOpen(false);
    setStatusSearch("");
  };

  const pendingApprovals = requests.filter(
    (r) => r.status === "Pending"
  ).length;

  const userBookings = bookings.filter(
    (b) => b.kind === "User"
  );

  const supplierBookings = bookings.filter(
    (b) => b.kind === "Supplier"
  );

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const text =
        `${b.id} ${b.customer} ${b.station} ${b.supplier} ${b.location}`.toLowerCase();

      const kindMatches =
        activeModule === "Users"
          ? b.kind === "User"
          : activeModule === "Suppliers"
          ? b.kind === "Supplier"
          : true;

      return (
        kindMatches &&
        text.includes(search.toLowerCase()) &&
        (statusFilter === "All" || b.status === statusFilter)
      );
    });
  }, [bookings, activeModule, search, statusFilter]);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const text =
        `${r.id} ${r.station} ${r.supplier} ${r.location} ${r.email}`.toLowerCase();

      return (
        text.includes(search.toLowerCase()) &&
        (statusFilter === "All" || r.status === statusFilter)
      );
    });
  }, [requests, search, statusFilter]);

  const filteredStations = useMemo(() => {
    return stations.filter((s) => {
      const text =
        `${s.id} ${s.name} ${s.supplier} ${s.location}`.toLowerCase();

      return text.includes(search.toLowerCase());
    });
  }, [stations, search]);

  const navigateModule = (module: Module) => {
    setActiveModule(module);
    setSearch("");
    setStatusFilter("All");
    setStatusDropdownOpen(false);
    setStatusSearch("");
    setMessage("");
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setStatusDropdownOpen(false);
    setStatusSearch("");
  };

  const decideRequest = (
    id: string,
    next: "Approved" | "Rejected"
  ) => {
    setRequests((current) =>
      current.map((r) =>
        r.id === id
          ? {
              ...r,
              status: next,
              rejectionReason:
                next === "Rejected"
                  ? approvalReason.trim()
                  : undefined,
            }
          : r
      )
    );

    setSelectedRequest(null);
    setApprovalReason("");

    setMessage(
      `Station application ${id} ${next.toLowerCase()} successfully.`
    );
  };

  const downloadLicense = (request: StationRequest) => {
    if (request.licenseFileUrl) {
      const link = document.createElement("a");
      link.href = request.licenseFileUrl;
      link.download = "";
      link.target = "_blank";
      link.rel = "noreferrer";
      link.click();
      return;
    }

    const content = [
      "EVConnect - DEMO STATION LICENCE RECORD",
      `Application ID: ${request.id}`,
      `Station: ${request.station}`,
      `Supplier: ${request.supplier}`,
      `Location: ${request.location}`,
      `Capacity: ${request.capacity}`,
      "NOTICE: Demonstration record only. Connect the real uploaded licence before production.",
    ].join("\n");

    const url = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = `${request.id}-license-record.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const exportBookings = () => {
    const headers = [
      "Booking ID",
      "Type",
      "Customer",
      "Station",
      "Supplier",
      "Location",
      "Date",
      "Time",
      "Status",
    ];

    const rows = filteredBookings.map((b) => [
      b.id,
      b.kind,
      b.customer,
      b.station,
      b.supplier,
      b.location,
      b.date,
      b.time,
      b.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) =>
            `"${String(cell).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "evconnect-bookings.csv";
    link.click();

    URL.revokeObjectURL(url);
    setMessage("Booking records exported successfully.");
  };

  const exportRequests = () => {
    const headers = [
      "Application ID",
      "Station",
      "Supplier",
      "Location",
      "Chargers",
      "Capacity",
      "Submitted",
      "Status",
    ];

    const rows = filteredRequests.map((r) => [
      r.id,
      r.station,
      r.supplier,
      r.location,
      r.chargers,
      r.capacity,
      r.submitted,
      r.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) =>
            `"${String(cell).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "evconnect-station-approvals.csv";
    link.click();

    URL.revokeObjectURL(url);
    setMessage("Station approval records exported successfully.");
  };

  const openRequest = (request: StationRequest) => {
    setSelectedRequest(request);
    setApprovalReason(request.rejectionReason || "");
  };

  const moduleTitle = {
    All: "Bookings Overview",
    Users: "User Bookings",
    Suppliers: "Supplier Station Bookings",
    Approvals: "Station Approval Requests",
  }[activeModule];

  const renderTabs = () => (
    <nav className="ab-module-tabs" aria-label="Booking modules">
      <button
        type="button"
        className={activeModule === "All" ? "active" : ""}
        onClick={() => navigateModule("All")}
      >
        <span className="ab-tab-icon">♟</span>
        All Bookings
      </button>

      <button
        type="button"
        className={activeModule === "Users" ? "active" : ""}
        onClick={() => navigateModule("Users")}
      >
        <span className="ab-tab-icon">●</span>
        User Bookings
      </button>

      <button
        type="button"
        className={activeModule === "Suppliers" ? "active" : ""}
        onClick={() => navigateModule("Suppliers")}
      >
        <span className="ab-tab-icon">ϟ</span>
        Supplier Bookings
      </button>

      <button
        type="button"
        className={`ab-approval-tab ${
          activeModule === "Approvals" ? "active" : ""
        }`}
        onClick={() => navigateModule("Approvals")}
      >
        <span className="ab-tab-icon">⬟</span>
        Station Approvals
        <em>{pendingApprovals}</em>
      </button>
    </nav>
  );

  const renderBookingTable = () => (
    <div className="ab-table-wrap">
      <table className="ab-table">
        <thead>
          <tr>
            <th>
              {activeModule === "Suppliers" ? "STATION BOOKING ID" : "BOOKING ID"}
            </th>
            {activeModule !== "Suppliers" && <th>TYPE</th>}
            <th>
              {activeModule === "Suppliers" ? "STATION NAME" : "CUSTOMER / STATION"}
            </th>
            <th>SUPPLIER</th>
            <th>{activeModule === "Suppliers" ? "SCHEDULE" : "LOCATION"}</th>
            {activeModule !== "Suppliers" && <th>DATE & TIME</th>}
            <th>{activeModule === "Suppliers" ? "CAPACITY" : "STATUS"}</th>
            {activeModule === "Suppliers" && <th>STATUS</th>}
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          {filteredBookings.map((b) => (
            <tr key={b.id}>
              <td>
                <b className="ab-id">{b.id}</b>
              </td>

              {activeModule !== "Suppliers" && (
                <td>
                  <span className={`ab-type ${b.kind.toLowerCase()}`}>
                    {b.kind === "User" ? "● User" : "ϟ Station"}
                  </span>
                </td>
              )}

              <td>
                <b>
                  {activeModule === "Suppliers"
                    ? b.station
                    : b.kind === "User"
                    ? b.customer
                    : b.station}
                </b>
                {activeModule !== "Suppliers" && (
                  <small>{b.station}</small>
                )}
              </td>

              <td>{b.supplier}</td>

              {activeModule === "Suppliers" ? (
                <td>
                  {prettyDate(b.date)}
                  <small>{b.time}</small>
                </td>
              ) : (
                <td>{b.location}</td>
              )}

              {activeModule !== "Suppliers" && (
                <td>
                  {prettyDate(b.date)}
                  <small>{b.time}</small>
                </td>
              )}

              {activeModule === "Suppliers" ? (
                <td>{b.energy}</td>
              ) : null}

              <td>
                <span className={`ab-status ${slug(b.status)}`}>
                  {b.status}
                </span>
              </td>

              <td>
                <button
                  type="button"
                  className="ab-view"
                  onClick={() => setSelectedBooking(b)}
                >
                  View <span>→</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredBookings.length === 0 && (
        <div className="ab-empty">
          <span>⌕</span>
          <b>No booking records found</b>
          <p>Try changing your search or status filter.</p>
        </div>
      )}
    </div>
  );

  const renderApprovalTable = () => (
    <div className="ab-table-wrap">
      <table className="ab-table">
        <thead>
          <tr>
            <th>APPLICATION ID</th>
            <th>STATION / SUPPLIER</th>
            <th>LOCATION</th>
            <th>CHARGERS</th>
            <th>SUBMITTED</th>
            <th>STATUS</th>
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          {filteredRequests.map((r) => (
            <tr key={r.id}>
              <td>
                <b className="ab-id">{r.id}</b>
              </td>

              <td>
                <b>{r.station}</b>
                <small>{r.supplier}</small>
              </td>

              <td>{r.location}</td>

              <td>
                {r.chargers}
                <small>{r.capacity}</small>
              </td>

              <td>{r.submitted}</td>

              <td>
                <span className={`ab-status ${slug(r.status)}`}>
                  {r.status}
                </span>
              </td>

              <td>
                <button
                  type="button"
                  className="ab-view"
                  onClick={() => openRequest(r)}
                >
                  Review <span>→</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredRequests.length === 0 && (
        <div className="ab-empty">
          <span>⌕</span>
          <b>No station applications found</b>
          <p>Try changing your search or status filter.</p>
        </div>
      )}
    </div>
  );

  const renderRecentActivities = () => (
    <section className="ab-recent">
      <div className="ab-recent-heading">
        <div>
          <h3>Recent Activities</h3>
          <p>Latest user bookings, supplier schedules and station applications.</p>
        </div>

        <button
          type="button"
          className="ab-view-all"
          onClick={() => navigateModule("All")}
        >
          View All <span>→</span>
        </button>
      </div>

      <div className="ab-table-wrap">
        <table className="ab-table ab-recent-table">
          <thead>
            <tr>
              <th>BOOKING ID</th>
              <th>TYPE</th>
              <th>NAME / STATION</th>
              <th>LOCATION</th>
              <th>DATE & TIME</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>

          <tbody>
            {bookings.slice(0, 2).map((b) => (
              <tr key={b.id}>
                <td><b className="ab-id">{b.id}</b></td>
                <td>
                  <span className={`ab-type ${b.kind.toLowerCase()}`}>
                    {b.kind === "User" ? "● User" : "ϟ Station"}
                  </span>
                </td>
                <td>
                  <b>{b.kind === "User" ? b.customer : b.station}</b>
                </td>
                <td>{b.location}</td>
                <td>
                  {prettyDate(b.date)}
                  <small>{b.time.split("–")[0]}</small>
                </td>
                <td>
                  <span className={`ab-status ${slug(b.status)}`}>
                    {b.status}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="ab-view"
                    onClick={() => setSelectedBooking(b)}
                  >
                    View →
                  </button>
                </td>
              </tr>
            ))}

            {requests.slice(0, 1).map((r) => (
              <tr key={r.id}>
                <td><b className="ab-id">{r.id}</b></td>
                <td>
                  <span className="ab-type approval">⬟ Approval</span>
                </td>
                <td>
                  <b>{r.station}</b>
                </td>
                <td>{r.location}</td>
                <td>{r.submitted}</td>
                <td>
                  <span className={`ab-status ${slug(r.status)}`}>
                    {r.status}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="ab-view"
                    onClick={() => openRequest(r)}
                  >
                    View →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="admin-bookings-page">
      <header className="ab-topbar">
        <div className="ab-brand-title">
          <h2>Bookings Management</h2>
          <p>Manage user bookings, supplier station bookings and station approvals</p>
        </div>
      </header>

      <main className="ab-main">
        <div className="ab-breadcrumb">
          EVCONNECT <span>/</span> ADMIN <span>/</span> BOOKINGS
        </div>

        <div className="ab-page-heading">
          <div>
            <h1>{moduleTitle}</h1>
            {activeModule !== "All" && (
              <p>
                {activeModule === "Users" &&
                  "View and manage customer charging reservations."}
                {activeModule === "Suppliers" &&
                  "Manage supplier station bookings, schedules and charging capacity."}
                {activeModule === "Approvals" &&
                  "Verify supplier information and review new station applications."}
              </p>
            )}
          </div>

          {activeModule !== "Approvals" && (
            <button
              type="button"
              className="ab-primary-button"
              onClick={exportBookings}
            >
              <span>⇩</span> Export Bookings
            </button>
          )}

          {activeModule === "Approvals" && (
            <button
              type="button"
              className="ab-primary-button"
              onClick={exportRequests}
            >
              <span>⇩</span> Export Approvals
            </button>
          )}
        </div>

        {message && (
          <div className="ab-message">
            <span>✓</span>
            {message}
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        {activeModule === "All" && (
          <section className="ab-overview-grid">
            <button
              type="button"
              className="ab-overview-card green"
              onClick={() => navigateModule("All")}
            >
              <span className="ab-overview-icon">▦</span>
              <span className="ab-overview-copy">
                <small>Total Bookings</small>
                <strong>{bookings.length}</strong>
                <em>User + Supplier</em>
              </span>
            </button>

            <button
              type="button"
              className="ab-overview-card blue"
              onClick={() => navigateModule("Users")}
            >
              <span className="ab-overview-icon">♟</span>
              <span className="ab-overview-copy">
                <small>User Bookings</small>
                <strong>{userBookings.length}</strong>
                <em>Customers</em>
              </span>
            </button>

            <button
              type="button"
              className="ab-overview-card purple"
              onClick={() => navigateModule("Suppliers")}
            >
              <span className="ab-overview-icon">ϟ</span>
              <span className="ab-overview-copy">
                <small>Station Bookings</small>
                <strong>{supplierBookings.length}</strong>
                <em>Supplier Stations</em>
              </span>
            </button>

            <button
              type="button"
              className="ab-overview-card amber"
              onClick={() => navigateModule("Approvals")}
            >
              <span className="ab-overview-icon">⬟</span>
              <span className="ab-overview-copy">
                <small>Station Pending Approvals</small>
                <strong>{pendingApprovals}</strong>
                <em>New Stations</em>
              </span>
            </button>
          </section>
        )}

        {/* SEARCH AND FILTER */}

        <section className="ab-controls">
          <div className="ab-search-box">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeModule === "Suppliers"
                  ? "Search station, supplier..."
                  : activeModule === "Approvals"
                  ? "Search application ID, station, supplier..."
                  : "Search booking ID, user, station..."
              }
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          {/* CUSTOM SEARCHABLE STATUS DROPDOWN */}

          <div
            className="ab-status-dropdown"
            style={{
              position: "relative",
              minWidth: "168px",
              flex: "0 0 168px",
            }}
          >
            <button
              type="button"
              className="ab-status-dropdown-trigger"
              aria-label="Filter by status"
              aria-expanded={statusDropdownOpen}
              onClick={() => {
                setStatusDropdownOpen((open) => !open);
                setStatusSearch("");
              }}
              style={{
                width: "100%",
                minHeight: "46px",
                padding: "0 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
                background: "#ffffff",
                border: "1px solid #cbded4",
                borderRadius: "10px",
                color: "#29443a",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span>{statusFilter === "All" ? "All Status" : statusFilter}</span>
              <span
                style={{
                  fontSize: "12px",
                  transform: statusDropdownOpen ? "rotate(180deg)" : "none",
                }}
              >
                ▼
              </span>
            </button>

            {statusDropdownOpen && (
              <div
                className="ab-status-dropdown-menu"
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  left: 0,
                  width: "100%",
                  minWidth: "190px",
                  padding: "9px",
                  background: "#ffffff",
                  border: "1px solid #d5e4dc",
                  borderRadius: "10px",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.14)",
                  zIndex: 1000,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "0 10px",
                    border: "1px solid #cbded4",
                    borderRadius: "7px",
                    background: "#ffffff",
                    marginBottom: "7px",
                  }}
                >
                  <span style={{ color: "#82968b", fontSize: "17px" }}>
                    ⌕
                  </span>
                  <input
                    type="text"
                    autoFocus
                    value={statusSearch}
                    onChange={(e) => setStatusSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setStatusDropdownOpen(false);
                        setStatusSearch("");
                      }
                    }}
                    placeholder="Search status..."
                    aria-label="Search status options"
                    style={{
                      width: "100%",
                      minWidth: 0,
                      height: "36px",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      color: "#29443a",
                      fontSize: "13px",
                    }}
                  />
                </div>

                <div
                  style={{
                    maxHeight: "180px",
                    overflowY: "auto",
                  }}
                >
                  {filteredStatusOptions.length > 0 ? (
                    filteredStatusOptions.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => selectStatus(status)}
                        style={{
                          display: "block",
                          width: "100%",
                          padding: "9px 10px",
                          border: "none",
                          borderRadius: "6px",
                          background:
                            statusFilter === status ? "#e8f7ef" : "#ffffff",
                          color:
                            statusFilter === status ? "#008b55" : "#40574d",
                          fontSize: "13px",
                          fontWeight: statusFilter === status ? 700 : 500,
                          textAlign: "left",
                          cursor: "pointer",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#eef8f2";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background =
                            statusFilter === status ? "#e8f7ef" : "#ffffff";
                        }}
                      >
                        {status}
                      </button>
                    ))
                  ) : (
                    <p
                      style={{
                        padding: "8px 10px",
                        margin: 0,
                        color: "#87958e",
                        fontSize: "12px",
                        textAlign: "center",
                      }}
                    >
                      No status found
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="ab-reset"
            onClick={resetFilters}
          >
            ↻ Reset
          </button>
        </section>

        {renderTabs()}

        {activeModule === "All" && (
          <>
            {renderRecentActivities()}

            <section className="ab-panel">
              <div className="ab-panel-heading">
                <div>
                  <h2>All Booking Records</h2>
                  <p>All customer and supplier booking records.</p>
                </div>
                <span className="ab-record-count">
                  {filteredBookings.length} Records
                </span>
              </div>
              {renderBookingTable()}
              <footer className="ab-table-footer">
                <span>Showing {filteredBookings.length} booking records</span>
                <span>EVConnect Admin</span>
              </footer>
            </section>
          </>
        )}

        {activeModule === "Users" && (
          <section className="ab-panel">
            <div className="ab-panel-heading">
              <div>
                <h2>Customer Booking Records</h2>
                <p>Manage reservations submitted by EV users.</p>
              </div>
              <span className="ab-record-count">
                {filteredBookings.length} Records
              </span>
            </div>

            {renderBookingTable()}

            <footer className="ab-table-footer">
              <span>Customer reservations</span>
              <span>EVConnect Admin</span>
            </footer>
          </section>
        )}

        {activeModule === "Suppliers" && (
          <section className="ab-panel">
            <div className="ab-panel-heading">
              <div>
                <h2>Supplier Station Bookings</h2>
                <p>
                  View supplier charging station schedules and capacity.
                </p>
              </div>
              <span className="ab-record-count">
                {filteredBookings.length} Records
              </span>
            </div>

            {renderBookingTable()}

            <footer className="ab-table-footer">
              <span>Supplier station booking records</span>
              <span>EVConnect Admin</span>
            </footer>
          </section>
        )}

        {activeModule === "Approvals" && (
          <section className="ab-panel">
            <div className="ab-panel-heading">
              <div>
                <h2>New Station Verification</h2>
                <p>
                  Review supplier details and licence documents before approving a station.
                </p>
              </div>

              <span className="ab-status pending">
                {pendingApprovals} Pending
              </span>
            </div>

            {renderApprovalTable()}

            <footer className="ab-table-footer">
              <span>Station application and verification records</span>
              <span>EVConnect Admin</span>
            </footer>
          </section>
        )}

        {activeModule === "All" && (
          <section className="ab-station-summary">
            <div className="ab-station-summary-heading">
              <div>
                <h3>Charging Station Overview</h3>
                <p>Current station operating information.</p>
              </div>
              <span>{stations.length} Stations</span>
            </div>

            <div className="ab-station-mini-grid">
              <div>
                <span className="mini-icon">⌖</span>
                <span>
                  <small>Total Stations</small>
                  <b>{stations.length}</b>
                </span>
              </div>

              <div>
                <span className="mini-icon green-text">✓</span>
                <span>
                  <small>Running Stations</small>
                  <b>{stations.filter(s => s.status === "Running").length}</b>
                </span>
              </div>

              <div>
                <span className="mini-icon red-text">!</span>
                <span>
                  <small>Offline Stations</small>
                  <b>{stations.filter(s => s.status === "Offline").length}</b>
                </span>
              </div>

              <div>
                <span className="mini-icon amber-text">⚙</span>
                <span>
                  <small>Maintenance</small>
                  <b>{stations.filter(s => s.status === "Maintenance").length}</b>
                </span>
              </div>
            </div>

            <div className="ab-station-summary-footer">
              <span>Station operating status</span>
              <button
                type="button"
                onClick={() => {
                  setMessage("Station summary is based on demonstration data.");
                }}
              >
                View status
                <span>→</span>
              </button>
            </div>

            <div className="ab-station-list">
              {filteredStations.map((s) => (
                <div className="ab-station-row" key={s.id}>
                  <div>
                    <b>{s.name}</b>
                    <small>{s.id} · {s.location}</small>
                  </div>
                  <span className={`ab-status ${slug(s.status)}`}>
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="ab-page-footer">
          <span>EVConnect · Admin Dashboard</span>
          <span>Bookings Management</span>
        </footer>
      </main>

      {selectedBooking && (
        <div
          className="ab-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedBooking(null);
            }
          }}
        >
          <section
            className="ab-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
          >
            <div className="ab-modal-heading">
              <div>
                <small>
                  {selectedBooking.kind.toUpperCase()} BOOKING · {selectedBooking.id}
                </small>
                <h2 id="booking-modal-title">Booking Details</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="ab-detail-banner">
              <div>
                <b>
                  {selectedBooking.kind === "User"
                    ? selectedBooking.customer
                    : selectedBooking.station}
                </b>
                <small>{selectedBooking.supplier}</small>
              </div>

              <span className={`ab-status ${slug(selectedBooking.status)}`}>
                {selectedBooking.status}
              </span>
            </div>

            <div className="ab-detail-grid">
              <div><label>BOOKING TYPE</label><b>{selectedBooking.kind}</b></div>
              <div><label>BOOKING ID</label><b>{selectedBooking.id}</b></div>
              <div><label>CUSTOMER</label><b>{selectedBooking.customer}</b></div>
              <div><label>SUPPLIER</label><b>{selectedBooking.supplier}</b></div>
              <div><label>CHARGING STATION</label><b>{selectedBooking.station}</b></div>
              <div><label>LOCATION</label><b>{selectedBooking.location}</b></div>
              <div>
                <label>DATE & TIME</label>
                <b>{prettyDate(selectedBooking.date)} · {selectedBooking.time}</b>
              </div>
              <div><label>DURATION</label><b>{selectedBooking.duration}</b></div>
              <div><label>CHARGER</label><b>{selectedBooking.charger}</b></div>
              <div><label>ENERGY / CAPACITY</label><b>{selectedBooking.energy}</b></div>
            </div>

            <div className="ab-modal-actions">
              <button
                type="button"
                className="ab-close"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}

      {selectedRequest && (
        <div
          className="ab-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedRequest(null);
            }
          }}
        >
          <section
            className="ab-modal ab-approval-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="approval-modal-title"
          >
            <div className="ab-modal-heading">
              <div>
                <small>STATION APPLICATION · {selectedRequest.id}</small>
                <h2 id="approval-modal-title">Station Verification</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <p className="ab-review-note">
              Verify the supplier information and licence document before making an approval decision.
            </p>

            <div className="ab-detail-grid">
              <div><label>STATION NAME</label><b>{selectedRequest.station}</b></div>
              <div><label>SUPPLIER NAME</label><b>{selectedRequest.supplier}</b></div>
              <div><label>CONTACT NUMBER</label><b>{selectedRequest.contact}</b></div>
              <div><label>EMAIL</label><b>{selectedRequest.email}</b></div>
              <div><label>LOCATION</label><b>{selectedRequest.location}</b></div>
              <div><label>NUMBER OF CHARGERS</label><b>{selectedRequest.chargers}</b></div>
              <div><label>CHARGER TYPE</label><b>{selectedRequest.chargerTypes}</b></div>
              <div><label>TOTAL CAPACITY</label><b>{selectedRequest.capacity}</b></div>
              <div><label>SUBMITTED DATE</label><b>{selectedRequest.submitted}</b></div>
              <div>
                <label>APPLICATION STATUS</label>
                <b>
                  <span className={`ab-status ${slug(selectedRequest.status)}`}>
                    {selectedRequest.status}
                  </span>
                </b>
              </div>
            </div>

            <div className="ab-license-box">
              <div>
                <b>Business / Station Licence</b>
                <small>
                  {selectedRequest.licenseFileUrl
                    ? "Supplier-uploaded document available"
                    : "No uploaded licence attached. Demo record only."}
                </small>
              </div>

              <button
                type="button"
                className="ab-export"
                onClick={() => downloadLicense(selectedRequest)}
              >
                ⇩ Download Document
              </button>
            </div>

            {selectedRequest.status === "Pending" && (
              <div className="ab-rejection-field">
                <label htmlFor="approval-reason">
                  Rejection reason (required when rejecting)
                </label>

                <textarea
                  id="approval-reason"
                  value={approvalReason}
                  onChange={(e) => setApprovalReason(e.target.value)}
                  placeholder="Enter the reason for rejecting this application..."
                />
              </div>
            )}

            {selectedRequest.status === "Rejected" &&
              selectedRequest.rejectionReason && (
                <p className="ab-review-note">
                  Rejection reason: {selectedRequest.rejectionReason}
                </p>
              )}

            <div className="ab-modal-actions">
              {selectedRequest.status === "Pending" ? (
                <>
                  <button
                    type="button"
                    className="ab-reject"
                    onClick={() => {
                      if (!approvalReason.trim()) {
                        setMessage("Enter a rejection reason before rejecting this station.");
                        return;
                      }

                      decideRequest(selectedRequest.id, "Rejected");
                    }}
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    className="ab-approve"
                    onClick={() => decideRequest(selectedRequest.id, "Approved")}
                  >
                    ✓ Approve
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="ab-close"
                  onClick={() => setSelectedRequest(null)}
                >
                  Close
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
