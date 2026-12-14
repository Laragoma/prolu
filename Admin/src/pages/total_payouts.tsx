import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Zap, Clock, CheckCircle2, X } from "lucide-react";
import "../styles/payments.css";

export type PayoutStatus = "Pending" | "Successful" | "Failed";
export type SettlementMode = "Normal" | "Emergency";

export interface SupplierPayoutRecord {
  transactionId: string;
  supplierName: string;
  supplierCategory: "Supplier" | "Waiting for Commercial" | "Household";
  bookingId: string;
  payoutAmount: number;
  settlementDate: string;
  status: PayoutStatus;
  settlementMode?: SettlementMode;
  emergencyChargePercent?: number;
}

const INITIAL_PAYOUTS: SupplierPayoutRecord[] = [
  {
    transactionId: "TXN-1042",
    supplierName: "Green Energy Solutions",
    supplierCategory: "Supplier",
    bookingId: "BK-8794",
    payoutAmount: 14250,
    settlementDate: "09 Dec 2026",
    status: "Pending",
  },
  {
    transactionId: "TXN-1046",
    supplierName: "Metro Volt Commercial Hub",
    supplierCategory: "Waiting for Commercial",
    bookingId: "BK-8752",
    payoutAmount: 5400,
    settlementDate: "09 Dec 2026",
    status: "Pending",
  },
  {
    transactionId: "TXN-1044",
    supplierName: "Sunrise Home EV Point",
    supplierCategory: "Household",
    bookingId: "BK-8775",
    payoutAmount: 1850,
    settlementDate: "08 Dec 2026",
    status: "Successful",
    settlementMode: "Normal",
  },
  {
    transactionId: "TXN-1038",
    supplierName: "Deccan Grid Charging Pvt Ltd",
    supplierCategory: "Supplier",
    bookingId: "BK-8719",
    payoutAmount: 9600,
    settlementDate: "08 Dec 2026",
    status: "Successful",
    settlementMode: "Normal",
  },
  {
    transactionId: "TXN-1031",
    supplierName: "Kukatpally QuickCharge",
    supplierCategory: "Supplier",
    bookingId: "BK-8690",
    payoutAmount: 3100,
    settlementDate: "07 Dec 2026",
    status: "Failed",
  },
];

