

import { useMemo, useState, Fragment } from "react";
import { useNavigate } from "react-router-dom";
import "./ChargingSessions.css";

type Status = "Charging" | "Completed" | "Failed" | "Cancelled";

type View = "overview" | "all" | "active" | "history" | "energy";

interface Session {
  id: string;
  driver: string;
  vehicle: string;
  registration: string;
  station: string;
  location: string;
  chargerId: string;
  connector: string;
  chargerType: string;
  date: string;
  startTime: string;
  endTime: string;
  initialBattery: number;
  battery: number;
  power: number;
  energy: number;
  duration: number;
  remaining: number;
  status: Status;
  issue?: string;
}

// ========================================
// CHARGING SESSION DATA
// ========================================

const initialSessions: Session[] = [
  {
    id: "SES-1001",
    driver: "Rahul Sharma",
    vehicle: "Tata Nexon EV",
    registration: "TS09EV1234",
    station: "Green Charge Hub",
    location: "Gachibowli, Hyderabad",
    chargerId: "CH-001",
    connector: "CCS2",
    chargerType: "DC Fast Charging",
    date: "2026-12-10",
    startTime: "10:00 AM",
    endTime: "-",
    initialBattery: 20,
    battery: 65,
    power: 30,
    energy: 24.5,
    duration: 35,
    remaining: 25,
    status: "Charging",
  },
  {
    id: "SES-1002",
    driver: "Anjali Rao",
    vehicle: "BYD Atto 3",
    registration: "TS08EV5678",
    station: "Eco Charging Point",
    location: "Kukatpally, Hyderabad",
    chargerId: "CH-006",
    connector: "CCS2",
    chargerType: "DC Fast Charging",
    date: "2026-12-10",
    startTime: "10:30 AM",
    endTime: "-",
    initialBattery: 25,
    battery: 58,
    power: 40,
    energy: 18.2,
    duration: 28,
    remaining: 30,
    status: "Charging",
  },
  {
    id: "SES-1003",
    driver: "Arjun Kumar",
    vehicle: "Hyundai Ioniq 5",
    registration: "TS07EV9012",
    station: "EV Power Station",
    location: "HITEC City, Hyderabad",
    chargerId: "CH-003",
    connector: "CCS2",
    chargerType: "DC Fast Charging",
    date: "2026-12-10",
    startTime: "08:00 AM",
    endTime: "09:00 AM",
    initialBattery: 15,
    battery: 100,
    power: 0,
    energy: 42.5,
    duration: 60,
    remaining: 0,
    status: "Completed",
  },
  {
    id: "SES-1004",
    driver: "Priya Reddy",
    vehicle: "MG ZS EV",
    registration: "TS10EV3456",
    station: "Green Charge Hub",
    location: "Gachibowli, Hyderabad",
    chargerId: "CH-002",
    connector: "Type 2",
    chargerType: "AC Charging",
    date: "2026-12-09",
    startTime: "02:00 PM",
    endTime: "05:00 PM",
    initialBattery: 30,
    battery: 100,
    power: 0,
    energy: 22.4,
    duration: 180,
    remaining: 0,
    status: "Completed",
  },
  {
    id: "SES-1005",
    driver: "Vikram Singh",
    vehicle: "Mahindra XUV400",
    registration: "TS09EV7890",
    station: "EV Power Station",
    location: "HITEC City, Hyderabad",
    chargerId: "CH-005",
    connector: "CCS2",
    chargerType: "DC Fast Charging",
    date: "2026-12-09",
    startTime: "11:00 AM",
    endTime: "11:08 AM",
    initialBattery: 20,
    battery: 24,
    power: 0,
    energy: 2.1,
    duration: 8,
    remaining: 0,
    status: "Failed",
    issue: "Charger communication failure",
  },
  {
    id: "SES-1006",
    driver: "Kiran Kumar",
    vehicle: "Tata Tiago EV",
    registration: "TS06EV1122",
    station: "Eco Charging Point",
    location: "Kukatpally, Hyderabad",
    chargerId: "CH-008",
    connector: "Type 2",
    chargerType: "AC Charging",
    date: "2026-12-08",
    startTime: "-",
    endTime: "-",
    initialBattery: 35,
    battery: 35,
    power: 0,
    energy: 0,
    duration: 0,
    remaining: 0,
    status: "Cancelled",
    issue: "Session cancelled by driver",
  },
];

