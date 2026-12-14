import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, AlertCircle, RotateCcw } from "lucide-react";
import "../styles/payments.css";

export type RefundStatus = "Pending" | "Refunded" | "Failed";

export interface RefundRecord {
  transactionId: string;
  userName: string;
  userEmail: string;
  bookingId: string;
  refundAmount: number;
  refundDate: string;
  status: RefundStatus;
  reason: string;
  trackingNote: string;
}

const INITIAL_REFUNDS: RefundRecord[] = [
  {
    transactionId: "TXN-1045",
    userName: "Vikram Nair",
    userEmail: "vikram.nair@example.com",
    bookingId: "BK-8760",
    refundAmount: 320,
    refundDate: "08 Dec 2026, 11:10 AM",
    status: "Refunded",
    reason: "Slot cancelled prior to charging session start",
    trackingNote: "Credited to EVConnect User Wallet (Ref: RFD_309120)",
  },
  {
    transactionId: "TXN-1048",
    userName: "Karthik Rao",
    userEmail: "karthik.rao@example.com",
    bookingId: "BK-8805",
    refundAmount: 450,
    refundDate: "09 Dec 2026, 09:40 AM",
    status: "Pending",
    reason: "Charger connector fault reported at station #03",
    trackingNote: "Awaiting Admin refund approval",
  },
  {
    transactionId: "TXN-1049",
    userName: "Sneha Kulkarni",
    userEmail: "sneha.k@example.com",
    bookingId: "BK-8809",
    refundAmount: 290,
    refundDate: "09 Dec 2026, 12:15 PM",
    status: "Pending",
    reason: "Duplicate payment captured during UPI timeout",
    trackingNote: "Verified duplicate debit — ready for approval",
  },
  {
    transactionId: "TXN-1035",
    userName: "Arjun Verma",
    userEmail: "arjun.v@example.com",
    bookingId: "BK-8702",
    refundAmount: 510,
    refundDate: "06 Dec 2026, 04:50 PM",
    status: "Failed",
    reason: "Session interrupted by power outage",
    trackingNote: "Bank beneficiary VPA timed out — retry required",
  },
];

