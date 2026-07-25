import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Navbar,
  NavbarBrand,
  Nav,
  NavItem,
  NavLink,
  Button,
  Badge,
  Container,
  Offcanvas,
  OffcanvasHeader,
  OffcanvasBody
} from "reactstrap";
import { FaSignOutAlt, FaBell, FaUser, FaBuilding, FaBars } from "react-icons/fa";
import authService from "../services/authService";
import notificationService from "../services/notificationService";
import Sidebar from "./Sidebar";

const Navigation = () => {
  const navigate = useNavigate();
  const isAuthenticated = authService.isAuthenticated();
  const currentUser = authService.getCurrentUser();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
    }
  }, [isAuthenticated]);

  // Handle click outside to auto-close dropdown popovers
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    const data = await notificationService.getNotifications();
    setNotifications(data);
    setUnreadCount(data.filter((n) => !n.isRead).length);
  };

  const handleLogout = () => {
    authService.logout();
    navigate("/login");
  };

  const toggleMobileDrawer = () => setMobileDrawerOpen(!mobileDrawerOpen);

  // Dynamic viewport-aware positioning function
  const getDropdownPos = (refElement, width = 240) => {
    if (!refElement.current) {
      return {
        position: "absolute",
        top: "calc(100% + 10px)",
        right: 0,
        width: `${width}px`,
        maxWidth: "calc(100vw - 24px)",
        background: "#0f172a",
        border: "1px solid rgba(255, 255, 255, 0.15)",
        borderRadius: "0.85rem",
        zIndex: 1070
      };
    }
    const rect = refElement.current.getBoundingClientRect();
    const isNearLeftEdge = rect.left < width;

    if (isNearLeftEdge) {
      return {
        position: "absolute",
        top: "calc(100% + 10px)",
        left: 0,
        width: `${width}px`,
        maxWidth: "calc(100vw - 24px)",
        background: "#0f172a",
        border: "1px solid rgba(255, 255, 255, 0.15)",
        borderRadius: "0.85rem",
        zIndex: 1070
      };
    }

    return {
      position: "absolute",
      top: "calc(100% + 10px)",
      right: 0,
      width: `${width}px`,
      maxWidth: "calc(100vw - 24px)",
      background: "#0f172a",
      border: "1px solid rgba(255, 255, 255, 0.15)",
      borderRadius: "0.85rem",
      zIndex: 1070
    };
  };

  return (
    <>
      <Navbar
        dark
        expand="md"
        className="py-2.5 px-3 sticky-top"
        style={{
          background: "rgba(15, 23, 42, 0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          zIndex: 1040
        }}
      >
        <Container fluid className="px-2 d-flex align-items-center justify-content-between w-100">
          <div className="d-flex align-items-center">
            {/* Mobile Drawer Hamburger Button */}
            {isAuthenticated && (
              <Button
                color="link"
                className="d-md-none text-light p-1 me-2"
                onClick={toggleMobileDrawer}
              >
                <FaBars size={22} />
              </Button>
            )}

            <NavbarBrand
              tag={Link}
              to={isAuthenticated ? (authService.getUserRole() === "ROLE_TENANT" ? "/payments" : "/dashboard") : "/"}
              className="d-flex align-items-center gap-2 fw-extrabold me-auto me-md-4"
              style={{ color: "#818cf8", fontSize: "1.25rem" }}
            >
              <div
                className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                style={{ background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)", color: "#fff" }}
              >
                <FaBuilding size={18} />
              </div>
              <span className="text-white">Smart</span>
              <span style={{ color: "#6366f1" }}>Hostel</span>
            </NavbarBrand>
          </div>

          {isAuthenticated ? (
            <div className="ms-auto d-flex align-items-center gap-2 gap-md-3">
              {/* Notification Popover Dropdown (Viewport-Aware Smart Position) */}
              <div className="position-relative" ref={notifRef}>
                <button
                  type="button"
                  className="btn btn-link p-2 text-light hover-opacity position-relative border-0 shadow-none"
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    setShowProfileMenu(false);
                  }}
                  aria-label="Notifications"
                >
                  <FaBell size={18} />
                  {unreadCount > 0 && (
                    <Badge
                      color="danger"
                      pill
                      className="position-absolute top-0 start-100 translate-middle"
                      style={{ fontSize: "0.65rem", padding: "0.25em 0.5em" }}
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </button>

                {showNotifications && (
                  <div className="shadow-lg border-secondary" style={getDropdownPos(notifRef, 320)}>
                    <div className="p-3 border-bottom border-secondary d-flex justify-content-between align-items-center" style={{ background: "#1e293b" }}>
                      <span className="fw-bold text-white small">Notifications & Dues</span>
                      <Badge color="primary" pill style={{ fontSize: "0.7rem" }}>
                        {unreadCount} New
                      </Badge>
                    </div>
                    <div className="overflow-auto" style={{ maxHeight: "300px" }}>
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          to="/notifications"
                          onClick={() => setShowNotifications(false)}
                          className={`d-block p-3 border-bottom border-secondary text-decoration-none transition-all ${
                            !n.isRead ? "bg-dark bg-opacity-75" : ""
                          }`}
                          style={{ color: "#f8fafc" }}
                        >
                          <div className="fw-bold text-white small mb-1">{n.title}</div>
                          <div className="text-muted-custom small mb-1" style={{ fontSize: "0.78rem", lineHeight: "1.4" }}>
                            {n.message}
                          </div>
                          <div className="text-end" style={{ fontSize: "0.68rem", color: "#64748b" }}>
                            {n.createdAt}
                          </div>
                        </Link>
                      ))}
                    </div>
                    <div className="p-2 text-center border-top border-secondary" style={{ background: "#0f172a" }}>
                      <Link
                        to="/notifications"
                        onClick={() => setShowNotifications(false)}
                        className="small fw-semibold text-indigo-400 text-decoration-none"
                      >
                        View All Notifications
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Avatar Dropdown (Viewport-Aware Smart Position) */}
              <div className="position-relative" ref={profileRef}>
                <button
                  type="button"
                  className="btn btn-link p-1 text-light border-0 shadow-none d-flex align-items-center"
                  onClick={() => {
                    setShowProfileMenu(!showProfileMenu);
                    setShowNotifications(false);
                  }}
                  aria-label="User Profile"
                >
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow-sm"
                    style={{
                      width: "36px",
                      height: "36px",
                      background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                      fontSize: "0.95rem"
                    }}
                  >
                    {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
                  </div>
                </button>

                {showProfileMenu && (
                  <div className="shadow-lg p-2 border-secondary" style={getDropdownPos(profileRef, 220)}>
                    <div className="text-white fw-bold px-3 py-2 border-bottom border-secondary mb-1 small">
                      {currentUser?.name || "Active Session"}
                    </div>
                    <Link
                      to="/profile"
                      className="d-flex align-items-center gap-2 px-3 py-2 text-light rounded-2 text-decoration-none small hover-bg-dark"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <FaUser className="text-indigo-400" /> View Profile
                    </Link>
                    <Link
                      to="/notifications"
                      className="d-flex align-items-center gap-2 px-3 py-2 text-light rounded-2 text-decoration-none small hover-bg-dark"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <FaBell className="text-amber-400" /> Notifications
                    </Link>
                    <div className="border-bottom border-secondary my-1" />
                    <button
                      type="button"
                      className="btn btn-link text-danger d-flex align-items-center gap-2 px-3 py-2 w-100 text-decoration-none small border-0 text-start shadow-none"
                      onClick={() => {
                        setShowProfileMenu(false);
                        handleLogout();
                      }}
                    >
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Nav className="ms-auto align-items-center gap-3" navbar>
              <NavItem>
                <NavLink tag={Link} to="/" className="text-light fw-medium">
                  Home
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink tag={Link} to="/about" className="text-light fw-medium">
                  About
                </NavLink>
              </NavItem>
              <NavItem>
                <Button color="primary" tag={Link} to="/login" className="btn-indigo px-4">
                  Login
                </Button>
              </NavItem>
            </Nav>
          )}
        </Container>
      </Navbar>

      {/* Mobile Drawer Offcanvas Navigation */}
      <Offcanvas
        isOpen={mobileDrawerOpen}
        toggle={toggleMobileDrawer}
        direction="start"
        style={{ background: "#0f172a", width: "280px" }}
      >
        <OffcanvasHeader toggle={toggleMobileDrawer} className="border-bottom border-secondary text-white fw-bold">
          SmartHostel Menu
        </OffcanvasHeader>
        <OffcanvasBody className="p-0">
          <div onClick={() => setMobileDrawerOpen(false)}>
            <Sidebar isMobile={true} />
          </div>
        </OffcanvasBody>
      </Offcanvas>
    </>
  );
};

export default Navigation;
