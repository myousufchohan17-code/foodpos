import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const titles = {
  "/admin/dashboard": "Dashboard",
  "/dashboard": "Dashboard",
  "/orders": "Orders",
  "/menu": "Menu",
  "/products": "Products",
  "/categories": "Categories",
  "/customers": "Customers",
  "/inventory": "Inventory",
  "/staff": "Staff",
  "/pos": "Point of Sale",
  "/reports": "Reports",
  "/settings": "Settings",
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = titles[location.pathname] || "Admin";
  const isPOS = location.pathname === "/pos";

  return (
    <div className="min-h-screen bg-slate-50">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className="no-print">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      <div className={`flex min-h-screen min-w-0 flex-col lg:ml-64`}>
        <div className="no-print">
          <Navbar
            title={title}
            onMenuClick={() => setSidebarOpen(true)}
          />
        </div>
        <main
          className={`min-w-0 flex-1 overflow-x-hidden ${
            isPOS
              ? "p-3 pb-28 sm:p-4 lg:pb-4"
              : "p-3 pb-6 sm:p-4 sm:pb-6 lg:p-6"
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
