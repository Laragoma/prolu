
import React, { useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  Car,
  Clock,
  Eye,
  Pencil,
  CheckCircle,
  XCircle,
  Ban,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Star,
  FileText,
  Route,
  ShieldCheck,
} from "lucide-react";

import "../styles/driver.css";

type DriverStatus =
  | "Pending"
  | "Available"
  | "On Trip"
  | "Offline"
  | "Suspended"
  | "Rejected";

interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  vehicle: string;
  vehicleNumber: string;
  rating: number;
  completedTrips: number;
  registeredDate: string;
  status: DriverStatus;
  licenceNumber: string;
  experience: string;
  documents: string[];
}

interface Trip {
  id: string;
  driverId: string;
  customer: string;
  pickup: string;
  destination: string;
  date: string;
  fare: number;
  status: "Completed" | "Ongoing" | "Cancelled";
}

interface Review {
  id: string;
  driverId: string;
  customer: string;
  rating: number;
  comment: string;
  date: string;
}

const initialDrivers: Driver[] = [
  {
    id: "DRV001",
    name: "Ramesh Kumar",
    email: "ramesh@email.com",
    phone: "+91 98765 43210",
    location: "Madhapur, Hyderabad",
    vehicle: "Tata Nexon EV",
    vehicleNumber: "TS09 AB 1234",
    rating: 4.8,
    completedTrips: 126,
    registeredDate: "2026-09-12",
    status: "Available",
    licenceNumber: "TS0920160012345",
    experience: "4 years",
    documents: ["Driving Licence", "Aadhaar Card", "Vehicle RC"],
  },
  {
    id: "DRV002",
    name: "Suresh Reddy",
    email: "suresh@email.com",
    phone: "+91 99887 66554",
    location: "Gachibowli, Hyderabad",
    vehicle: "MG ZS EV",
    vehicleNumber: "TS08 CD 5678",
    rating: 4.6,
    completedTrips: 89,
    registeredDate: "2026-09-18",
    status: "On Trip",
    licenceNumber: "TS0820170023456",
    experience: "5 years",
    documents: ["Driving Licence", "Aadhaar Card", "Vehicle RC"],
  },
  {
    id: "DRV003",
    name: "Arjun Rao",
    email: "arjun@email.com",
    phone: "+91 90000 11122",
    location: "Kukatpally, Hyderabad",
    vehicle: "Tata Tigor EV",
    vehicleNumber: "TS10 EF 9012",
    rating: 0,
    completedTrips: 0,
    registeredDate: "2026-10-20",
    status: "Pending",
    licenceNumber: "TS1020200034567",
    experience: "2 years",
    documents: ["Driving Licence", "Aadhaar Card"],
  },
  {
    id: "DRV004",
    name: "Kiran Kumar",
    email: "kiran@email.com",
    phone: "+91 91234 56780",
    location: "Kondapur, Hyderabad",
    vehicle: "Hyundai Kona EV",
    vehicleNumber: "TS07 GH 3456",
    rating: 4.9,
    completedTrips: 210,
    registeredDate: "2026-08-05",
    status: "Available",
    licenceNumber: "TS0720150045678",
    experience: "7 years",
    documents: ["Driving Licence", "Aadhaar Card", "Vehicle RC"],
  },
  {
    id: "DRV005",
    name: "Manoj Sharma",
    email: "manoj@email.com",
    phone: "+91 95555 44433",
    location: "Miyapur, Hyderabad",
    vehicle: "Mahindra XUV400 EV",
    vehicleNumber: "TS11 JK 7890",
    rating: 4.2,
    completedTrips: 54,
    registeredDate: "2026-09-25",
    status: "Offline",
    licenceNumber: "TS1120180056789",
    experience: "3 years",
    documents: ["Driving Licence", "Aadhaar Card", "Vehicle RC"],
  },
  {
    id: "DRV006",
    name: "Vikram Singh",
    email: "vikram@email.com",
    phone: "+91 90123 45678",
    location: "Banjara Hills, Hyderabad",
    vehicle: "Tata Nexon EV",
    vehicleNumber: "TS12 LM 2345",
    rating: 3.8,
    completedTrips: 32,
    registeredDate: "2026-08-15",
    status: "Suspended",
    licenceNumber: "TS1220190067890",
    experience: "2 years",
    documents: ["Driving Licence", "Aadhaar Card", "Vehicle RC"],
  },
  {
    id: "DRV007",
    name: "Praveen Kumar",
    email: "praveen@email.com",
    phone: "+91 98888 77766",
    location: "Secunderabad",
    vehicle: "MG Comet EV",
    vehicleNumber: "TS13 NP 6789",
    rating: 4.5,
    completedTrips: 75,
    registeredDate: "2026-10-01",
    status: "Available",
    licenceNumber: "TS1320160078901",
    experience: "5 years",
    documents: ["Driving Licence", "Aadhaar Card", "Vehicle RC"],
  },
];

