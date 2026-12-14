
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  Home,
  Building2,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  Trash2,
  Ban,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Zap,
  FileText,
} from "lucide-react";

import "../styles/suppliers.css";
import { deleteItem, getJson, openDocument, patchJson } from "../api";

type SupplierType = "Public" | "Private" | "Not given";
type SupplierStatus = "Pending" | "Verified" | "Rejected" | "Suspended";

interface SupplierDocument {
  id: number;
  kind: string;
  filename: string;
  size: number;
}

interface ApiSupplier {
  userId: number;
  name: string;
  email: string;
  phone: string;
  registeredDate: string;
  status: string;
  address: string;
  city: string;
  stationName: string | null;
  stationAddress: string;
  stationType: string | null;
  chargerCount: number | null;
  chargerType: string | null;
  chargerCapacity: number | null;
  operatingHours: string | null;
  contactPerson: string | null;
  stationPhone: string | null;
  paymentMethods: string | null;
  documents: SupplierDocument[];
}

interface Supplier extends Omit<ApiSupplier, "status"> {
  id: string;
  type: SupplierType;
  status: SupplierStatus;
}

const toSupplier = (s: ApiSupplier): Supplier => ({
  ...s,
  id: `SUP${String(s.userId).padStart(3, "0")}`,
  type: s.stationType === "Public" || s.stationType === "Private" ? s.stationType : "Not given",
  status: (s.status.charAt(0).toUpperCase() + s.status.slice(1)) as SupplierStatus,
});

const documentLabel = (kind: string) =>
  kind.startsWith("pan_")
    ? `PAN Card (bank account ${kind.slice(4)})`
    : ({ aadhaar: "Aadhaar", station_license: "Station License", profile_photo: "Profile Photo" }[kind] ?? kind);

const PAGE_SIZE = 5;