export default function RefundDetailsPage() {
  const navigate = useNavigate();

  const [refunds, setRefunds] = useState<RefundRecord[]>(INITIAL_REFUNDS);
  const [statusFilter, setStatusFilter] = useState<"All" | RefundStatus>("All");
  const [statusBanner, setStatusBanner] = useState<string>("");

  const filteredRefunds = useMemo(() => {
    return refunds.filter(
      (item) => statusFilter === "All" || item.status === statusFilter
    );
  }, [refunds, statusFilter]);

  const refundSummary = useMemo(() => {
    const refundedTotal = refunds
      .filter((r) => r.status === "Refunded")
      .reduce((sum, r) => sum + r.refundAmount, 0);

    const pendingTotal = refunds
      .filter((r) => r.status === "Pending")
      .reduce((sum, r) => sum + r.refundAmount, 0);

    const failedTotal = refunds
      .filter((r) => r.status === "Failed")
      .reduce((sum, r) => sum + r.refundAmount, 0);

    return { refundedTotal, pendingTotal, failedTotal };
  }, [refunds]);

  const formatINR = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);

  const handleUpdateRefundStatus = (
    record: RefundRecord,
    nextStatus: RefundStatus
  ) => {
    const updatedTimestamp = "09 Dec 2026, 02:35 PM";

    setRefunds((prev) =>
      prev.map((item) => {
        if (item.transactionId !== record.transactionId) return item;

        const trackingNote =
          nextStatus === "Refunded"
            ? `Approved by Admin & processed on ${updatedTimestamp}`
            : nextStatus === "Failed"
            ? `Marked Failed during payout verification on ${updatedTimestamp}`
            : `Re-queued for Admin review on ${updatedTimestamp}`;

        return {
          ...item,
          status: nextStatus,
          refundDate: updatedTimestamp,
          trackingNote,
        };
      })
    );

    setStatusBanner(
      `Refund ${record.transactionId} (${record.userName} • ${record.bookingId}) updated to "${nextStatus}".`
    );
  };

  return (
    <div className="ev-payments-page">
      {/* Header with Back Navigation */}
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
          <h1 className="ev-payments-title">Refund Details &amp; Workflow</h1>
          <p className="ev-payments-subtitle">
            Review EV user refund requests, approve pending refunds, and track
            processed or failed refund statuses.
          </p>
        </div>
      </div>

      {/* Live Workflow Feedback Banner */}
      {statusBanner && (
        <div className="ev-workflow-banner" role="status">
          <CheckCircle2 size={18} />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Refund Summary Cards */}
      <div className="ev-payments-stats ev-three-col-stats">
        <div className="ev-payment-stat-card">
          <span className="ev-stat-label">Total Refunded</span>
          <strong className="ev-stat-value ev-accent-green">
            {formatINR(refundSummary.refundedTotal)}
          </strong>
          <span className="ev-stat-hint">Completed user refunds</span>
        </div>

        <div className="ev-payment-stat-card">
          <span className="ev-stat-label">Pending Approval</span>
          <strong className="ev-stat-value ev-accent-amber">
            {formatINR(refundSummary.pendingTotal)}
          </strong>
          <span className="ev-stat-hint">Awaiting admin verification</span>
        </div>

        <div className="ev-payment-stat-card">
          <span className="ev-stat-label">Failed Refunds</span>
          <strong className="ev-stat-value ev-accent-red">
            {formatINR(refundSummary.failedTotal)}
          </strong>
          <span className="ev-stat-hint">Requires retry or manual check</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="ev-section-header-bar">
        <div>
          <h2 className="ev-section-title">User Refund Requests &amp; Tracking</h2>
          <p className="ev-section-subtitle">
            Approve pending refunds or retry failed refund transfers to update
            status immediately.
          </p>
        </div>

        <div className="ev-payments-filters">
          <select
            className="ev-payments-select"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "All" | RefundStatus)
            }
            aria-label="Filter refunds by status"
          >
            <option value="All">All Refund Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Refunded">Refunded</option>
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
                <th>User Name</th>
                <th>Booking ID</th>
                <th>Refund Amount</th>
                <th>Refund Date</th>
                <th>Refund Status</th>
                <th>Workflow &amp; Tracking</th>
              </tr>
            </thead>
            <tbody>
              {filteredRefunds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="ev-empty-row">
                    No refund records match the selected status filter.
                  </td>
                </tr>
              ) : (
                filteredRefunds.map((item) => {
                  const statusClass = item.status.toLowerCase();

                  return (
                    <tr key={item.transactionId}>
                      <td className="ev-mono-cell">{item.transactionId}</td>
                      <td>
                        <div className="ev-account-cell">
                          <span className="ev-account-name">
                            {item.userName}
                          </span>
                          <span className="ev-account-sub">
                            {item.userEmail}
                          </span>
                        </div>
                      </td>
                      <td className="ev-mono-cell">{item.bookingId}</td>
                      <td className="ev-amount-cell">
                        {formatINR(item.refundAmount)}
                      </td>
                      <td className="ev-date-cell">{item.refundDate}</td>
                      <td>
                        <span className={`ev-status-pill is-${statusClass}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div className="ev-refund-workflow-cell">
                          <span className="ev-tracking-note">
                            {item.trackingNote}
                          </span>

                          <div className="ev-workflow-buttons">
                            {item.status === "Pending" && (
                              <>
                                <button
                                  type="button"
                                  className="ev-action-btn is-approve"
                                  onClick={() =>
                                    handleUpdateRefundStatus(item, "Refunded")
                                  }
                                >
                                  Approve &amp; Refund
                                </button>
                                <button
                                  type="button"
                                  className="ev-action-btn is-refund"
                                  onClick={() =>
                                    handleUpdateRefundStatus(item, "Failed")
                                  }
                                >
                                  Mark Failed
                                </button>
                              </>
                            )}

                            {item.status === "Failed" && (
                              <button
                                type="button"
                                className="ev-action-btn is-approve"
                                onClick={() =>
                                  handleUpdateRefundStatus(item, "Refunded")
                                }
                              >
                                <RotateCcw size={13} /> Retry &amp; Refund
                              </button>
                            )}

                            {item.status === "Refunded" && (
                              <span className="ev-settled-label">
                                <CheckCircle2 size={14} /> Processed
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}