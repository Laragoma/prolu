
import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import "../styles/admin_dashboard.css";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="ev-admin-layout">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="ev-admin-main">
        <Header onMenuClick={() => setMobileOpen(true)} />

        <main className="ev-admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}