const initialTrips: Trip[] = [
  {
    id: "TRP001",
    driverId: "DRV002",
    customer: "Rahul Sharma",
    pickup: "HITEC City",
    destination: "Airport",
    date: "2026-11-23",
    fare: 850,
    status: "Ongoing",
  },
  {
    id: "TRP002",
    driverId: "DRV001",
    customer: "Priya Reddy",
    pickup: "Madhapur",
    destination: "Gachibowli",
    date: "2026-11-22",
    fare: 350,
    status: "Completed",
  },
  {
    id: "TRP003",
    driverId: "DRV004",
    customer: "Anil Kumar",
    pickup: "Kondapur",
    destination: "Secunderabad",
    date: "2026-11-21",
    fare: 620,
    status: "Completed",
  },
  {
    id: "TRP004",
    driverId: "DRV001",
    customer: "Sneha Rao",
    pickup: "Jubilee Hills",
    destination: "Madhapur",
    date: "2026-11-20",
    fare: 280,
    status: "Completed",
  },
  {
    id: "TRP005",
    driverId: "DRV005",
    customer: "Kiran Reddy",
    pickup: "Miyapur",
    destination: "Kukatpally",
    date: "2026-11-19",
    fare: 200,
    status: "Cancelled",
  },
];

const initialReviews: Review[] = [
  {
    id: "REV001",
    driverId: "DRV001",
    customer: "Priya Reddy",
    rating: 5,
    comment: "Very polite driver and a comfortable journey.",
    date: "2026-11-22",
  },
  {
    id: "REV002",
    driverId: "DRV001",
    customer: "Sneha Rao",
    rating: 4,
    comment: "Good driving and arrived on time.",
    date: "2026-11-20",
  },
  {
    id: "REV003",
    driverId: "DRV004",
    customer: "Anil Kumar",
    rating: 5,
    comment: "Excellent service and professional behaviour.",
    date: "2026-11-21",
  },
];

const PAGE_SIZE = 5;

