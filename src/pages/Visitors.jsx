import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Input,
  Alert
} from "reactstrap";
import { FaUserFriends, FaUserPlus, FaSignOutAlt, FaSearch, FaClock } from "react-icons/fa";
import visitorService from "../services/visitorService";
import tenantService from "../services/tenantService";
import StatusBadge from "../components/StatusBadge";

const Visitors = () => {
  const [visitors, setVisitors] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal
  const [registerModal, setRegisterModal] = useState(false);
  const [registerForm, setRegisterForm] = useState({ name: "", phone: "", purpose: "Friend Visit", tenantId: "" });
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    loadVisitorsData();
  }, []);

  const loadVisitorsData = async () => {
    setLoading(true);
    try {
      const [vList, tList] = await Promise.all([
        visitorService.getVisitors(),
        tenantService.getTenants()
      ]);
      setVisitors(vList);
      setTenants(tList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterVisitor = async (e) => {
    e.preventDefault();
    const selTenant = tenants.find((t) => t.id === Number(registerForm.tenantId));
    const res = await visitorService.registerVisitor({
      ...registerForm,
      tenantName: selTenant ? selTenant.name : "Resident",
      roomNumber: selTenant ? selTenant.roomNumber : "A-101"
    });
    setFeedbackMsg(res.msg || "Visitor Entry Registered!");
    setRegisterModal(false);
    loadVisitorsData();
  };

  const handleCheckout = async (id) => {
    const res = await visitorService.checkoutVisitor(id);
    setFeedbackMsg(res.msg || "Visitor checked out!");
    loadVisitorsData();
  };

  const filteredVisitors = visitors.filter(
    (v) =>
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-3 p-md-4 flex-grow-1">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
            <FaUserFriends className="text-indigo-400" /> Visitor Entry Log
          </h2>
          <p className="text-muted-custom small mb-0">
            Real-time hostel gate entry/exit tracking and resident guest verification.
          </p>
        </div>

        <Button className="btn-emerald d-flex align-items-center gap-2" onClick={() => setRegisterModal(true)}>
          <FaUserPlus size={14} /> Log Visitor Entry
        </Button>
      </div>

      {feedbackMsg && (
        <Alert color="success" className="bg-emerald-900 border-0 text-emerald-200 py-2 mb-4 d-flex justify-content-between align-items-center">
          <span>{feedbackMsg}</span>
          <Button close onClick={() => setFeedbackMsg("")} />
        </Alert>
      )}

      {/* Search */}
      <div className="glass-panel p-3 mb-4">
        <div className="position-relative">
          <Input
            type="text"
            placeholder="Search visitor by name, phone, or resident..."
            className="form-input-dark ps-5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FaSearch className="position-absolute text-muted-custom" style={{ top: "14px", left: "16px" }} />
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel overflow-hidden">
        <div className="table-responsive">
          <Table className="table-custom">
            <thead>
              <tr>
                <th>Visitor Details</th>
                <th>Purpose</th>
                <th>Resident (Tenant)</th>
                <th>Room</th>
                <th>Entry Time</th>
                <th>Exit Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredVisitors.map((vis) => (
                <tr key={vis.id}>
                  <td>
                    <div className="fw-bold text-white">{vis.name}</div>
                    <div className="text-muted-custom small">{vis.phone}</div>
                  </td>
                  <td className="text-light small">{vis.purpose}</td>
                  <td className="fw-semibold text-white">{vis.tenantName}</td>
                  <td>
                    <span className="badge bg-indigo" style={{ background: "#4f46e5" }}>{vis.roomNumber}</span>
                  </td>
                  <td className="text-muted-custom small">{vis.entryTime}</td>
                  <td className="text-muted-custom small">{vis.exitTime || "-"}</td>
                  <td>
                    <StatusBadge status={vis.status === "INSIDE" ? "ACTIVE" : "CHECKED_OUT"} />
                  </td>
                  <td>
                    {vis.status === "INSIDE" && (
                      <Button
                        size="sm"
                        color="danger"
                        className="d-flex align-items-center gap-1 py-1 px-2"
                        onClick={() => handleCheckout(vis.id)}
                      >
                        <FaSignOutAlt size={12} /> Check Out
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>

      {/* Register Visitor Modal */}
      <Modal isOpen={registerModal} toggle={() => setRegisterModal(!registerModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setRegisterModal(false)} className="modal-header-dark text-white fw-bold">
          Register Guest / Visitor Entry
        </ModalHeader>
        <Form onSubmit={handleRegisterVisitor}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Visitor Full Name</Label>
              <Input
                type="text"
                placeholder="e.g. Rahul Deshmukh"
                className="form-input-dark"
                required
                value={registerForm.name}
                onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
              />
            </FormGroup>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Phone Number</Label>
              <Input
                type="text"
                placeholder="+91 98220 11223"
                className="form-input-dark"
                required
                value={registerForm.phone}
                onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
              />
            </FormGroup>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Purpose of Visit</Label>
              <Input
                type="text"
                placeholder="Friend Visit / Parent Visit / Parcel Delivery"
                className="form-input-dark"
                value={registerForm.purpose}
                onChange={(e) => setRegisterForm({ ...registerForm, purpose: e.target.value })}
              />
            </FormGroup>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Visiting Resident (Tenant)</Label>
              <Input
                type="select"
                className="form-select-dark"
                required
                value={registerForm.tenantId}
                onChange={(e) => setRegisterForm({ ...registerForm, tenantId: e.target.value })}
              >
                <option value="">-- Choose Tenant --</option>
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} (Room {t.roomNumber})</option>
                ))}
              </Input>
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setRegisterModal(false)}>Cancel</Button>
            <Button className="btn-emerald" type="submit">Log Entry</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  );
};

export default Visitors;
