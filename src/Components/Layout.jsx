import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Wallet,
  FileText,
  Users,
  Settings,
  LogOut,
  UserCog,
} from "lucide-react";
import useAuthStore from "../store/authStore";
import { useQuery } from "@tanstack/react-query";
import { getBranches } from "../services/api";

const Layout = () => {
  const user = useAuthStore((state) => state.user);
  const activeBranch = useAuthStore((state) => state.activeBranch);
  const setActiveBranch = useAuthStore((state) => state.setActiveBranch);

  const logout = useAuthStore((state) => state.LogOut);

  const navigate = useNavigate();

  const { data: branchData, isLoading: branchesLoading } = useQuery({
    queryKey: ["branches"],
    queryFn: getBranches,
  });

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Handovers", path: "/handovers", icon: Wallet },
    { name: "Applications", path: "/applications", icon: FileText },
    { name: "Customers", path: "/customers", icon: Users },
    { name: "Centers", path: "/centers", icon: Users },
    { name: "Collectors", path: "/collectors", icon: UserCog },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-20 hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center mr-3">
            <span className="font-bold text-sm">LC</span>
          </div>
          <span className="text-lg font-bold tracking-wide">Lanka Collect</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">
            Logged in as
          </p>
          <p className="text-sm font-medium truncate">
            {user?.name || "Admin"}
          </p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500">Branch:</span>

            {branchesLoading ? (
              <span className="text-sm text-slate-400">Loading...</span>
            ) : (
              <select
                value={activeBranch || ""}
                onChange={(e) => setActiveBranch(e.target.value)}
                disabled={user?.role !== "admin"}
                className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                {branchData?.data?.map((branch) => (
                  <option key={branch._id} value={branch.branchId}>
                    {branch.branchName} ({branch.branchId})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              Role: {user?.role || "Staff"}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center text-sm font-medium text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default Layout;
