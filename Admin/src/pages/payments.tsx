import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  X,
  ChevronRight,
} from "lucide-react";
import "../styles/payments.css";

export type PaymentFlow = "User Payment" | "Supplier Payout";
export type PaymentStatus =
  | "Completed"
  | "Pending Payouts"
  | "Refunded"
  | "Failed";
export type AccountCategory =
  | "EV User"
  | "Supplier"
  | "Waiting for Commercial"
  | "Household";

export interface TransactionRecord {
  id: string;
  bookingId: string;
  reference: string;
  flow: PaymentFlow;
  accountName: string;
  accountEmail: string;
  accountPhone: string;
  accountType: AccountCategory;
  stationOrService: string;
  paymentMethod: "UPI" | "Card" | "NetBanking" | "Wallet";
  bankOrUpiDetails: string;
  amount: number;
  commission: number;
  status: PaymentStatus;
  date: string;
}

const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: "TXN-1041",
    bookingId: "BK-8801",
    reference: "PAY_984210",
    flow: "User Payment",
    accountName: "Rohan Sharma",
    accountEmail: "rohan.sharma@example.com",
    accountPhone: "+91 98490 11223",
    accountType: "EV User",
    stationOrService: "Hitech City Fast Hub #02",
    paymentMethod: "UPI",
    bankOrUpiDetails: "rohan.ev@okicici",
    amount: 480,
    commission: 48,
    status: "Completed",
    date: "09 Dec 2026, 11:20 AM",
  },
  {
    id: "TXN-1042",
    bookingId: "BK-8794",
    reference: "SET_441092",
    flow: "Supplier Payout",
    accountName: "Green Energy Solutions",
    accountEmail: "greenenergy@example.com",
    accountPhone: "+91 98480 33445",
    accountType: "Supplier",
    stationOrService: "Daily Supplier Settlement #19",
    paymentMethod: "NetBanking",
    bankOrUpiDetails: "HDFC Bank •••• 4821 (IFSC: HDFC0001204)",
    amount: 14250,
    commission: 1425,
    status: "Pending Payouts",
    date: "09 Dec 2026, 10:15 AM",
  },
  {
    id: "TXN-1043",
    bookingId: "BK-8789",
    reference: "PAY_984188",
    flow: "User Payment",
    accountName: "Ananya Reddy",
    accountEmail: "ananya.reddy@example.com",
    accountPhone: "+91 97012 55667",
    accountType: "EV User",
    stationOrService: "Gachibowli DC Charger #01",
    paymentMethod: "Card",
    bankOrUpiDetails: "Visa •••• 9012",
    amount: 650,
    commission: 65,
    status: "Completed",
    date: "08 Dec 2026, 07:45 PM",
  },
  {
    id: "TXN-1044",
    bookingId: "BK-8775",
    reference: "SET_441055",
    flow: "Supplier Payout",
    accountName: "Sunrise Home EV Point",
    accountEmail: "sunrise.ev@example.com",
    accountPhone: "+91 99891 77889",
    accountType: "Household",
    stationOrService: "Madhapur Household Charger Payout",
    paymentMethod: "UPI",
    bankOrUpiDetails: "sunrisehome@ybl",
    amount: 1850,
    commission: 185,
    status: "Completed",
    date: "08 Dec 2026, 02:30 PM",
  },
  {
    id: "TXN-1045",
    bookingId: "BK-8760",
    reference: "RFD_309120",
    flow: "User Payment",
    accountName: "Vikram Nair",
    accountEmail: "vikram.nair@example.com",
    accountPhone: "+91 91210 44332",
    accountType: "EV User",
    stationOrService: "Cancelled Slot Refund (Jubilee Bay)",
    paymentMethod: "Wallet",
    bankOrUpiDetails: "EVConnect User Wallet",
    amount: 320,
    commission: 0,
    status: "Refunded",
    date: "08 Dec 2026, 11:10 AM",
  },
  {
    id: "TXN-1046",
    bookingId: "BK-8752",
    reference: "SET_440998",
    flow: "Supplier Payout",
    accountName: "Metro Volt Commercial Hub",
    accountEmail: "ops@metrovolt.in",
    accountPhone: "+91 90001 66778",
    accountType: "Waiting for Commercial",
    stationOrService: "Provisional Commercial Bay Payout",
    paymentMethod: "NetBanking",
    bankOrUpiDetails: "ICICI Bank •••• 7730 (KYC Commercial Review)",
    amount: 5400,
    commission: 540,
    status: "Pending Payouts",
    date: "07 Dec 2026, 06:05 PM",
  },
  {
    id: "TXN-1047",
    bookingId: "BK-8741",
    reference: "PAY_984019",
    flow: "User Payment",
    accountName: "Meera Krishnan",
    accountEmail: "meera.k@example.com",
    accountPhone: "+91 98660 22991",
    accountType: "EV User",
    stationOrService: "Banjara Hills Fast Point #04",
    paymentMethod: "Card",
    bankOrUpiDetails: "Mastercard •••• 3419",
    amount: 540,
    commission: 0,
    status: "Failed",
    date: "07 Dec 2026, 01:05 PM",
  },
];

