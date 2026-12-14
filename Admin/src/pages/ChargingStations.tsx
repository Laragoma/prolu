
import React, { useMemo, useState } from "react";
import "../styles/ChargingStations.css";

type StationStatus = "Active" | "Inactive" | "Pending" | "Maintenance";

type Station = {
  id: string;
  name: string;
  supplier: string;
  location: string;
  city: string;
  address: string;
  chargers: number;
  power: number;
  connector: string;
  status: StationStatus;
  submittedDate: string;
  operatingHours: string;
};

type TabType = "All Stations" | "Supplier Stations" | "Station Approvals";
type StatCardFilter = "All" | "Active" | "Supplier" | "Pending";

const initialStations: Station[] = [
  {
    id: "ST-2041",
    name: "Madhapur Fast Charge",
    supplier: "GreenVolt Charging",
    location: "Madhapur, Hyderabad",
    city: "Hyderabad",
    address: "Madhapur Main Road, Hyderabad",
    chargers: 8,
    power: 180,
    connector: "CCS2, Type 2",
    status: "Active",
    submittedDate: "07 Dec 2026",
    operatingHours: "24 Hours",
  },
  {
    id: "ST-2042",
    name: "Kondapur EV Point",
    supplier: "Green Energy Ltd.",
    location: "Kondapur, Hyderabad",
    city: "Hyderabad",
    address: "Kondapur Main Road, Hyderabad",
    chargers: 6,
    power: 240,
    connector: "CCS2",
    status: "Active",
    submittedDate: "08 Dec 2026",
    operatingHours: "6 AM - 11 PM",
  },
  {
    id: "ST-2043",
    name: "ABC Charging Hub",
    supplier: "ABC Energy",
    location: "Gachibowli, Hyderabad",
    city: "Hyderabad",
    address: "Gachibowli Financial District",
    chargers: 4,
    power: 120,
    connector: "Type 2",
    status: "Maintenance",
    submittedDate: "08 Dec 2026",
    operatingHours: "24 Hours",
  },
  {
    id: "ST-2044",
    name: "GreenVolt Station",
    supplier: "GreenVolt Charging",
    location: "Hitech City, Hyderabad",
    city: "Hyderabad",
    address: "Hitech City Road, Hyderabad",
    chargers: 5,
    power: 150,
    connector: "CCS2, CHAdeMO",
    status: "Pending",
    submittedDate: "09 Dec 2026",
    operatingHours: "24 Hours",
  },
  {
    id: "ST-2045",
    name: "City EV Charging",
    supplier: "City Energy",
    location: "Kukatpally, Hyderabad",
    city: "Hyderabad",
    address: "Kukatpally Housing Board",
    chargers: 3,
    power: 60,
    connector: "Type 2",
    status: "Inactive",
    submittedDate: "09 Dec 2026",
    operatingHours: "7 AM - 10 PM",
  },
];

const emptyForm: Station = {
  id: "",
  name: "",
  supplier: "",
  location: "",
  city: "",
  address: "",
  chargers: 1,
  power: 60,
  connector: "CCS2",
  status: "Pending",
  submittedDate: new Date().toLocaleDateString("en-GB"),
  operatingHours: "24 Hours",
};

