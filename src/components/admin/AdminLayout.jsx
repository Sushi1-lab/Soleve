import { useState, useEffect } from "react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#F7F6F3]">

      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:ml-64 min-h-screen flex flex-col">

        <AdminHeader
          onMenuClick={() =>
            setSidebarOpen(true)
          }
        />

        <main className="flex-1 p-5 md:p-8 lg:p-10">

          <div className="max-w-[1600px] mx-auto">
            <Outlet />
          </div>

        </main>

        <footer className="px-8 py-5 border-t border-gray-200 text-xs text-gray-400">

          <div className="flex flex-wrap justify-between gap-3">

            <span>
              © {new Date().getFullYear()} SOLEVE.
              All rights reserved.
            </span>

            <span>
              Comfort, Elevated.
            </span>

          </div>

        </footer>

      </div>
    </div>
  );
}