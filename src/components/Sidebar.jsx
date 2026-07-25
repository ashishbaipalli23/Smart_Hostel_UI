import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaChartPie,
  FaBed,
  FaUsers,
  FaCreditCard,
  FaTools,
  FaUserFriends,
  FaBell,
  FaUserCog,
  FaBuilding,
  FaShieldAlt,
  FaUserShield
} from "react-icons/fa";
import authService from "../services/authService";

const Sidebar = ({ isMobile = false }) => {
  const location = useLocation();
  const role = authService.getUserRole();
  const currentUser = authService.getCurrentUser();

  const navItems = [
    { label: "Admin Analytics", path: "/dashboard", icon: FaChartPie, roles: ["ROLE_ADMIN", "ROLE_SUPER_ADMIN"] },
    { label: "Hostels & Admins", path: "/hostels", icon: FaUserShield, roles: ["ROLE_SUPER_ADMIN"] },
    { label: "Rooms & Beds", path: "/rooms", icon: FaBed, roles: ["ROLE_ADMIN", "ROLE_SUPER_ADMIN"] },
    { label: "Tenants", path: "/tenants", icon: FaUsers, roles: ["ROLE_ADMIN", "ROLE_SUPER_ADMIN"] },
    { label: "Rent & Payments", path: "/payments", icon: FaCreditCard, roles: ["ROLE_ADMIN", "ROLE_SUPER_ADMIN"] },
    { label: "My Rent & Payments", path: "/payments", icon: FaCreditCard, roles: ["ROLE_TENANT"] },
    { label: "Maintenance Dashboard", path: "/complaints", icon: FaTools, roles: ["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF", "ROLE_TENANT"] },
    { label: "Visitor Log", path: "/visitors", icon: FaUserFriends, roles: ["ROLE_ADMIN", "ROLE_SUPER_ADMIN"] },
    { label: "Notifications", path: "/notifications", icon: FaBell, roles: ["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF", "ROLE_TENANT"] },
    { label: "My Profile", path: "/profile", icon: FaUserCog, roles: ["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF", "ROLE_TENANT"] }
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(role));

  const baseClassName = isMobile
    ? "d-flex flex-column p-3 text-white h-100"
    : "d-none d-md-flex flex-column flex-shrink-0 p-3 text-white glass-panel";

  return (
    <aside
      className={baseClassName}
      style={{
        width: isMobile ? "100%" : "260px",
        minHeight: isMobile ? "100%" : "calc(100vh - 72px)",
        borderRadius: 0,
        borderTop: "none",
        borderBottom: "none",
        borderLeft: "none",
        background: "rgba(15, 23, 42, 0.95)"
      }}
    >
      {/* Role Pill */}
      <div className="px-2 py-3 mb-3 rounded-3" style={{ background: "rgba(99, 102, 241, 0.12)", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
        <div className="d-flex align-items-center gap-2">
          <div className="p-2 rounded-circle bg-indigo text-white d-flex align-items-center justify-content-center" style={{ background: "#6366f1", width: "36px", height: "36px" }}>
            <FaShieldAlt size={16} />
          </div>
          <div className="overflow-hidden">
            <div className="fw-bold small text-truncate text-white">{currentUser?.name || "Active User"}</div>
            <div className="badge bg-indigo text-uppercase text-wrap" style={{ fontSize: "0.65rem", background: "#4f46e5" }}>
              {role.replace("ROLE_", "")}
            </div>
          </div>
        </div>
      </div>

      <div className="px-2 mb-2 text-uppercase text-muted-custom fw-bold" style={{ fontSize: "0.7rem", letterSpacing: "0.08em" }}>
        Navigation Menu
      </div>

      <ul className="nav nav-pills flex-column mb-auto gap-1">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <li key={item.label + item.path}>
              <Link
                to={item.path}
                className={`nav-link d-flex align-items-center gap-3 px-3 py-2.5 rounded-3 transition-all ${
                  isActive
                    ? "active bg-indigo text-white shadow-sm fw-semibold"
                    : "text-light opacity-75 hover-opacity-100"
                }`}
                style={{
                  background: isActive ? "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" : "transparent",
                  color: isActive ? "#fff" : "#cbd5e1"
                }}
              >
                <Icon size={18} style={{ color: isActive ? "#fff" : "#818cf8" }} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Quick Info Box */}
      <div className="p-3 mt-4 rounded-3 text-center" style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.06)" }}>
        <FaBuilding className="text-emerald-400 mb-2" size={20} style={{ color: "#34d399" }} />
        <div className="fw-semibold small text-white">Smart Hostel PG</div>
        <div className="small text-muted-custom" style={{ fontSize: "0.75rem" }}>Enterprise SaaS Monolith</div>
      </div>
    </aside>
  );
};

export default Sidebar;