function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [activeTab, setActiveTab] = useState<"All" | SupplierType>("All");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedSupplier = suppliers.find((s) => s.userId === selectedId) ?? null;

  const load = useCallback(
    () =>
      getJson<ApiSupplier[]>("/admin/suppliers")
        .then((rows) => {
          setSuppliers(rows.map(toSupplier));
          setError("");
        })
        .catch((e: Error) => setError(e.message))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(
    () => ({
      total: suppliers.length,
      publicCount: suppliers.filter((s) => s.type === "Public").length,
      privateCount: suppliers.filter((s) => s.type === "Private").length,
      pending: suppliers.filter((s) => s.status === "Pending").length,
    }),
    [suppliers]
  );

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((supplier) => {
      const matchesTab =
        activeTab === "All" || supplier.type === activeTab;

      const searchText = search.toLowerCase();
      const matchesSearch =
        supplier.name.toLowerCase().includes(searchText) ||
        supplier.id.toLowerCase().includes(searchText) ||
        supplier.email.toLowerCase().includes(searchText) ||
        supplier.phone.includes(searchText);

      const matchesStatus =
        statusFilter === "All" || supplier.status === statusFilter;

      return matchesTab && matchesSearch && matchesStatus;
    });
  }, [suppliers, activeTab, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredSuppliers.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedSuppliers = filteredSuppliers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const closeModal = () => setSelectedId(null);

  const handleStatusAction = async (supplier: Supplier, status: SupplierStatus) => {
    const message =
      status === "Verified"
        ? "Approve this supplier?"
        : status === "Rejected"
        ? "Reject this supplier?"
        : "Suspend this supplier?";

    if (!window.confirm(message)) return;

    try {
      await patchJson(`/admin/suppliers/${supplier.userId}/status`, { status: status.toLowerCase() });
      await load();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const handleDelete = async (supplier: Supplier) => {
    if (!window.confirm(`Delete supplier ${supplier.name}?`)) return;

    try {
      await deleteItem(`/admin/suppliers/${supplier.userId}`);
      await load();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const viewDocument = (id: number) =>
    openDocument(id).catch((e: Error) => alert(e.message));

  const statusClass = (status: SupplierStatus) =>
    `supplier-status supplier-status-${status.toLowerCase()}`;

  return (
    <div className="supplier-page">
      <div className="supplier-page-heading">
        <div>
          <h1>Supplier Management</h1>
          <p>Manage registered charging suppliers</p>
          {loading && <p>Loading suppliers...</p>}
          {error && <p role="alert">{error}</p>}
        </div>
      </div>

      <div className="supplier-stats">
        <div className="supplier-stat-card">
          <div className="supplier-stat-icon"><Users /></div>
          <div><span>Total Suppliers</span><h2>{counts.total}</h2></div>
        </div>
        <div className="supplier-stat-card">
          <div className="supplier-stat-icon"><Home /></div>
          <div><span>Public Stations</span><h2>{counts.publicCount}</h2></div>
        </div>
        <div className="supplier-stat-card">
          <div className="supplier-stat-icon"><Building2 /></div>
          <div><span>Private Stations</span><h2>{counts.privateCount}</h2></div>
        </div>
        <div className="supplier-stat-card">
          <div className="supplier-stat-icon pending-icon"><Clock /></div>
          <div><span>Pending Approvals</span><h2>{counts.pending}</h2></div>
        </div>
      </div>

      <div className="supplier-content-card">
        <div className="supplier-toolbar">
          <div className="supplier-tabs">
            {(["All", "Public", "Private"] as const).map((tab) => (
              <button
                key={tab}
                className={`supplier-tab ${activeTab === tab ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(tab);
                  setCurrentPage(1);
                }}
              >
                {tab === "All" ? "All Suppliers" : `${tab} Stations`}
              </button>
            ))}
          </div>

          <div className="supplier-filters">
            <div className="supplier-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search suppliers..."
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
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div className="supplier-table-wrapper">
          <table className="supplier-table">
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Type</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Stations</th>
                <th>Registered</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedSuppliers.length > 0 ? (
                paginatedSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>
                      <div className="supplier-name-cell">
                        <strong>{supplier.name}</strong>
                        <span>{supplier.id}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`supplier-type supplier-type-${supplier.type === "Public" ? "commercial" : "household"}`}>
                        {supplier.type}
                      </span>
                    </td>
                    <td>
                      <div className="supplier-contact-cell">
                        <span>{supplier.email}</span>
                        <small>{supplier.phone}</small>
                      </div>
                    </td>
                    <td>{supplier.city || "-"}</td>
                    <td><span className="station-count"><Zap size={14} /> {supplier.stationName ? 1 : 0}</span></td>
                    <td>{supplier.registeredDate}</td>
                    <td><span className={statusClass(supplier.status)}>{supplier.status}</span></td>
                    <td>
                      <div className="supplier-actions">
                        <button title="View supplier" onClick={() => setSelectedId(supplier.userId)}><Eye size={16} /></button>
                        <button title="Delete supplier" className="reject-action" onClick={() => handleDelete(supplier)}><Trash2 size={16} /></button>
                        {supplier.status === "Pending" && (
                          <>
                            <button title="Approve supplier" className="approve-action" onClick={() => handleStatusAction(supplier, "Verified")}><CheckCircle size={16} /></button>
                            <button title="Reject supplier" className="reject-action" onClick={() => handleStatusAction(supplier, "Rejected")}><XCircle size={16} /></button>
                          </>
                        )}
                        {supplier.status === "Verified" && (
                          <button title="Suspend supplier" className="reject-action" onClick={() => handleStatusAction(supplier, "Suspended")}><Ban size={16} /></button>
                        )}
                        {supplier.status === "Suspended" && (
                          <button title="Reactivate supplier" className="approve-action" onClick={() => handleStatusAction(supplier, "Verified")}><CheckCircle size={16} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={8} className="supplier-empty">No suppliers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="supplier-pagination">
          <span>
            Showing {filteredSuppliers.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
            {" - "}
            {Math.min(safePage * PAGE_SIZE, filteredSuppliers.length)} of {filteredSuppliers.length}
          </span>
          <div>
            <button disabled={safePage <= 1} onClick={() => setCurrentPage(safePage - 1)}><ChevronLeft size={17} /></button>
            <span>Page {safePage} of {totalPages}</span>
            <button disabled={safePage >= totalPages} onClick={() => setCurrentPage(safePage + 1)}><ChevronRight size={17} /></button>
          </div>
        </div>
      </div>

      {selectedSupplier && (
        <div className="supplier-modal-overlay" onClick={closeModal}>
          <div className="supplier-modal" onClick={(e) => e.stopPropagation()}>
            <div className="supplier-modal-header">
              <div>
                <h2>Supplier Details</h2>
                <p>{selectedSupplier.id}</p>
              </div>
              <button onClick={closeModal}><X size={20} /></button>
            </div>

            <div className="supplier-modal-body">
              <h3>Basic Information</h3>
              <div className="supplier-detail-grid">
                <div><span>Supplier Name</span><strong>{selectedSupplier.name}</strong></div>
                <div><span>Address</span><strong><MapPin size={14} /> {selectedSupplier.address || "-"}</strong></div>
                <div><span>Email</span><strong><Mail size={14} /> {selectedSupplier.email}</strong></div>
                <div><span>Phone</span><strong><Phone size={14} /> {selectedSupplier.phone}</strong></div>
                <div><span>Registered Date</span><strong><CalendarDays size={14} /> {selectedSupplier.registeredDate}</strong></div>
                <div><span>Status</span><strong className={statusClass(selectedSupplier.status)}>{selectedSupplier.status}</strong></div>
              </div>

              <div className="supplier-modal-section">
                <h3>Charging Station</h3>
                <div className="supplier-detail-grid">
                  <div><span>Station Name</span><strong><Zap size={14} /> {selectedSupplier.stationName || "-"}</strong></div>
                  <div><span>Station Type</span><strong>{selectedSupplier.type}</strong></div>
                  <div><span>Station Address</span><strong>{selectedSupplier.stationAddress || "-"}</strong></div>
                  <div><span>Chargers</span><strong>{selectedSupplier.chargerCount ?? "-"} {selectedSupplier.chargerType} {selectedSupplier.chargerCapacity ? `${selectedSupplier.chargerCapacity} kW` : ""}</strong></div>
                  <div><span>Operating Hours</span><strong>{selectedSupplier.operatingHours || "-"}</strong></div>
                  <div><span>Contact Person</span><strong>{selectedSupplier.contactPerson || "-"}</strong></div>
                  <div><span>Station Phone</span><strong>{selectedSupplier.stationPhone || "-"}</strong></div>
                  <div><span>Payment Methods</span><strong>{selectedSupplier.paymentMethods || "-"}</strong></div>
                </div>
              </div>

              <div className="supplier-modal-section">
                <h3>Verification Documents</h3>
                <div className="supplier-documents">
                  {selectedSupplier.documents.map((document) => (
                    <div key={document.id}>
                      <FileText size={17} />
                      <span>{documentLabel(document.kind)} - {document.filename}</span>
                      <button className="modal-secondary-btn" onClick={() => viewDocument(document.id)}>
                        <Eye size={14} /> View
                      </button>
                    </div>
                  ))}
                </div>
                {selectedSupplier.documents.length === 0 && (
                  <p className="supplier-note">No documents uploaded.</p>
                )}
              </div>
            </div>

            <div className="supplier-modal-footer">
              {selectedSupplier.status === "Pending" && (
                <>
                  <button className="modal-reject-btn" onClick={() => handleStatusAction(selectedSupplier, "Rejected")}>Reject</button>
                  <button className="modal-approve-btn" onClick={() => handleStatusAction(selectedSupplier, "Verified")}>Approve Supplier</button>
                </>
              )}
              <button className="modal-secondary-btn" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Suppliers;
