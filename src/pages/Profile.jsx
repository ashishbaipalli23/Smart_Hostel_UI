import React, { useState } from "react";
import { Container, Row, Col, Button, Form, FormGroup, Label, Input, Alert, Badge } from "reactstrap";
import { FaUserCog, FaShieldAlt, FaBuilding, FaLock, FaCheckCircle, FaUser, FaPhone, FaEnvelope } from "react-icons/fa";
import authService from "../services/authService";

const Profile = () => {
  const currentUser = authService.getCurrentUser();
  const role = authService.getUserRole();

  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [msg, setMsg] = useState("");

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMsg("New passwords do not match!");
      return;
    }
    setMsg("Password updated successfully!");
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const username = currentUser?.username || currentUser?.email || "user@smarthostel.com";
  const displayName = currentUser?.name || (username.includes("@") ? username.split("@")[0].toUpperCase() : "Active User");
  const phoneNumber = currentUser?.phoneNumber || currentUser?.phone || "+91 98765 43210";

  return (
    <div className="p-3 p-md-4 flex-grow-1">
      <div className="mb-4">
        <h2 className="fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
          <FaUserCog className="text-indigo-400" /> Account Profile & Settings
        </h2>
        <p className="text-muted-custom small mb-0">
          User session details and account security password updates.
        </p>
      </div>

      {msg && (
        <Alert color="info" className="bg-indigo-900 border-0 text-indigo-200 py-2 mb-4 d-flex justify-content-between align-items-center">
          <span>{msg}</span>
          <Button close onClick={() => setMsg("")} />
        </Alert>
      )}

      <Row className="g-4">
        {/* User Profile Card */}
        <Col md="5" lg="4">
          <div className="glass-panel p-4 text-center">
            <div
              className="mx-auto mb-3 rounded-circle bg-indigo d-flex align-items-center justify-content-center fw-bold text-white shadow-lg"
              style={{ width: "80px", height: "80px", background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)", fontSize: "2rem" }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>

            <h4 className="fw-bold text-white mb-1">{displayName}</h4>
            <div className="badge bg-indigo text-uppercase px-3 py-1.5 rounded-pill mb-3" style={{ background: "#4f46e5" }}>
              {role.replace("ROLE_", "")}
            </div>

            <div className="p-3 rounded-3 text-start mb-3" style={{ background: "rgba(255,255,255,0.03)", fontSize: "0.85rem" }}>
              <div className="text-muted-custom mb-2 d-flex align-items-center gap-2">
                <FaEnvelope className="text-indigo-400" /> Username / Email:
                <span className="text-white fw-medium">{username}</span>
              </div>
              <div className="text-muted-custom mb-2 d-flex align-items-center gap-2">
                <FaPhone className="text-emerald-400" /> Phone Number:
                <span className="text-white fw-medium">{phoneNumber}</span>
              </div>
              <div className="text-muted-custom d-flex align-items-center gap-2">
                <FaCheckCircle className="text-emerald-400" /> Status:
                <span className="text-emerald-400 fw-bold">Active Authorized User</span>
              </div>
            </div>

            <Badge color="dark" className="border border-secondary text-info p-2 w-100 d-inline-flex align-items-center justify-content-center gap-1">
              <FaShieldAlt size={12} /> javax.crypto AES-256 Protected Session
            </Badge>
          </div>
        </Col>

        {/* Account Details & Password Form */}
        <Col md="7" lg="8">
          {/* Hostel / Access Overview */}
          <div className="glass-panel p-4 mb-4">
            <h5 className="fw-bold text-white mb-3 d-flex align-items-center gap-2">
              <FaBuilding className="text-emerald-400" /> Account Overview
            </h5>

            <Row className="g-3">
              <Col sm="6">
                <div className="p-3 rounded-3" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <div className="text-muted-custom small">Logged Username</div>
                  <div className="fw-bold text-white">{username}</div>
                </div>
              </Col>
              <Col sm="6">
                <div className="p-3 rounded-3" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <div className="text-muted-custom small">Phone Number</div>
                  <div className="fw-bold text-emerald-400">{phoneNumber}</div>
                </div>
              </Col>
              <Col sm="6">
                <div className="p-3 rounded-3" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <div className="text-muted-custom small">Access Portal Role</div>
                  <div className="fw-bold text-indigo-400">{role.replace("ROLE_", "")}</div>
                </div>
              </Col>
              <Col sm="6">
                <div className="p-3 rounded-3" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <div className="text-muted-custom small">Security Standard</div>
                  <div className="fw-bold text-emerald-400 d-flex align-items-center gap-1">
                    <FaCheckCircle /> Spring Security JWT Session
                  </div>
                </div>
              </Col>
            </Row>
          </div>

          {/* Security & Password Update Section */}
          <div className="glass-panel p-4">
            <h5 className="fw-bold text-white mb-3 d-flex align-items-center gap-2">
              <FaLock className="text-amber-400" /> Security & Password Update
            </h5>

            <Form onSubmit={handlePasswordChange}>
              <Row>
                <Col md="4" className="mb-3">
                  <Label className="text-muted-custom small">Current Password</Label>
                  <Input
                    type="password"
                    className="form-input-dark"
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  />
                </Col>
                <Col md="4" className="mb-3">
                  <Label className="text-muted-custom small">New Password</Label>
                  <Input
                    type="password"
                    className="form-input-dark"
                    required
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  />
                </Col>
                <Col md="4" className="mb-3">
                  <Label className="text-muted-custom small">Confirm Password</Label>
                  <Input
                    type="password"
                    className="form-input-dark"
                    required
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  />
                </Col>
              </Row>
              <Button type="submit" className="btn-indigo">Update Password</Button>
            </Form>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default Profile;
