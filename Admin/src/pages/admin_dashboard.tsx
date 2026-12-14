
import React from "react";
import AdminLayout from "../layouts/admin_layout";
import {
  Users,
  Building2,
  CalendarCheck,
  IndianRupee,
  TrendingUp,
  Activity,
} from "lucide-react";

const overviewCards = [
  {
    title: "Total Users",
    value: "--",
    change: "Awaiting live data",
    icon: Users,
  },
  {
    title: "Charging Stations",
    value: "--",
    change: "Awaiting live data",
    icon: Building2,
  },
  {
    title: "Total Bookings",
    value: "--",
    change: "Awaiting live data",
    icon: CalendarCheck,
  },
  {
    title: "Total Revenue",
    value: "--",
    change: "Awaiting live data",
    icon: IndianRupee,
  },
];

export default function Dashboard() {
  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
      ? "Good afternoon"
      : "Good evening";

  return (
    <AdminLayout>
      <section className="ev-dashboard-welcome">
        <div>
          <p className="ev-page-eyebrow">EVCONNECT OVERVIEW</p>
          <h1>{greeting}, Admin!</h1>
          <p>
            Here's what's happening across your EVConnect platform.
          </p>
        </div>

        <div className="ev-dashboard-date">
          <Activity size={17} />
          <span>Platform overview</span>
        </div>
      </section>

      <section className="ev-kpi-grid">
        {overviewCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="ev-kpi-card" key={card.title}>
              <div className="ev-kpi-top">
                <span>{card.title}</span>
                <div className="ev-kpi-icon">
                  <Icon size={21} />
                </div>
              </div>

              <h2>{card.value}</h2>

              <p>
                <TrendingUp size={14} />
                {card.change}
              </p>
            </div>
          );
        })}
      </section>

      <section className="ev-dashboard-section">
        <div className="ev-section-heading">
          <div>
            <h2>Platform Analytics</h2>
            <p>Monitor the performance of your EVConnect ecosystem.</p>
          </div>
        </div>

        <div className="ev-dashboard-placeholder-grid">
          <div className="ev-dashboard-panel ev-revenue-placeholder">
            <h3>Revenue Overview</h3>
            <p>Revenue trends and time-series chart will appear here.</p>
            <div className="ev-chart-empty">
              <TrendingUp size={35} />
              <span>Revenue analytics coming next</span>
            </div>
          </div>

          <div className="ev-dashboard-panel">
            <h3>Booking Statistics</h3>
            <p>Track booking activity and status distribution.</p>
            <div className="ev-chart-empty">
              <CalendarCheck size={35} />
              <span>Booking analytics coming next</span>
            </div>
          </div>
        </div>
      </section>

      <section className="ev-dashboard-section">
        <div className="ev-section-heading">
          <div>
            <h2>Platform Operations</h2>
            <p>Important activities that may require your attention.</p>
          </div>
        </div>

        <div className="ev-dashboard-placeholder-grid">
          <div className="ev-dashboard-panel">
            <h3>Pending Approvals</h3>
            <div className="ev-chart-empty">
              <Building2 size={32} />
              <span>Supplier and station approvals will appear here.</span>
            </div>
          </div>

          <div className="ev-dashboard-panel">
            <h3>Recent Activity</h3>
            <div className="ev-chart-empty">
              <Activity size={32} />
              <span>Recent platform activities will appear here.</span>
            </div>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
}





// import React from "react";
// import { useNavigate } from "react-router-dom";
// import { Zap, LogOut } from "lucide-react";

// export default function Dashboard() {
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     localStorage.removeItem("evconnect_admin_logged_in");
//     sessionStorage.removeItem("evconnect_admin_logged_in");

//     navigate("/", { replace: true });
//   };

//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         background: "#071B17",
//         color: "#E8F0EB",
//         padding: "30px",
//       }}
//     >
//       <header
//         style={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           flexWrap: "wrap",
//           gap: "16px",
//         }}
//       >
//         <h1>
//           <Zap color="#39EF75" size={28} /> EVConnect Admin
//         </h1>

//         <button
//           onClick={handleLogout}
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap: "8px",
//             padding: "12px 18px",
//             borderRadius: "8px",
//             border: "1px solid #39EF75",
//             background: "transparent",
//             color: "#39EF75",
//             cursor: "pointer",
//           }}
//         >
//           <LogOut size={18} />
//           Logout
//         </button>
//       </header>

//       <main style={{ marginTop: "60px" }}>
//         <h2>Welcome to the Admin Dashboard</h2>
//         <p style={{ color: "#A5B5AC" }}>
//           Your EVConnect administration portal is ready for the next stage.
//         </p>
//       </main>
//     </div>
//   );
// }