export default function ChargingStations() {
  const [stations, setStations] = useState<Station[]>(initialStations);
  const [activeTab, setActiveTab] = useState<TabType>("All Stations");
  const [search, setSearch] = useState("");

  // All Status remains visible until another status is selected.
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [statCardFilter, setStatCardFilter] = useState<StatCardFilter>("All");

  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [editingStation, setEditingStation] = useState<Station | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Station>(emptyForm);
  const [formError, setFormError] = useState("");

  const activeCount = stations.filter(s => s.status === "Active").length;
  const pendingCount = stations.filter(s => s.status === "Pending").length;
  const maintenanceCount = stations.filter(s => s.status === "Maintenance").length;
  const supplierCount = new Set(stations.map(s => s.supplier)).size;

  const filteredStations = useMemo(() => {
    return stations.filter(station => {
      const matchesSearch = [
        station.id,
        station.name,
        station.supplier,
        station.location,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All Status" ||
        statusFilter === "" ||
        station.status === statusFilter;

      const matchesTab =
        activeTab === "All Stations" ||
        (activeTab === "Supplier Stations" && station.supplier.trim() !== "") ||
        (activeTab === "Station Approvals" && station.status === "Pending");

      const matchesStatCard =
        statCardFilter === "All" ||
        (statCardFilter === "Active" && station.status === "Active") ||
        (statCardFilter === "Supplier" && station.supplier.trim() !== "") ||
        (statCardFilter === "Pending" && station.status === "Pending");

      return matchesSearch && matchesStatus && matchesTab && matchesStatCard;
    });
  }, [stations, search, statusFilter, activeTab, statCardFilter]);

  const openAddForm = () => {
    setEditingStation(null);
    setForm({
      ...emptyForm,
      id: `ST-${Date.now().toString().slice(-5)}`,
    });
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (station: Station) => {
    setEditingStation(station);
    setForm({ ...station });
    setFormError("");
    setSelectedStation(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingStation(null);
    setFormError("");
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]:
        name === "chargers" || name === "power"
          ? Number(value)
          : value,
    }));
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.supplier.trim() ||
      !form.address.trim() ||
      !form.city.trim()
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (form.chargers < 1 || form.power <= 0) {
      setFormError("Chargers and power capacity must be greater than zero.");
      return;
    }

    if (editingStation) {
      setStations(previous =>
        previous.map(station =>
          station.id === editingStation.id ? form : station
        )
      );
    } else {
      setStations(previous => [form, ...previous]);
    }

    closeForm();
  };

  const handleDelete = (station: Station) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${station.name}?`
    );

    if (!confirmed) return;

    setStations(previous =>
      previous.filter(item => item.id !== station.id)
    );

    setSelectedStation(null);
  };

  const updateStatus = (station: Station, newStatus: StationStatus) => {
    setStations(previous =>
      previous.map(item =>
        item.id === station.id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSelectedStation(null);
  };

  const exportStations = () => {
    const headers = [
      "Station ID",
      "Station Name",
      "Supplier",
      "Location",
      "Chargers",
      "Power",
      "Connector",
      "Status",
    ];

    const rows = filteredStations.map(station => [
      station.id,
      station.name,
      station.supplier,
      station.location,
      station.chargers,
      station.power,
      station.connector,
      station.status,
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "charging-stations.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleStatCardClick = (filter: StatCardFilter) => {
    setStatCardFilter(filter);
    setStatusFilter("All Status");
    setActiveTab("All Stations");
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All Status");
    setActiveTab("All Stations");
    setStatCardFilter("All");
  };

  const getStatusClass = (status: StationStatus) => {
    return `status-badge ${status.toLowerCase()}`;
  };

  return (
    <div className="stations-page">
      {/* HEADER */}
      <header className="stations-header">
        <div className="header-title">
          <h2>Charging Stations Management</h2>
          <p>
            Manage registered stations, supplier stations and station approvals
          </p>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>Super Admin</span>
          </div>
          <span className="profile-arrow">⌄</span>
        </div>
      </header>

      <main className="stations-content">
        {/* BREADCRUMB */}
        <div className="stations-breadcrumb">
          EVCONNECT <span>/</span> ADMIN <span>/</span> CHARGING STATIONS
        </div>

        {/* PAGE TITLE */}
        <div className="stations-heading">
          <div>
            <h1>Charging Stations Overview</h1>
            <p>Monitor and manage your charging station network.</p>
          </div>

          <button className="primary-btn" onClick={openAddForm}>
            <span>＋</span> Add New Station
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <section className="station-stats">
          <button
            type="button"
            className={`stat-card green-card ${statCardFilter === "All" ? "stat-card-selected" : ""}`}
            onClick={() => handleStatCardClick("All")}
            aria-pressed={statCardFilter === "All"}
            title="Show all charging stations"
          >
            <div className="stat-icon">▦</div>
            <div>
              <p>Total Stations</p>
              <h2>{stations.length}</h2>
              <span>Registered stations</span>
            </div>
          </button>

          <button
            type="button"
            className={`stat-card blue-card ${statCardFilter === "Active" ? "stat-card-selected" : ""}`}
            onClick={() => handleStatCardClick("Active")}
            aria-pressed={statCardFilter === "Active"}
            title="Show active charging stations"
          >
            <div className="stat-icon">✓</div>
            <div>
              <p>Active Stations</p>
              <h2>{activeCount}</h2>
              <span>Operational stations</span>
            </div>
          </button>

          <button
            type="button"
            className={`stat-card purple-card ${statCardFilter === "Supplier" ? "stat-card-selected" : ""}`}
            onClick={() => handleStatCardClick("Supplier")}
            aria-pressed={statCardFilter === "Supplier"}
            title="Show supplier charging stations"
          >
            <div className="stat-icon">ϟ</div>
            <div>
              <p>Supplier Stations</p>
              <h2>{supplierCount}</h2>
              <span>Registered suppliers</span>
            </div>
          </button>

          <button
            type="button"
            className={`stat-card orange-card ${statCardFilter === "Pending" ? "stat-card-selected" : ""}`}
            onClick={() => handleStatCardClick("Pending")}
            aria-pressed={statCardFilter === "Pending"}
            title="Show stations awaiting approval"
          >
            <div className="stat-icon">⬡</div>
            <div>
              <p>Pending Approvals</p>
              <h2>{pendingCount}</h2>
              <span>Awaiting review</span>
            </div>
          </button>
        </section>

        {/* EXTRA STATUS SUMMARY */}
        <div className="maintenance-summary">
          <span>
            <i className="dot active-dot" /> {activeCount} Active
          </span>
          <span>
            <i className="dot pending-dot" /> {pendingCount} Pending
          </span>
          <span>
            <i className="dot maintenance-dot" /> {maintenanceCount} Maintenance
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <section className="station-toolbar">
          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search Station ID, name, supplier..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* STATUS DROPDOWN */}
          <select
            className="status-select"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All Status" disabled hidden>
              All Status
            </option>
            <option value=""></option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Pending">Pending</option>
          </select>

          <button className="reset-btn" onClick={resetFilters}>
            Reset
          </button>

          <button className="export-btn" onClick={exportStations}>
            ↓ Export
          </button>
        </section>

        {/* TABS */}
        <section className="station-tabs">
          {(
            [
              "All Stations",
              "Supplier Stations",
              "Station Approvals",
            ] as TabType[]
          ).map(tab => (
            <button
              key={tab}
              className={`station-tab ${
                activeTab === tab ? "selected" : ""
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "All Stations" && "▣"}
              {tab === "Supplier Stations" && "ϟ"}
              {tab === "Station Approvals" && "⬡"}
              {tab}
              {tab === "Station Approvals" && (
                <span className="tab-count">{pendingCount}</span>
              )}
            </button>
          ))}
        </section>

        {/* TABLE */}
        <section className="station-table-section">
          <div className="table-heading">
            <div>
              <h2>
                {activeTab === "All Stations"
                  ? "All Charging Stations"
                  : activeTab}
              </h2>
              <p>Showing {filteredStations.length} station records</p>
            </div>
          </div>

          <div className="table-responsive">
            <table className="station-table">
              <thead>
                <tr>
                  <th>Station ID</th>
                  <th>Station Name</th>
                  <th>Supplier</th>
                  <th>Location</th>
                  <th>Chargers</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredStations.map(station => (
                  <tr key={station.id}>
                    <td className="station-id">{station.id}</td>
                    <td className="station-name">{station.name}</td>
                    <td>{station.supplier}</td>
                    <td>{station.location}</td>
                    <td>{station.chargers}</td>
                    <td>{station.power} kW</td>
                    <td>
                      <span className={getStatusClass(station.status)}>
                        {station.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="view-btn"
                        onClick={() => setSelectedStation(station)}
                      >
                        View →
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredStations.length === 0 && (
                  <tr>
                    <td colSpan={8} className="empty-state">
                      No charging stations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* MAINTENANCE INFORMATION */}
        <section className="bottom-info">
          <div>
            <h3>Station Network Status</h3>
            <p>
              {activeCount} stations are currently marked active and{" "}
              {maintenanceCount} require maintenance.
            </p>
          </div>
          <div className="network-icon">ϟ</div>
        </section>
      </main>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div className="modal-overlay">
          <div className="station-modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingStation ? "Edit Station" : "Add New Station"}
                </h2>
                <p>Enter the charging station information below.</p>
              </div>
              <button className="close-btn" onClick={closeForm}>×</button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-grid">
                <label>
                  Station Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                    placeholder="Enter station name"
                    required
                  />
                </label>

                <label>
                  Supplier Name *
                  <input
                    name="supplier"
                    value={form.supplier}
                    onChange={handleFormChange}
                    placeholder="Enter supplier name"
                    required
                  />
                </label>

                <label>
                  Address *
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleFormChange}
                    placeholder="Enter full address"
                    required
                  />
                </label>

                <label>
                  City *
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleFormChange}
                    placeholder="Enter city"
                    required
                  />
                </label>

                <label>
                  Number of Chargers *
                  <input
                    type="number"
                    name="chargers"
                    min="1"
                    value={form.chargers}
                    onChange={handleFormChange}
                    required
                  />
                </label>

                <label>
                  Power Capacity (kW) *
                  <input
                    type="number"
                    name="power"
                    min="1"
                    value={form.power}
                    onChange={handleFormChange}
                    required
                  />
                </label>

                <label>
                  Connector Type
                  <select
                    name="connector"
                    value={form.connector}
                    onChange={handleFormChange}
                  >
                    <option>CCS2</option>
                    <option>Type 2</option>
                    <option>CHAdeMO</option>
                    <option>CCS2, Type 2</option>
                    <option>CCS2, CHAdeMO</option>
                  </select>
                </label>

                <label>
                  Operating Hours
                  <select
                    name="operatingHours"
                    value={form.operatingHours}
                    onChange={handleFormChange}
                  >
                    <option>24 Hours</option>
                    <option>6 AM - 11 PM</option>
                    <option>7 AM - 10 PM</option>
                    <option>8 AM - 8 PM</option>
                  </select>
                </label>

                <label>
                  Station Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                  >
                    <option>Pending</option>
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Maintenance</option>
                  </select>
                </label>
              </div>

              {formError && (
                <p className="form-error">{formError}</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  {editingStation ? "Update Station" : "Save Station"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STATION DETAILS MODAL */}
      {selectedStation && (
        <div className="modal-overlay">
          <div className="station-modal details-modal">
            <div className="modal-header">
              <div>
                <h2>Station Details</h2>
                <p>Complete charging station information</p>
              </div>
              <button
                className="close-btn"
                onClick={() => setSelectedStation(null)}
              >
                ×
              </button>
            </div>

            <div className="details-title">
              <div className="details-icon">ϟ</div>
              <div>
                <h3>{selectedStation.name}</h3>
                <p>{selectedStation.id}</p>
              </div>
              <span className={getStatusClass(selectedStation.status)}>
                {selectedStation.status}
              </span>
            </div>

            <div className="details-grid">
              <div>
                <span>Supplier</span>
                <strong>{selectedStation.supplier}</strong>
              </div>
              <div>
                <span>Location</span>
                <strong>{selectedStation.location}</strong>
              </div>
              <div>
                <span>Full Address</span>
                <strong>{selectedStation.address}</strong>
              </div>
              <div>
                <span>City</span>
                <strong>{selectedStation.city}</strong>
              </div>
              <div>
                <span>Number of Chargers</span>
                <strong>{selectedStation.chargers}</strong>
              </div>
              <div>
                <span>Power Capacity</span>
                <strong>{selectedStation.power} kW</strong>
              </div>
              <div>
                <span>Connector Type</span>
                <strong>{selectedStation.connector}</strong>
              </div>
              <div>
                <span>Operating Hours</span>
                <strong>{selectedStation.operatingHours}</strong>
              </div>
              <div>
                <span>Submitted Date</span>
                <strong>{selectedStation.submittedDate}</strong>
              </div>
            </div>

            <div className="modal-actions details-actions">
              {selectedStation.status === "Pending" && (
                <>
                  <button
                    className="reject-btn"
                    onClick={() => updateStatus(selectedStation, "Inactive")}
                  >
                    Reject
                  </button>
                  <button
                    className="primary-btn"
                    onClick={() => updateStatus(selectedStation, "Active")}
                  >
                    Approve
                  </button>
                </>
              )}

              <button
                className="cancel-btn"
                onClick={() => openEditForm(selectedStation)}
              >
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => handleDelete(selectedStation)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
