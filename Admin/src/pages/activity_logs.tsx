import  { useMemo, useState } from "react";
import { ClipboardList, Filter, Search } from "lucide-react";
import "../styles/activity_logs.css";

type ActionType = "CREATE" | "UPDATE" | "DELETE" | "STATUS_CHANGE";
type LogStatus = "Success" | "Pending" | "Failed";

interface ActivityLogItem {
  id: string;
  description: string;
  performedBy: string;
  actionType: ActionType;
  date: string;
  time: string;
  status: LogStatus;
}

// Placeholder demo data until backend Admin activity logs API is connected
const MOCK_ACTIVITY_LOGS: ActivityLogItem[] = [
  {
    id: "LOG-201",
    description: "Approved supplier onboarding for GreenGrid Energy",
    performedBy: "Ananya Rao (Super Admin)",
    actionType: "STATUS_CHANGE",
    date: "2026-12-13",
    time: "03:50 PM",
    status: "Success",
  },
  {
    id: "LOG-202",
    description: "Updated tariff rate for Madhapur DC Fast Charger",
    performedBy: "Rohan Verma (Ops Admin)",
    actionType: "UPDATE",
    date: "2026-12-13",
    time: "01:40 PM",
    status: "Success",
  },
  {
    id: "LOG-203",
    description: "Created promotional charging voucher EVWINTER26",
    performedBy: "Ananya Rao (Super Admin)",
    actionType: "CREATE",
    date: "2026-12-12",
    time: "05:15 PM",
    status: "Success",
  },
  {
    id: "LOG-204",
    description: "Initiated manual refund for booking #B-44102",
    performedBy: "Vikram Nair (Finance Admin)",
    actionType: "UPDATE",
    date: "2026-12-12",
    time: "02:08 PM",
    status: "Pending",
  },
  {
    id: "LOG-205",
    description: "Removed expired station maintenance schedule entry",
    performedBy: "Rohan Verma (Ops Admin)",
    actionType: "DELETE",
    date: "2026-12-11",
    time: "07:22 PM",
    status: "Failed",
  },
];

export default function ActivityLogsPage() {
  const [logs] = useState<ActivityLogItem[]>(MOCK_ACTIVITY_LOGS);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState<"ALL" | ActionType>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LogStatus>("ALL");

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((log) => {
      if (actionFilter !== "ALL" && log.actionType !== actionFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && log.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        log.description.toLowerCase().includes(q) ||
        log.performedBy.toLowerCase().includes(q) ||
        log.actionType.toLowerCase().includes(q) ||
        log.status.toLowerCase().includes(q)
      );
    });
  }, [logs, searchQuery, actionFilter, statusFilter]);

  return (
    <div className="ev-logs-page">
      <div className="ev-logs-heading">
        <div>
          <p className="ev-logs-breadcrumb">
            Admin <span>/</span> System <span>/</span> Activity Logs
          </p>
          <h1>Activity Logs</h1>
          <p className="ev-logs-subtitle">
            Audit trail of administrative actions, updates, and system events.
          </p>
        </div>

        <div className="ev-logs-heading-icon">
          <ClipboardList size={22} />
        </div>
      </div>

      <div className="ev-logs-demo-notice">
        <span />
        <span>
          Mock / Demo Data: Showing sample admin audit entries until backend
          activity log endpoints are connected.
        </span>
      </div>

      <div className="ev-logs-panel">
        <div className="ev-logs-panel-heading">
          <div>
            <h2>Admin Audit Trail</h2>
            <p>Search by description or admin, or filter by action and status.</p>
          </div>
          <span className="ev-logs-count">
            {filteredLogs.length} {filteredLogs.length === 1 ? "log" : "logs"}
          </span>
        </div>

        <div className="ev-logs-toolbar">
          <div className="ev-logs-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search activity description, performed by, or action..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="ev-logs-filter">
            <Filter size={15} />
            <select
              aria-label="Filter by action type"
              value={actionFilter}
              onChange={(e) =>
                setActionFilter(e.target.value as "ALL" | ActionType)
              }
            >
              <option value="ALL">All Actions</option>
              <option value="CREATE">CREATE</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
              <option value="STATUS_CHANGE">STATUS_CHANGE</option>
            </select>
          </div>

          <div className="ev-logs-filter">
            <Filter size={15} />
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "ALL" | LogStatus)
              }
            >
              <option value="ALL">All Statuses</option>
              <option value="Success">Success</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="ev-logs-empty">
            <ClipboardList size={24} />
            <strong>No activity logs match your filters</strong>
            <span>Try clearing your search or selecting a different filter.</span>
          </div>
        ) : (
          <div className="ev-logs-table-wrapper">
            <table className="ev-logs-table">
              <thead>
                <tr>
                  <th>ACTIVITY DESCRIPTION</th>
                  <th>PERFORMED BY</th>
                  <th>ACTION TYPE</th>
                  <th>DATE</th>
                  <th>TIME</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="ev-log-desc">{log.description}</td>
                    <td className="ev-log-actor">{log.performedBy}</td>
                    <td>
                      <span
                        className={`ev-log-action ${log.actionType.toLowerCase()}`}
                      >
                        {log.actionType}
                      </span>
                    </td>
                    <td>{log.date}</td>
                    <td>{log.time}</td>
                    <td>
                      <span
                        className={`ev-log-status ${log.status.toLowerCase()}`}
                      >
                        <span />
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}