function Drivers() {
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [modalTab, setModalTab] = useState<
    "profile" | "trips" | "reviews"
  >("profile");

  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Driver | null>(null);

  const counts = useMemo(
    () => ({
      total: drivers.length,
      available: drivers.filter((d) => d.status === "Available").length,
      onTrip: drivers.filter((d) => d.status === "On Trip").length,
      pending: drivers.filter((d) => d.status === "Pending").length,
    }),
    [drivers]
  );

  const filteredDrivers = useMemo(() => {
    return drivers.filter((driver) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Pending"
          ? driver.status === "Pending"
          : driver.status === activeTab);

      const query = search.toLowerCase();

      const matchesSearch =
        driver.name.toLowerCase().includes(query) ||
        driver.id.toLowerCase().includes(query) ||
        driver.email.toLowerCase().includes(query) ||
        driver.phone.includes(query) ||
        driver.vehicle.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || driver.status === statusFilter;

      return matchesTab && matchesSearch && matchesStatus;
    });
  }, [drivers, activeTab, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDrivers.length / PAGE_SIZE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedDrivers = filteredDrivers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openDriver = (driver: Driver) => {
    setSelectedDriver(driver);
    setEditForm({ ...driver });
    setModalTab("profile");
    setEditMode(false);
  };

  const closeModal = () => {
    setSelectedDriver(null);
    setEditForm(null);
    setEditMode(false);
  };

  const updateDriverStatus = (
    driverId: string,
    status: DriverStatus
  ) => {
    setDrivers((previous) =>
      previous.map((driver) =>
        driver.id === driverId ? { ...driver, status } : driver
      )
    );

    setSelectedDriver((previous) =>
      previous?.id === driverId ? { ...previous, status } : previous
    );

    setEditForm((previous) =>
      previous?.id === driverId ? { ...previous, status } : previous
    );
  };

  const handleStatusAction = (
    driver: Driver,
    status: DriverStatus
  ) => {
    const messages: Record<string, string> = {
      Available: "Verify and approve this driver?",
      Rejected: "Reject this driver application?",
      Suspended: "Suspend this driver?",
    };

    if (window.confirm(messages[status] || "Update driver status?")) {
      updateDriverStatus(driver.id, status);
    }
  };

  const saveDriverChanges = () => {
    if (
      !editForm ||
      !editForm.name.trim() ||
      !editForm.email.trim() ||
      !editForm.phone.trim()
    ) {
      alert("Please complete the required driver details.");
      return;
    }

    setDrivers((previous) =>
      previous.map((driver) =>
        driver.id === editForm.id ? editForm : driver
      )
    );

    setSelectedDriver(editForm);
    setEditMode(false);
  };

  const driverTrips = initialTrips.filter(
    (trip) => trip.driverId === selectedDriver?.id
  );

  const driverReviews = initialReviews.filter(
    (review) => review.driverId === selectedDriver?.id
  );

  const statusClass = (status: DriverStatus) =>
    `driver-status driver-status-${status
      .toLowerCase()
      .replace(" ", "-")}`;

  return (
    <div className="driver-page">
      <div className="driver-page-heading">
        <div>
          <h1>Driver Management</h1>
          <p>Manage driver profiles, trips, verification and ratings</p>
        </div>
      </div>

      {/* Overview cards */}
      <div className="driver-stats">
        <div className="driver-stat-card">
          <div className="driver-stat-icon"><Users /></div>
          <div>
            <span>Total Drivers</span>
            <h2>{counts.total}</h2>
          </div>
        </div>

        <div className="driver-stat-card">
          <div className="driver-stat-icon"><UserCheck /></div>
          <div>
            <span>Available Drivers</span>
            <h2>{counts.available}</h2>
          </div>
        </div>

        <div className="driver-stat-card">
          <div className="driver-stat-icon trip-icon"><Car /></div>
          <div>
            <span>On Trip</span>
            <h2>{counts.onTrip}</h2>
          </div>
        </div>

        <div className="driver-stat-card">
          <div className="driver-stat-icon pending-icon"><Clock /></div>
          <div>
            <span>Pending Verification</span>
            <h2>{counts.pending}</h2>
          </div>
        </div>
      </div>

      {/* Driver table */}
      <div className="driver-content-card">
        <div className="driver-toolbar">
          <div className="driver-tabs">
            {["All", "Available", "On Trip", "Pending"].map((tab) => (
              <button
                key={tab}
                className={`driver-tab ${
                  activeTab === tab ? "active" : ""
                }`}
                onClick={() => {
                  setActiveTab(tab);
                  setCurrentPage(1);
                }}
              >
                {tab === "All"
                  ? "All Drivers"
                  : tab === "Pending"
                  ? "Pending Verification"
                  : tab}
              </button>
            ))}
          </div>

          <div className="driver-filters">
            <div className="driver-search">
              <Search size={17} />
              <input
                placeholder="Search drivers..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Available">Available</option>
              <option value="On Trip">On Trip</option>
              <option value="Offline">Offline</option>
              <option value="Suspended">Suspended</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="driver-table-wrapper">
          <table className="driver-table">
            <thead>
              <tr>
                <th>Driver</th>
                <th>Contact</th>
                <th>Vehicle</th>
                <th>Location</th>
                <th>Rating</th>
                <th>Trips</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedDrivers.length > 0 ? (
                paginatedDrivers.map((driver) => (
                  <tr key={driver.id}>
                    <td>
                      <div className="driver-name-cell">
                        <strong>{driver.name}</strong>
                        <span>{driver.id}</span>
                      </div>
                    </td>

                    <td>
                      <div className="driver-contact-cell">
                        <span>{driver.email}</span>
                        <small>{driver.phone}</small>
                      </div>
                    </td>

                    <td>
                      <div className="driver-name-cell">
                        <strong>{driver.vehicle}</strong>
                        <span>{driver.vehicleNumber}</span>
                      </div>
                    </td>

                    <td>{driver.location}</td>

                    <td>
                      <span className="driver-rating">
                        <Star size={14} fill="currentColor" />
                        {driver.rating > 0
                          ? driver.rating.toFixed(1)
                          : "New"}
                      </span>
                    </td>

                    <td>{driver.completedTrips}</td>

                    <td>
                      <span className={statusClass(driver.status)}>
                        {driver.status}
                      </span>
                    </td>

                    <td>
                      <div className="driver-actions">
                        <button
                          title="View driver"
                          onClick={() => openDriver(driver)}
                        >
                          <Eye size={16} />
                        </button>

                        {driver.status === "Pending" && (
                          <>
                            <button
                              title="Approve driver"
                              className="approve-action"
                              onClick={() =>
                                handleStatusAction(driver, "Available")
                              }
                            >
                              <CheckCircle size={16} />
                            </button>

                            <button
                              title="Reject driver"
                              className="reject-action"
                              onClick={() =>
                                handleStatusAction(driver, "Rejected")
                              }
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}

                        {driver.status !== "Pending" &&
                          driver.status !== "Rejected" &&
                          driver.status !== "Suspended" && (
                            <button
                              title="Suspend driver"
                              className="reject-action"
                              onClick={() =>
                                handleStatusAction(driver, "Suspended")
                              }
                            >
                              <Ban size={16} />
                            </button>
                          )}

                        {driver.status === "Suspended" && (
                          <button
                            title="Reactivate driver"
                            className="approve-action"
                            onClick={() =>
                              handleStatusAction(driver, "Available")
                            }
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}

                        <button
                          title="Edit driver"
                          onClick={() => {
                            openDriver(driver);
                            setEditMode(true);
                          }}
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="driver-empty">
                    No drivers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="driver-pagination">
          <span>
            Showing{" "}
            {filteredDrivers.length === 0
              ? 0
              : (safePage - 1) * PAGE_SIZE + 1}
            {" - "}
            {Math.min(safePage * PAGE_SIZE, filteredDrivers.length)} of{" "}
            {filteredDrivers.length}
          </span>

          <div>
            <button
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(safePage - 1)}
            >
              <ChevronLeft size={17} />
            </button>

            <span>Page {safePage} of {totalPages}</span>

            <button
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(safePage + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Driver details modal */}
      {selectedDriver && editForm && (
        <div className="driver-modal-overlay" onClick={closeModal}>
          <div
            className="driver-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="driver-modal-header">
              <div>
                <h2>
                  {editMode ? "Edit Driver" : "Driver Profile"}
                </h2>
                <p>{selectedDriver.id}</p>
              </div>

              <button onClick={closeModal}><X size={20} /></button>
            </div>

            <div className="driver-modal-tabs">
              <button
                className={modalTab === "profile" ? "active" : ""}
                onClick={() => setModalTab("profile")}
              >
                Profile
              </button>
              <button
                className={modalTab === "trips" ? "active" : ""}
                onClick={() => setModalTab("trips")}
              >
                Trip History
              </button>
              <button
                className={modalTab === "reviews" ? "active" : ""}
                onClick={() => setModalTab("reviews")}
              >
                Ratings & Reviews
              </button>
            </div>

            <div className="driver-modal-body">
              {modalTab === "profile" && (
                <>
                  <h3>Personal & Contact Information</h3>

                  {editMode ? (
                    <div className="driver-form-grid">
                      <label>
                        Driver Name
                        <input
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm({ ...editForm, name: e.target.value })
                          }
                        />
                      </label>

                      <label>
                        Email
                        <input
                          value={editForm.email}
                          onChange={(e) =>
                            setEditForm({ ...editForm, email: e.target.value })
                          }
                        />
                      </label>

                      <label>
                        Phone
                        <input
                          value={editForm.phone}
                          onChange={(e) =>
                            setEditForm({ ...editForm, phone: e.target.value })
                          }
                        />
                      </label>

                      <label>
                        Location
                        <input
                          value={editForm.location}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              location: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Vehicle
                        <input
                          value={editForm.vehicle}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              vehicle: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Vehicle Number
                        <input
                          value={editForm.vehicleNumber}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              vehicleNumber: e.target.value,
                            })
                          }
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="driver-detail-grid">
                      <div>
                        <span>Full Name</span>
                        <strong>{selectedDriver.name}</strong>
                      </div>
                      <div>
                        <span>Email</span>
                        <strong><Mail size={14} /> {selectedDriver.email}</strong>
                      </div>
                      <div>
                        <span>Phone</span>
                        <strong><Phone size={14} /> {selectedDriver.phone}</strong>
                      </div>
                      <div>
                        <span>Location</span>
                        <strong><MapPin size={14} /> {selectedDriver.location}</strong>
                      </div>
                      <div>
                        <span>Registered Date</span>
                        <strong><CalendarDays size={14} /> {selectedDriver.registeredDate}</strong>
                      </div>
                      <div>
                        <span>Driving Experience</span>
                        <strong>{selectedDriver.experience}</strong>
                      </div>
                      <div>
                        <span>Licence Number</span>
                        <strong>{selectedDriver.licenceNumber}</strong>
                      </div>
                      <div>
                        <span>Driver Status</span>
                        <strong className={statusClass(selectedDriver.status)}>
                          {selectedDriver.status}
                        </strong>
                      </div>
                    </div>
                  )}

                  <div className="driver-modal-section">
                    <h3>Vehicle Information</h3>
                    <div className="driver-vehicle-card">
                      <Car size={23} />
                      <div>
                        <strong>{editMode ? editForm.vehicle : selectedDriver.vehicle}</strong>
                        <span>{editMode ? editForm.vehicleNumber : selectedDriver.vehicleNumber}</span>
                      </div>
                    </div>
                  </div>

                  <div className="driver-modal-section">
                    <h3>Verification Documents</h3>
                    <div className="driver-documents">
                      {selectedDriver.documents.map((document) => (
                        <div key={document}>
                          <FileText size={17} />
                          <span>{document}</span>
                          <span className="driver-demo-label">Sample</span>
                        </div>
                      ))}
                    </div>
                    <p className="driver-note">
                      These are sample document labels. Actual document uploads
                      and verification will be connected through the backend.
                    </p>
                  </div>

                  <div className="driver-modal-section">
                    <h3>Driver Performance</h3>
                    <div className="driver-performance">
                      <div>
                        <Route size={19} />
                        <strong>{selectedDriver.completedTrips}</strong>
                        <span>Completed Trips</span>
                      </div>
                      <div>
                        <Star size={19} />
                        <strong>
                          {selectedDriver.rating > 0
                            ? selectedDriver.rating.toFixed(1)
                            : "New"}
                        </strong>
                        <span>Average Rating</span>
                      </div>
                      <div>
                        <ShieldCheck size={19} />
                        <strong>{selectedDriver.experience}</strong>
                        <span>Experience</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {modalTab === "trips" && (
                <div className="driver-modal-section">
                  <h3>Trip History</h3>

                  {driverTrips.length > 0 ? (
                    <div className="driver-trip-list">
                      {driverTrips.map((trip) => (
                        <div className="driver-trip-card" key={trip.id}>
                          <div className="driver-trip-top">
                            <strong>{trip.id}</strong>
                            <span className={`trip-status trip-status-${trip.status.toLowerCase()}`}>
                              {trip.status}
                            </span>
                          </div>
                          <p>Customer: {trip.customer}</p>
                          <p>{trip.pickup} → {trip.destination}</p>
                          <div className="driver-trip-bottom">
                            <span>{trip.date}</span>
                            <strong>₹{trip.fare}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="driver-empty-message">
                      No trip history available for this driver.
                    </p>
                  )}
                </div>
              )}

              {modalTab === "reviews" && (
                <div className="driver-modal-section">
                  <h3>Customer Ratings & Reviews</h3>

                  {driverReviews.length > 0 ? (
                    <div className="driver-review-list">
                      {driverReviews.map((review) => (
                        <div className="driver-review-card" key={review.id}>
                          <div className="driver-review-top">
                            <strong>{review.customer}</strong>
                            <span>
                              <Star size={14} fill="currentColor" />
                              {review.rating}/5
                            </span>
                          </div>
                          <p>{review.comment}</p>
                          <small>{review.date}</small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="driver-empty-message">
                      No customer reviews available for this driver.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="driver-modal-footer">
              {editMode ? (
                <>
                  <button
                    className="driver-secondary-btn"
                    onClick={() => {
                      setEditForm(selectedDriver);
                      setEditMode(false);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    className="driver-primary-btn"
                    onClick={saveDriverChanges}
                  >
                    Save Changes
                  </button>
                </>
              ) : (
                <>
                  {selectedDriver.status === "Pending" && (
                    <>
                      <button
                        className="driver-reject-btn"
                        onClick={() =>
                          handleStatusAction(selectedDriver, "Rejected")
                        }
                      >
                        Reject
                      </button>
                      <button
                        className="driver-primary-btn"
                        onClick={() =>
                          handleStatusAction(selectedDriver, "Available")
                        }
                      >
                        Verify Driver
                      </button>
                    </>
                  )}

                  {selectedDriver.status === "Available" ||
                  selectedDriver.status === "Offline" ? (
                    <button
                      className="driver-reject-btn"
                      onClick={() =>
                        handleStatusAction(selectedDriver, "Suspended")
                      }
                    >
                      Suspend Driver
                    </button>
                  ) : null}

                  {selectedDriver.status === "Suspended" && (
                    <button
                      className="driver-primary-btn"
                      onClick={() =>
                        handleStatusAction(selectedDriver, "Available")
                      }
                    >
                      Reactivate Driver
                    </button>
                  )}

                  <button
                    className="driver-secondary-btn"
                    onClick={() => {
                      setEditForm({ ...selectedDriver });
                      setEditMode(true);
                      setModalTab("profile");
                    }}
                  >
                    <Pencil size={14} /> Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Drivers;