export default function PaymentsPage() {
  const navigate = useNavigate();

  const [transactions] = useState<TransactionRecord[]>(INITIAL_TRANSACTIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState<"All" | AccountCategory>(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<"All" | PaymentStatus>(
    "All"
  );
  const [selectedAccountTxn, setSelectedAccountTxn] =
    useState<TransactionRecord | null>(null);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      const matchesAccount =
        accountFilter === "All" || txn.accountType === accountFilter;
      const matchesStatus =
        statusFilter === "All" || txn.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        txn.id.toLowerCase().includes(q) ||
        txn.bookingId.toLowerCase().includes(q) ||
        txn.reference.toLowerCase().includes(q) ||
        txn.accountName.toLowerCase().includes(q) ||
        txn.accountEmail.toLowerCase().includes(q) ||
        txn.flow.toLowerCase().includes(q) ||
        txn.stationOrService.toLowerCase().includes(q);

      return matchesAccount && matchesStatus && matchesSearch;
    });
  }, [transactions, searchQuery, accountFilter, statusFilter]);

  const summary = useMemo(() => {
    const grossPaymentVolume = transactions
      .filter((t) => t.flow === "User Payment" && t.status === "Completed")
      .reduce((sum, t) => sum + t.amount, 0);

    const platformCommission = transactions
      .filter((t) => t.status === "Completed" || t.status === "Pending Payouts")
      .reduce((sum, t) => sum + t.commission, 0);

    const totalPayouts = transactions
      .filter(
        (t) =>
          t.flow === "Supplier Payout" &&
          (t.status === "Completed" || t.status === "Pending Payouts")
      )
      .reduce((sum, t) => sum + t.amount, 0);

    const refundedAmount = transactions
      .filter((t) => t.status === "Refunded")
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      grossPaymentVolume,
      platformCommission,
      totalPayouts,
      refundedAmount,
    };
  }, [transactions]);

  const formatINR = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <div className="ev-payments-page">
      {/* Page Header */}
      <div className="ev-payments-header">
        <div>
          <h1 className="ev-payments-title">Account &amp; Payments</h1>
          <p className="ev-payments-subtitle">
            Track inbound EV user payments separately from outbound supplier
            payouts, commissions, and customer refunds.
          </p>
        </div>
      </div>

      {/* 1. Search Bar positioned ABOVE Overview Cards */}
      <div className="ev-top-search-bar">
        <Search size={18} className="ev-search-icon" />
        <input
          type="text"
          className="ev-top-search-input"
          placeholder="Search by Transaction ID, Booking ID, Account Holder, Flow (User Payment / Supplier Payout), or Station..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="ev-clear-search-btn"
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* 2. Four Overview Cards (2 non-clickable, 2 clickable) */}
      <div className="ev-payments-stats">
        <div className="ev-payment-stat-card">
          <span className="ev-stat-label">Gross Payment Volume</span>
          <strong className="ev-stat-value">
            {formatINR(summary.grossPaymentVolume)}
          </strong>
          <span className="ev-stat-hint">
            Completed payments received from EV users
          </span>
        </div>

        <div className="ev-payment-stat-card">
          <span className="ev-stat-label">Platform Commission</span>
          <strong className="ev-stat-value ev-accent-green">
            {formatINR(summary.platformCommission)}
          </strong>
          <span className="ev-stat-hint">Platform service fee earned</span>
        </div>

        <button
          type="button"
          className="ev-payment-stat-card is-clickable"
          onClick={() => navigate("/payments/payouts")}
        >
          <div className="ev-card-top-row">
            <span className="ev-stat-label">Total Payouts</span>
            <ChevronRight size={17} className="ev-card-arrow" />
          </div>
          <strong className="ev-stat-value ev-accent-amber">
            {formatINR(summary.totalPayouts)}
          </strong>
          <span className="ev-stat-hint">
            Click to view daily supplier payouts &amp; settlements
          </span>
        </button>

        <button
          type="button"
          className="ev-payment-stat-card is-clickable"
          onClick={() => navigate("/payments/refunds")}
        >
          <div className="ev-card-top-row">
            <span className="ev-stat-label">Refunded Amount</span>
            <ChevronRight size={17} className="ev-card-arrow" />
          </div>
          <strong className="ev-stat-value ev-accent-slate">
            {formatINR(summary.refundedAmount)}
          </strong>
          <span className="ev-stat-hint">
            Click to open refund approval &amp; tracking
          </span>
        </button>
      </div>

      {/* 3. Transactions Section moved higher on the page */}
      <section className="ev-transactions-section">
        <div className="ev-section-header-bar">
          <div>
            <h2 className="ev-section-title">Transactions</h2>
            <p className="ev-section-subtitle">
              Click any account holder name to inspect complete account &amp;
              payment details.
            </p>
          </div>

          <div className="ev-payments-filters">
            <select
              className="ev-payments-select"
              value={accountFilter}
              onChange={(e) =>
                setAccountFilter(e.target.value as "All" | AccountCategory)
              }
              aria-label="Filter by Account Type"
            >
              <option value="All">All Account Types</option>
              <option value="EV User">EV User</option>
              <option value="Supplier">Supplier</option>
              <option value="Waiting for Commercial">
                Waiting for Commercial
              </option>
              <option value="Household">Household</option>
            </select>

            <select
              className="ev-payments-select"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "All" | PaymentStatus)
              }
              aria-label="Filter by Payment Status"
            >
              <option value="All">All Payment Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Pending Payouts">Pending Payouts</option>
              <option value="Refunded">Refunded</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Independently scrollable table (horizontal + vertical) with sticky headers */}
        <div className="ev-payments-table-card">
          <div className="ev-table-scroll-container">
            <table className="ev-payments-table">
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>Booking ID</th>
                  <th>Payment Flow</th>
                  <th>Account Holder</th>
                  <th>Account Type</th>
                  <th>Station / Batch</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date &amp; Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="ev-empty-row">
                      No transactions match your current search or filter
                      selection.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((txn) => {
                    const statusClass = txn.status
                      .toLowerCase()
                      .replace(/\s+/g, "-");
                    const isInbound = txn.flow === "User Payment";

                    return (
                      <tr key={txn.id}>
                        <td className="ev-mono-cell">{txn.id}</td>
                        <td className="ev-mono-cell">{txn.bookingId}</td>
                        <td>
                          <span
                            className={`ev-flow-badge ${
                              isInbound ? "is-inbound" : "is-outbound"
                            }`}
                          >
                            {isInbound ? (
                              <ArrowDownLeft size={13} />
                            ) : (
                              <ArrowUpRight size={13} />
                            )}
                            {txn.flow}
                          </span>
                        </td>
                        <td>
                          <div className="ev-account-cell">
                            <button
                              type="button"
                              className="ev-account-name-link"
                              onClick={() => setSelectedAccountTxn(txn)}
                            >
                              {txn.accountName}
                            </button>
                            <span className="ev-account-sub">
                              {txn.accountEmail}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="ev-account-type-chip">
                            {txn.accountType}
                          </span>
                        </td>
                        <td>{txn.stationOrService}</td>
                        <td>{txn.paymentMethod}</td>
                        <td className="ev-amount-cell">
                          {formatINR(txn.amount)}
                        </td>
                        <td>
                          <span className={`ev-status-pill is-${statusClass}`}>
                            {txn.status}
                          </span>
                        </td>
                        <td className="ev-date-cell">{txn.date}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Centered Responsive Modal for Account Holder Details */}
      {selectedAccountTxn && (
        <div
          className="ev-modal-backdrop"
          onClick={() => setSelectedAccountTxn(null)}
        >
          <div
            className="ev-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ev-modal-header">
              <div>
                <span className="ev-detail-tag">
                  {selectedAccountTxn.flow} • {selectedAccountTxn.id}
                </span>
                <h2 id="account-modal-title" className="ev-modal-title">
                  Account Holder Details
                </h2>
              </div>
              <button
                type="button"
                className="ev-modal-close-btn"
                onClick={() => setSelectedAccountTxn(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="ev-modal-body">
              <div className="ev-detail-list">
                <div className="ev-detail-row">
                  <span>Account Holder Name</span>
                  <strong>{selectedAccountTxn.accountName}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Email Address</span>
                  <strong>{selectedAccountTxn.accountEmail}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Phone Number</span>
                  <strong>{selectedAccountTxn.accountPhone}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Account Type</span>
                  <strong>{selectedAccountTxn.accountType}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Payment Direction</span>
                  <strong>{selectedAccountTxn.flow}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Booking ID</span>
                  <strong>{selectedAccountTxn.bookingId}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Gateway / Batch Ref</span>
                  <strong>{selectedAccountTxn.reference}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Station / Description</span>
                  <strong>{selectedAccountTxn.stationOrService}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Payment Mode &amp; Account</span>
                  <strong>
                    {selectedAccountTxn.paymentMethod} (
                    {selectedAccountTxn.bankOrUpiDetails})
                  </strong>
                </div>
                <div className="ev-detail-row">
                  <span>Transaction Amount</span>
                  <strong>{formatINR(selectedAccountTxn.amount)}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Platform Commission</span>
                  <strong>{formatINR(selectedAccountTxn.commission)}</strong>
                </div>
                <div className="ev-detail-row">
                  <span>Current Status</span>
                  <span
                    className={`ev-status-pill is-${selectedAccountTxn.status
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {selectedAccountTxn.status}
                  </span>
                </div>
                <div className="ev-detail-row">
                  <span>Timestamp</span>
                  <strong>{selectedAccountTxn.date}</strong>
                </div>
              </div>
            </div>

            <div className="ev-modal-footer">
              <button
                type="button"
                className="ev-secondary-action-btn"
                onClick={() => setSelectedAccountTxn(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}