const viewTitles: Record<View, string> = {
  overview: "Overview",
  all: "All Sessions",
  active: "Active Sessions",
  history: "Session History",
  energy: "Energy Consumed",
};

// ========================================
// ICONS
// ========================================

function BackIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="M12 19L5 12L12 5" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M6 7a8 8 0 0 1 13 1l1 4" />
      <path d="M18 17a8 8 0 0 1-13-1l-1-4" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

// ========================================
// REUSABLE COMPONENTS
// ========================================

function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`cs-status cs-status-${status.toLowerCase()}`}
    >
      <span className="cs-status-dot" />
      {status}
    </span>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="cs-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

interface FilterOption {
  label: string;
  value: string;
}

// ========================================
// FILTER DROPDOWN
// ========================================

function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="cs-filter-dropdown-wrapper">
      <select
        className="cs-filter-select"
        aria-label={label}
        title={label}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

      {value === "" && (
        <span
          className="cs-blank-filter-cover"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

// ========================================
// MAIN COMPONENT
// ========================================

export default function ChargingSessions() {
  const navigate = useNavigate();

  const [sessions] = useState<Session[]>(initialSessions);

  const [view, setView] = useState<View>("overview");

  const [search, setSearch] = useState("");

  const [stationFilter, setStationFilter] = useState("");

  const [statusFilter, setStatusFilter] = useState("");

  const [dateFilter, setDateFilter] = useState("");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  // ========================================
  // STATION OPTIONS
  // ========================================

  const stations = useMemo(
    () =>
      [...new Set(
        sessions.map((session) => session.station)
      )].sort((a, b) => a.localeCompare(b)),
    [sessions]
  );

  const stationOptions: FilterOption[] = [
    { label: "All Stations", value: "" },

    ...stations.map((station) => ({
      label: station,
      value: station,
    })),
  ];

  const statusOptions: FilterOption[] = [
    { label: "All Status", value: "" },

    ...(view !== "history"
      ? [{ label: "Charging", value: "Charging" }]
      : []),

    { label: "Completed", value: "Completed" },
    { label: "Failed", value: "Failed" },
    { label: "Cancelled", value: "Cancelled" },
  ];

  // ========================================
  // SUMMARY COUNTS
  // ========================================

  const activeCount = sessions.filter(
    (session) => session.status === "Charging"
  ).length;

  const completedCount = sessions.filter(
    (session) => session.status === "Completed"
  ).length;

  const failedCount = sessions.filter(
    (session) => session.status === "Failed"
  ).length;

  const cancelledCount = sessions.filter(
    (session) => session.status === "Cancelled"
  ).length;

  const totalEnergy = sessions.reduce(
    (total, session) => total + session.energy,
    0
  );

  // ========================================
  // RESET FILTERS
  // ========================================

  function resetFilters() {
    setSearch("");
    setStationFilter("");
    setStatusFilter("");
    setDateFilter("");
    setSelectedId(null);
  }

  function changeView(nextView: View, status = "") {
    resetFilters();
    setView(nextView);
    setStatusFilter(status);
  }

  // ========================================
  // BACK BUTTON NAVIGATION
  // ========================================

  function handleBack() {
    if (view !== "overview") {
      changeView("overview");
    } else {
      navigate("/dashboard");
    }
  }

  const backLabel =
    view === "overview"
      ? "Back to Dashboard"
      : "Back to Overview";

  // ========================================
  // CLICKABLE SUMMARY CARDS
  // ========================================

  const summaryCards = [
    {
      label: "Total Sessions",
      value: sessions.length,
      color: "neutral",
      action: () => changeView("all"),
      selected: view === "all",
    },
    {
      label: "Active Sessions",
      value: activeCount,
      color: "green",
      action: () => changeView("active"),
      selected: view === "active",
    },
    {
      label: "Completed Sessions",
      value: completedCount,
      color: "blue",
      action: () => changeView("history", "Completed"),
      selected:
        view === "history" &&
        statusFilter === "Completed",
    },
    {
      label: "Failed Sessions",
      value: failedCount,
      color: "red",
      action: () => changeView("history", "Failed"),
      selected:
        view === "history" &&
        statusFilter === "Failed",
    },
    {
      label: "Cancelled Sessions",
      value: cancelledCount,
      color: "gray",
      action: () => changeView("history", "Cancelled"),
      selected:
        view === "history" &&
        statusFilter === "Cancelled",
    },
    {
      label: "Total Energy",
      value: `${totalEnergy.toFixed(1)} kWh`,
      color: "green",
      action: () => changeView("energy"),
      selected: view === "energy",
    },
  ];

  // ========================================
  // SEARCH, FILTER AND ALPHABETICAL SORT
  // ========================================

  const filteredSessions = useMemo(() => {
    let result = [...sessions];

    if (view === "active") {
      result = result.filter(
        (session) => session.status === "Charging"
      );
    }

    if (view === "history") {
      result = result.filter(
        (session) => session.status !== "Charging"
      );
    }

    if (search.trim()) {
      const query = search.trim().toLowerCase();

      result = result.filter((session) =>
        [
          session.id,
          session.driver,
          session.vehicle,
          session.registration,
          session.station,
          session.location,
          session.chargerId,
        ].some((value) =>
          value.toLowerCase().includes(query)
        )
      );
    }

    if (stationFilter) {
      result = result.filter(
        (session) => session.station === stationFilter
      );
    }

    if (statusFilter) {
      result = result.filter(
        (session) => session.status === statusFilter
      );
    }

    if (dateFilter) {
      result = result.filter(
        (session) => session.date === dateFilter
      );
    }

    // Automatic alphabetical order A-Z

    result.sort(
      (a, b) =>
        a.driver.localeCompare(
          b.driver,
          undefined,
          { sensitivity: "base" }
        ) || a.id.localeCompare(b.id)
    );

    return result;
  }, [
    sessions,
    view,
    search,
    stationFilter,
    statusFilter,
    dateFilter,
  ]);

  // ========================================
  // ENERGY CALCULATIONS
  // ========================================

  const filteredEnergy = filteredSessions.reduce(
    (total, session) => total + session.energy,
    0
  );

  const averageEnergy =
    filteredSessions.length > 0
      ? filteredEnergy / filteredSessions.length
      : 0;

  const energyByStation = stations
    .filter(
      (station) =>
        !stationFilter || station === stationFilter
    )
    .map((station) => {
      const stationSessions = filteredSessions.filter(
        (session) => session.station === station
      );

      return {
        station,
        count: stationSessions.length,
        energy: stationSessions.reduce(
          (total, session) => total + session.energy,
          0
        ),
        completed: stationSessions.filter(
          (session) => session.status === "Completed"
        ).length,
      };
    });

  function toggleDetails(id: string) {
    setSelectedId((previous) =>
      previous === id ? null : id
    );
  }

  // ========================================
  // CSV EXPORT
  // ========================================

  function exportCSV() {
    const headers = [
      "Session ID",
      "Driver",
      "Vehicle",
      "Station",
      "Location",
      "Charger ID",
      "Date",
      "Energy (kWh)",
      "Duration (minutes)",
      "Status",
    ];

    const rows = filteredSessions.map((session) => [
      session.id,
      session.driver,
      session.vehicle,
      session.station,
      session.location,
      session.chargerId,
      session.date,
      session.energy,
      session.duration,
      session.status,
    ]);

    function escapeCSV(value: string | number) {
      let text = String(value);

      if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    }

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `charging-sessions-${view}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  // ========================================
  // FILTER BAR
  // ========================================

  function renderFilters() {
    return (
      <div className="cs-filters">
        <div className="cs-search">
          <SearchIcon />

          <input
            type="text"
            placeholder="Search sessions..."
            aria-label="Search sessions"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setSelectedId(null);
            }}
          />
        </div>

        <FilterDropdown
          label="Filter by station"
          value={stationFilter}
          options={stationOptions}
          onChange={(value) => {
            setStationFilter(value);
            setSelectedId(null);
          }}
        />

        {view !== "active" && (
          <FilterDropdown
            label="Filter by status"
            value={statusFilter}
            options={statusOptions}
            onChange={(value) => {
              setStatusFilter(value);
              setSelectedId(null);
            }}
          />
        )}

        <input
          className="cs-date-input"
          type="date"
          aria-label="Filter by date"
          value={dateFilter}
          onChange={(event) => {
            setDateFilter(event.target.value);
            setSelectedId(null);
          }}
        />

        <button
          type="button"
          className="cs-refresh-button"
          onClick={resetFilters}
          title="Reset filters"
          aria-label="Reset filters"
        >
          <RefreshIcon />
        </button>
      </div>
    );
  }

  // ========================================
  // BATTERY PROGRESS
  // ========================================

  function renderBattery(session: Session) {
    return (
      <>
        <div className="cs-battery-heading">
          <span>Battery Level</span>
          <strong>{session.battery}%</strong>
        </div>

        <div
          className="cs-battery-track"
          role="progressbar"
          aria-label="Battery level"
          aria-valuenow={session.battery}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="cs-battery-fill"
            style={{
              width: `${session.battery}%`,
            }}
          />
        </div>
      </>
    );
  }

  // ========================================
  // SESSION DETAILS
  // ========================================

  function renderDetails(session: Session) {
    return (
      <div className="cs-details-panel">
        <div className="cs-details-heading">
          <div>
            <h3>Session Details</h3>
            <p>{session.id}</p>
          </div>

          <div className="cs-details-actions">
            <StatusBadge status={session.status} />

            <button
              type="button"
              className="cs-close-button"
              onClick={() => setSelectedId(null)}
              aria-label="Close session details"
            >
              ×
            </button>
          </div>
        </div>

        <div className="cs-detail-sections">

          {/* Driver and vehicle */}

          <div className="cs-detail-section">
            <h4>Driver & Vehicle</h4>

            <div className="cs-detail-grid">
              <DetailItem
                label="Driver Name"
                value={session.driver}
              />

              <DetailItem
                label="Vehicle Model"
                value={session.vehicle}
              />

              <DetailItem
                label="Registration Number"
                value={session.registration}
              />

              <DetailItem
                label="Session ID"
                value={session.id}
              />
            </div>
          </div>

          {/* Charging location */}

          <div className="cs-detail-section">
            <h4>Charging Location</h4>

            <div className="cs-detail-grid">
              <DetailItem
                label="Station Name"
                value={session.station}
              />

              <DetailItem
                label="Location"
                value={session.location}
              />

              <DetailItem
                label="Charger ID"
                value={session.chargerId}
              />

              <DetailItem
                label="Connector Type"
                value={session.connector}
              />

              <DetailItem
                label="Charging Type"
                value={session.chargerType}
              />
            </div>
          </div>

          {/* Session information */}

          <div className="cs-detail-section">
            <h4>Session Information</h4>

            <div className="cs-detail-grid">
              <DetailItem
                label="Date"
                value={session.date}
              />

              <DetailItem
                label="Start Time"
                value={session.startTime}
              />

              <DetailItem
                label="End Time"
                value={session.endTime}
              />

              <DetailItem
                label="Duration"
                value={`${session.duration} min`}
              />

              <DetailItem
                label="Energy Consumed"
                value={`${session.energy.toFixed(1)} kWh`}
              />

              <DetailItem
                label="Charging Power"
                value={`${session.power} kW`}
              />

              {session.status === "Charging" && (
                <DetailItem
                  label="Remaining Time"
                  value={`${session.remaining} min`}
                />
              )}
            </div>
          </div>

          {/* Battery information */}

          <div className="cs-detail-section">
            <h4>Battery Information</h4>

            {renderBattery(session)}

            <div className="cs-detail-grid">
              <DetailItem
                label="Initial Battery"
                value={`${session.initialBattery}%`}
              />

              <DetailItem
                label="Current Battery"
                value={`${session.battery}%`}
              />
            </div>
          </div>
        </div>

        {session.issue && (
          <div
            className={`cs-issue ${
              session.status === "Cancelled"
                ? "cs-issue-cancelled"
                : ""
            }`}
          >
            <strong>
              {session.status === "Failed"
                ? "Failure Reason"
                : "Cancellation Reason"}
            </strong>

            <p>{session.issue}</p>
          </div>
        )}
      </div>
    );
  }

  // ========================================
  // CHARGING SESSION TABLE
  // ========================================

  function renderTable() {
    return (
      <div className="cs-table-wrapper">
        <table className="cs-table">
          <thead>
            <tr>
              <th>Session ID</th>
              <th aria-sort="ascending">Driver</th>
              <th>Vehicle</th>
              <th>Charging Station</th>
              <th>Energy</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredSessions.length === 0 ? (
              <tr>
                <td colSpan={8} className="cs-empty">
                  No charging sessions found.
                </td>
              </tr>
            ) : (
              filteredSessions.map((session) => (
                <Fragment key={session.id}>
                  <tr
                    className={
                      selectedId === session.id
                        ? "cs-selected-row"
                        : ""
                    }
                  >
                    <td className="cs-session-id">
                      {session.id}
                    </td>

                    <td>{session.driver}</td>

                    <td>
                      <div className="cs-cell-stack">
                        <strong>{session.vehicle}</strong>
                        <span>{session.registration}</span>
                      </div>
                    </td>

                    <td>
                      <div className="cs-cell-stack">
                        <strong>{session.station}</strong>
                        <span>{session.location}</span>
                      </div>
                    </td>

                    <td>
                      {session.energy.toFixed(1)} kWh
                    </td>

                    <td>{session.duration} min</td>

                    <td>
                      <StatusBadge status={session.status} />
                    </td>

                    <td>
                      <button
                        type="button"
                        className="cs-view-button"
                        aria-expanded={
                          selectedId === session.id
                        }
                        onClick={() =>
                          toggleDetails(session.id)
                        }
                      >
                        {selectedId === session.id
                          ? "Hide"
                          : "View"}
                      </button>
                    </td>
                  </tr>

                  {selectedId === session.id && (
                    <tr className="cs-expanded-row">
                      <td colSpan={8}>
                        {renderDetails(session)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  // ========================================
  // ACTIVE CHARGING SESSIONS
  // ========================================

  function renderActiveSessions() {
    return (
      <div className="cs-active-grid">
        {filteredSessions.length === 0 && (
          <div className="cs-empty">
            No active charging sessions found.
          </div>
        )}

        {filteredSessions.map((session) => (
          <div
            key={session.id}
            className={`cs-active-card ${
              selectedId === session.id
                ? "cs-active-card-selected"
                : ""
            }`}
          >
            <div className="cs-active-card-heading">
              <h3>{session.id}</h3>
              <StatusBadge status={session.status} />
            </div>

            <div className="cs-active-driver">
              <strong>{session.driver}</strong>
              <span>{session.vehicle}</span>
            </div>

            <div className="cs-detail-grid">
              <DetailItem
                label="Station"
                value={session.station}
              />

              <DetailItem
                label="Location"
                value={session.location}
              />

              <DetailItem
                label="Charger ID"
                value={session.chargerId}
              />

              <DetailItem
                label="Connector"
                value={session.connector}
              />
            </div>

            {renderBattery(session)}

            <div className="cs-active-metrics">
              <DetailItem
                label="Power"
                value={`${session.power} kW`}
              />

              <DetailItem
                label="Energy"
                value={`${session.energy} kWh`}
              />

              <DetailItem
                label="Remaining"
                value={`${session.remaining} min`}
              />
            </div>

            <button
              type="button"
              className="cs-primary-button cs-full-button"
              aria-expanded={selectedId === session.id}
              onClick={() => toggleDetails(session.id)}
            >
              {selectedId === session.id
                ? "Hide Details"
                : "View Details"}
            </button>

            {selectedId === session.id && (
              <div className="cs-active-expanded">
                {renderDetails(session)}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  // ========================================
  // ENERGY CONSUMED
  // ========================================

  function renderEnergy() {
    return (
      <>
        <div className="cs-energy-summary">
          <div className="cs-energy-card">
            <span>Total Energy Consumed</span>
            <strong>
              {filteredEnergy.toFixed(1)} kWh
            </strong>
          </div>

          <div className="cs-energy-card">
            <span>Total Sessions</span>
            <strong>{filteredSessions.length}</strong>
          </div>

          <div className="cs-energy-card">
            <span>Average Energy per Session</span>
            <strong>
              {averageEnergy.toFixed(1)} kWh
            </strong>
          </div>
        </div>

        <div className="cs-energy-chart">
          <h3>Energy Consumption by Station</h3>

          {energyByStation.map((item) => (
            <div
              className="cs-chart-row"
              key={item.station}
            >
              <div className="cs-chart-label">
                <span>{item.station}</span>
                <strong>
                  {item.energy.toFixed(1)} kWh
                </strong>
              </div>

              <div className="cs-chart-track">
                <div
                  className="cs-chart-fill"
                  style={{
                    width: `${
                      filteredEnergy
                        ? (item.energy / filteredEnergy) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="cs-table-wrapper">
          <table className="cs-table">
            <thead>
              <tr>
                <th>Station Name</th>
                <th>Total Sessions</th>
                <th>Completed Sessions</th>
                <th>Energy Consumed</th>
                <th>Energy Share</th>
              </tr>
            </thead>

            <tbody>
              {energyByStation.map((item) => (
                <tr key={item.station}>
                  <td>{item.station}</td>
                  <td>{item.count}</td>
                  <td>{item.completed}</td>
                  <td>{item.energy.toFixed(1)} kWh</td>

                  <td>
                    {filteredEnergy
                      ? (
                          (item.energy / filteredEnergy) * 100
                        ).toFixed(1)
                      : "0.0"}
                    %
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  // ========================================
  // MAIN PAGE DESIGN
  // ========================================

  return (
    <main className="cs-page">

      {/* Header with professional back arrow */}

      <header className="cs-page-header">
        <div className="cs-heading-with-back">

          <button
            type="button"
            className="cs-back-button"
            title={backLabel}
            aria-label={backLabel}
            onClick={handleBack}
          >
            <BackIcon />
          </button>

          <div className="cs-heading-group">
            <h1>Charging Sessions</h1>

            <p className="cs-page-description">
              Monitor charging activity, session history
              and energy consumption.
            </p>
          </div>
        </div>

        {/* Navigation dropdown */}

        <select
          className="cs-view-dropdown"
          aria-label="Charging session view"
          value={view}
          onChange={(event) =>
            changeView(event.target.value as View)
          }
        >
          <option value="overview">Overview</option>
          <option value="all">All Sessions</option>
          <option value="active">Active Sessions</option>
          <option value="history">Session History</option>
          <option value="energy">Energy Consumed</option>
        </select>
      </header>

      {/* Clickable summary cards */}

      <section
        className="cs-summary-grid"
        aria-label="Charging session statistics"
      >
        {summaryCards.map((card) => (
          <button
            type="button"
            key={card.label}
            onClick={card.action}
            aria-pressed={card.selected}
            className={`cs-summary-card ${
              card.selected
                ? "cs-summary-selected"
                : ""
            }`}
          >
            <span className="cs-summary-label">
              {card.label}
            </span>

            <strong
              className={`cs-value cs-value-${card.color}`}
            >
              {card.value}
            </strong>
          </button>
        ))}
      </section>

      {/* Main content panel */}

      <section className="cs-content-panel">
        <div className="cs-section-heading">
          <h2>{viewTitles[view]}</h2>

          {(view === "history" ||
            view === "energy") && (
            <button
              type="button"
              className="cs-export-button"
              onClick={exportCSV}
            >
              Export CSV
            </button>
          )}
        </div>

        {renderFilters()}

        {view === "energy"
          ? renderEnergy()
          : view === "active"
          ? renderActiveSessions()
          : renderTable()}

        {view !== "energy" && (
          <div className="cs-table-footer">
            Showing {filteredSessions.length} of{" "}
            {view === "active"
              ? activeCount
              : view === "history"
              ? sessions.length - activeCount
              : sessions.length}{" "}
            sessions
          </div>
        )}
      </section>
    </main>
  );
}
