import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Hostels from "./pages/Hostels";
import Rooms from "./pages/Rooms";
import Tenants from "./pages/Tenants";
import Payments from "./pages/Payments";
import Complaints from "./pages/Complaints";
import Visitors from "./pages/Visitors";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import authService from "./services/authService";

// Higher order component for route protection
const ProtectedRoute = ({ children, allowedRoles }) => {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  
  const role = authService.getUserRole();
  if (allowedRoles && !allowedRoles.includes(role)) {
    // If Tenant tries to access Admin Dashboard/Rooms/Tenants, redirect to Payments
    return <Navigate to="/payments" replace />;
  }
  return children;
};

// Protect routes when already logged in
const PublicOnlyRoute = ({ children }) => {
  if (authService.isAuthenticated()) {
    const role = authService.getUserRole();
    if (role === "ROLE_TENANT") {
      return <Navigate to="/payments" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

// Layout shell component
const AppLayout = () => {
  const location = useLocation();
  const isAuthenticated = authService.isAuthenticated();
  const isPublicPage = ["/", "/about", "/login"].includes(location.pathname);

  return (
    <div className="d-flex flex-column min-vh-100 position-relative" style={{ background: "#090d16" }}>
      {/* Dynamic Background Effects */}
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div
          className="position-absolute rounded-circle"
          style={{
            width: "50rem",
            height: "50rem",
            background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, rgba(99,102,241,0) 70%)",
            top: "-25%",
            left: "-15%"
          }}
        />
        <div
          className="position-absolute rounded-circle"
          style={{
            width: "45rem",
            height: "45rem",
            background: "radial-gradient(circle, rgba(16,185,129,0.08) 0%, rgba(16,185,129,0) 70%)",
            bottom: "-20%",
            right: "-15%"
          }}
        />
      </div>

      <Navbar />

      <div className="d-flex flex-grow-1 position-relative" style={{ zIndex: 1 }}>
        {isAuthenticated && !isPublicPage && <Sidebar />}

        <main className="flex-grow-1 d-flex flex-column min-w-0" style={{ minHeight: "calc(100vh - 120px)" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <Login />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF"]}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hostels"
              element={
                <ProtectedRoute allowedRoles={["ROLE_SUPER_ADMIN"]}>
                  <Hostels />
                </ProtectedRoute>
              }
            />
            <Route
              path="/rooms"
              element={
                <ProtectedRoute allowedRoles={["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF"]}>
                  <Rooms />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenants"
              element={
                <ProtectedRoute allowedRoles={["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF"]}>
                  <Tenants />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments"
              element={
                <ProtectedRoute allowedRoles={["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF", "ROLE_TENANT"]}>
                  <Payments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/complaints"
              element={
                <ProtectedRoute allowedRoles={["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF", "ROLE_TENANT"]}>
                  <Complaints />
                </ProtectedRoute>
              }
            />
            <Route
              path="/visitors"
              element={
                <ProtectedRoute allowedRoles={["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF"]}>
                  <Visitors />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute allowedRoles={["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF", "ROLE_TENANT"]}>
                  <Notifications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRoles={["ROLE_ADMIN", "ROLE_SUPER_ADMIN", "ROLE_STAFF", "ROLE_TENANT"]}>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <Footer />
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