export default function TotalPayoutsPage() {
  const navigate = useNavigate();

  const [payouts, setPayouts] =
    useState<SupplierPayoutRecord[]>(INITIAL_PAYOUTS);
  const [statusFilter, setStatusFilter] = useState<"All" | PayoutStatus>("All");

  // Settlement modal state
  const [settlementTarget, setSettlementTarget] =
    useState<SupplierPayoutRecord | null>(null);
  const [settlementMode, setSettlementMode] =
    useState<SettlementMode>("Normal");
  const [emergencyChargeInput, setEmergencyChargeInput] = useState<string>("");
  const [settlementFeedback, setSettlementFeedback] = useState<string>("");

  const filteredPayouts = useMemo(() => {
    return payouts.filter(
      (item) => statusFilter === "All" || item.status === statusFilter
    );
  }, [payouts, statusFilter]);

  const dailySummary = useMemo(() => {
    const todaysDate = "09 Dec 2026";
    const dailyTotal = payouts
      .filter((p) => p.settlementDate === todaysDate)
      .reduce((sum, p) => sum + p.payoutAmount, 0);

    const pendingTotal = payouts
      .filter((p) => p.status === "Pending")
      .reduce((sum, p) => sum + p.payoutAmount, 0);

    const successfulTotal = payouts
      .filter((p) => p.status === "Successful")
      .reduce((sum, p) => sum + p.payoutAmount, 0);

    return { todaysDate, dailyTotal, pendingTotal, successfulTotal };
  }, [payouts]);

  const formatINR = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value);

  const openSettlementModal = (record?: SupplierPayoutRecord) => {
    const target =
      record ?? payouts.find((p) => p.status === "Pending") ?? payouts[0];
    setSettlementTarget(target || null);
    setSettlementMode("Normal");
    setEmergencyChargeInput("");
    setSettlementFeedback("");
  };

  const parsedEmergencyPercent = useMemo(() => {
    const num = parseFloat(emergencyChargeInput);
    if (Number.isNaN(num) || num < 0) return 0;
    return num;
  }, [emergencyChargeInput]);

  const calculatedChargeAmount = useMemo(() => {
    if (!settlementTarget || settlementMode !== "Emergency") return 0;
    return (settlementTarget.payoutAmount * parsedEmergencyPercent) / 100;
  }, [settlementTarget, settlementMode, parsedEmergencyPercent]);

  const handleConfirmSettlement = () => {
    if (!settlementTarget) return;

    if (
      settlementMode === "Emergency" &&
      (emergencyChargeInput.trim() === "" ||
        Number.isNaN(parseFloat(emergencyChargeInput)) ||
        parseFloat(emergencyChargeInput) < 0)
    ) {
      setSettlementFeedback(
        "Please enter a valid percentage charge (0 or higher) for emergency settlement."
      );
      return;
    }

    setPayouts((prev) =>
      prev.map((item) =>
        item.transactionId === settlementTarget.transactionId
          ? {
              ...item,
              status: "Successful",
              settlementDate: "09 Dec 2026",
              settlementMode,
              emergencyChargePercent:
                settlementMode === "Emergency"
                  ? parsedEmergencyPercent
                  : undefined,
            }
          : item
      )
    );

    setSettlementTarget(null);
  };

  return (
    <div className="ev-payments-page">
      {/* Header with Back Navigation & Primary Settlement Button */}
      <div className="ev-payments-header">
        <div>
          <button
            type="button"
            className="ev-back-link-btn"
            onClick={() => navigate("/payments")}
          >
            <ArrowLeft size={16} />
            <span>Back to Account &amp; Payments</span>
          </button>
          <h1 className="ev-payments-title">Total Payouts &amp; Settlements</h1>
          <p className="ev-payments-subtitle">
            Monitor daily supplier payouts, settlement schedules (24–48 hrs
            normal), and emergency payout requests.
          </p>
        </div>

        <button
          type="button"
          className="ev-primary-header-btn"
          onClick={() => openSettlementModal()}
        >
          Settlement
        </button>
      </div>

      {/* Daily Payout Overview Cards */}
      <div className="ev-payments-stats ev-three-col-stats">
        <div className="ev-payment-stat-card">
          <span className="ev-stat-label">
            Daily Payouts ({dailySummary.todaysDate})
          </span>
          <strong className="ev-stat-value">
            {formatINR(dailySummary.dailyTotal)}
          </strong>
          <span className="ev-stat-hint">Scheduled for today&apos;s cycle</span>
        </div>

        <div className="ev-payment-stat-card">
          <span className="ev-stat-label">Pending Supplier Payouts</span>
          <strong className="ev-stat-value ev-accent-amber">
            {formatINR(dailySummary.pendingTotal)}
          </strong>
          <span className="ev-stat-hint">Awaiting 24–48h or instant release</span>
        </div>

        <div className="ev-payment-stat-card">
          <span className="ev-stat-label">Successful Settlements</span>
          <strong className="ev-stat-value ev-accent-green">
            {formatINR(dailySummary.successfulTotal)}
          </strong>
          <span className="ev-stat-hint">Disbursed to supplier accounts</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="ev-section-header-bar">
        <div>
          <h2 className="ev-section-title">Daily Supplier Payout Ledger</h2>
          <p className="ev-section-subtitle">
            Normal settlements follow the 24–48 hour settlement window unless
            processed via Emergency Settlement.
          </p>
        </div>

        <div className="ev-payments-filters">
          <select
            className="ev-payments-select"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "All" | PayoutStatus)
            }
            aria-label="Filter payouts by status"
          >
            <option value="All">All Payout Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Successful">Successful</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Scrollable Table with Sticky Headers */}
      <div className="ev-payments-table-card">
        <div className="ev-table-scroll-container">
          <table className="ev-payments-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Supplier Name</th>
                <th>Booking ID</th>
                <th>Payout Amount</th>
                <th>Settlement Date</th>
                <th>Payment Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayouts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="ev-empty-row">
                    No supplier payout records found for the selected status.
                  </td>
                </tr>
              ) : (
                filteredPayouts.map((item) => {
                  const statusClass = item.status.toLowerCase();
                  return (
                    <tr key={item.transactionId}>
                      <td className="ev-mono-cell">{item.transactionId}</td>
                      <td>
                        <div className="ev-account-cell">
                          <span className="ev-account-name">
                            {item.supplierName}
                          </span>
                          <span className="ev-account-sub">
                            {item.supplierCategory}
                            {item.settlementMode
                              ? ` • ${item.settlementMode} Settlement${
                                  item.emergencyChargePercent !== undefined
                                    ? ` (${item.emergencyChargePercent}% fee)`
                                    : ""
                                }`
                              : ""}
                          </span>
                        </div>
                      </td>
                      <td className="ev-mono-cell">{item.bookingId}</td>
                      <td className="ev-amount-cell">
                        {formatINR(item.payoutAmount)}
                      </td>
                      <td className="ev-date-cell">{item.settlementDate}</td>
                      <td>
                        <span className={`ev-status-pill is-${statusClass}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="ev-actions-cell">
                        {item.status !== "Successful" ? (
                          <button
                            type="button"
                            className="ev-action-btn is-approve"
                            onClick={() => openSettlementModal(item)}
                          >
                            Settlement
                          </button>
                        ) : (
                          <span className="ev-settled-label">
                            <CheckCircle2 size={14} /> Settled
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Settlement Configuration Modal */}
      {settlementTarget && (
        <div
          className="ev-modal-backdrop"
          onClick={() => setSettlementTarget(null)}
        >
          <div
            className="ev-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settlement-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ev-modal-header">
              <div>
                <span className="ev-detail-tag">
                  {settlementTarget.transactionId} • {settlementTarget.bookingId}
                </span>
                <h2 id="settlement-modal-title" className="ev-modal-title">
                  Supplier Settlement Options
                </h2>
              </div>
              <button
                type="button"
                className="ev-modal-close-btn"
                onClick={() => setSettlementTarget(null)}
                aria-label="Close settlement dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="ev-modal-body">
              <div className="ev-detail-list">
                <div className="ev-detail-row">
                  <span>Supplier</span>
                  <strong>{settlementTarget.supplierName}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Gross Payout Amount</span>
                  <strong>{formatINR(settlementTarget.payoutAmount)}</strong>
                </div>
              </div>

              <div className="ev-settlement-options">
                <label
                  className={`ev-settlement-option-card ${
                    settlementMode === "Normal" ? "is-active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="settlementMode"
                    checked={settlementMode === "Normal"}
                    onChange={() => {
                      setSettlementMode("Normal");
                      setSettlementFeedback("");
                    }}
                  />
                  <div className="ev-option-content">
                    <div className="ev-option-title-row">
                      <Clock size={16} />
                      <strong>Normal Settlement (24–48 Hours)</strong>
                    </div>
                    <p>
                      Follows the standard 24–48 hour settlement cycle with no
                      additional instant-transfer charge.
                    </p>
                  </div>
                </label>

                <label
                  className={`ev-settlement-option-card ${
                    settlementMode === "Emergency" ? "is-active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="settlementMode"
                    checked={settlementMode === "Emergency"}
                    onChange={() => {
                      setSettlementMode("Emergency");
                      setSettlementFeedback("");
                    }}
                  />
                  <div className="ev-option-content">
                    <div className="ev-option-title-row">
                      <Zap size={16} />
                      <strong>Emergency / Instant Settlement</strong>
                    </div>
                    <p>
                      Immediate disbursement outside the 24–48 hour window with
                      a configurable percentage-based charge.
                    </p>
                  </div>
                </label>
              </div>

              {settlementMode === "Emergency" && (
                <div className="ev-charge-config-box">
                  <label
                    htmlFor="emergency-charge-input"
                    className="ev-config-label"
                  >
                    Configurable Emergency Settlement Charge (%)
                  </label>
                  <input
                    id="emergency-charge-input"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    className="ev-payments-search"
                    placeholder="Enter configured charge % (e.g. 1.5)"
                    value={emergencyChargeInput}
                    onChange={(e) => setEmergencyChargeInput(e.target.value)}
                  />

                  <div className="ev-charge-breakdown">
                    <div className="ev-detail-row">
                      <span>Additional Charge ({parsedEmergencyPercent}%)</span>
                      <strong>- {formatINR(calculatedChargeAmount)}</strong>
                    </div>
                    <div className="ev-detail-row">
                      <span>Net Supplier Disbursement</span>
                      <strong>
                        {formatINR(
                          Math.max(
                            0,
                            settlementTarget.payoutAmount -
                              calculatedChargeAmount
                          )
                        )}
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              {settlementFeedback && (
                <p className="ev-form-error-text">{settlementFeedback}</p>
              )}
            </div>

            <div className="ev-modal-footer ev-modal-footer-split">
              <button
                type="button"
                className="ev-secondary-action-btn"
                onClick={() => setSettlementTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ev-primary-action-btn"
                onClick={handleConfirmSettlement}
              >
                Confirm {settlementMode} Settlement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}