import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Input,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Badge,
  Alert
} from "reactstrap";
import { FaBuilding, FaUserShield, FaPlusCircle, FaSearch, FaMapMarkerAlt, FaLink } from "react-icons/fa";
import api from "../services/api";

const Hostels = () => {
  const [hostels, setHostels] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  // Modals
  const [hostelModal, setHostelModal] = useState(false);
  const [adminModal, setAdminModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);

  // Form states
  const [hostelForm, setHostelForm] = useState({
    name: "",
    code: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    genderType: "BOYS",
    totalFloors: 4,
    active: true
  });

  const [adminForm, setAdminForm] = useState({
    name: "",
    username: "",
    password: "",
    phoneNumber: "",
    aadhaarNumber: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    role: "ADMIN"
  });

  const [assignForm, setAssignForm] = useState({
    hostelCode: "",
    adminUsername: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [hRes, aRes] = await Promise.all([
        api.get("/super-admin/hostels").catch(() => api.get("/hostels")),
        api.get("/super-admin/admins").catch(() => ({ data: { data: [] } }))
      ]);

      const hData = hRes?.data?.data || hRes?.data || [];
      const aData = aRes?.data?.data || aRes?.data || [];

      setHostels(Array.isArray(hData) ? hData : []);
      setAdmins(Array.isArray(aData) ? aData : []);

      if (hData.length > 0) {
        setAssignForm(prev => ({ ...prev, hostelCode: hData[0].code || "" }));
      }
      if (aData.length > 0) {
        setAssignForm(prev => ({ ...prev, adminUsername: aData[0].username || "" }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHostel = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/super-admin/hostels", hostelForm);
      setFeedbackMsg(res.data?.msg || "Hostel property created successfully!");
      setHostelModal(false);
      loadData();
    } catch (err) {
      setFeedbackMsg(err.response?.data?.message || "Failed to create hostel property.");
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/super-admin/admin/register", adminForm);
      setFeedbackMsg(res.data?.msg || "Hostel Admin registered successfully!");
      setAdminModal(false);
      loadData();
    } catch (err) {
      setFeedbackMsg(err.response?.data?.message || "Failed to register admin.");
    }
  };

  const handleAssignAdmin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(
        `/super-admin/hostels/${assignForm.hostelCode}/assign-admin/${assignForm.adminUsername}`
      );
      setFeedbackMsg(res.data?.msg || "Admin assigned to hostel property successfully!");
      setAssignModal(false);
      loadData();
    } catch (err) {
      setFeedbackMsg(err.response?.data?.message || "Failed to assign admin to hostel.");
    }
  };

  const filteredHostels = hostels.filter(
    (h) =>
      (h.name && h.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (h.code && h.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (h.city && h.city.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-3 p-md-4 flex-grow-1">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
            <FaUserShield className="text-indigo-400" /> Super Admin Control Center
          </h2>
          <p className="text-muted-custom small mb-0">
            Create hostels, manage administrators, and assign multi-property access controls.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Button className="btn-indigo d-flex align-items-center gap-2" onClick={() => setHostelModal(true)}>
            <FaPlusCircle size={14} /> Create Hostel Property
          </Button>
          <Button className="btn-emerald d-flex align-items-center gap-2" onClick={() => setAdminModal(true)}>
            <FaUserShield size={14} /> Register Admin
          </Button>
          <Button className="btn-outline-glass d-flex align-items-center gap-2" onClick={() => setAssignModal(true)}>
            <FaLink size={14} /> Assign Admin to Hostel
          </Button>
        </div>
      </div>

      {feedbackMsg && (
        <Alert color="info" className="bg-indigo bg-opacity-25 border-0 text-white py-2 mb-4 d-flex justify-content-between align-items-center">
          <span>{feedbackMsg}</span>
          <Button close onClick={() => setFeedbackMsg("")} />
        </Alert>
      )}

      {/* Search Bar */}
      <div className="glass-panel p-3 mb-4">
        <div className="position-relative">
          <Input
            type="text"
            placeholder="Search hostels by property name, code, or city..."
            className="form-input-dark ps-5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FaSearch className="position-absolute text-muted-custom" style={{ top: "14px", left: "16px" }} />
        </div>
      </div>

      {/* Hostels & Admins Directory Table */}
      <div className="glass-panel overflow-hidden">
        <div className="table-responsive">
          <Table className="table-custom">
            <thead>
              <tr>
                <th>Property Code</th>
                <th>Hostel Name</th>
                <th>City / Location</th>
                <th>Gender Type</th>
                <th>Floors</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredHostels.map((h) => (
                <tr key={h.id || h.code}>
                  <td className="fw-bold text-indigo-400 font-monospace">{h.code}</td>
                  <td>
                    <div className="fw-bold text-white">{h.name}</div>
                    <div className="text-muted-custom small" style={{ fontSize: "0.75rem" }}>
                      <FaMapMarkerAlt className="me-1 text-emerald-400" /> {h.address}
                    </div>
                  </td>
                  <td className="text-white small">{h.city}, {h.state}</td>
                  <td>
                    <Badge color="indigo" className="text-uppercase" style={{ background: "#6366f1" }}>
                      {h.genderType || "MIXED"}
                    </Badge>
                  </td>
                  <td className="text-white small">{h.totalFloors || 3} Floors</td>
                  <td>
                    <Badge color="success" className="bg-emerald bg-opacity-25 text-emerald-400 border border-emerald-500">
                      ACTIVE
                    </Badge>
                  </td>
                </tr>
              ))}
              {filteredHostels.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted-custom py-4">
                    No hostel properties found. Click "Create Hostel Property" above to add your first hostel.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>

      {/* Create Hostel Modal */}
      <Modal isOpen={hostelModal} toggle={() => setHostelModal(!hostelModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setHostelModal(false)} className="modal-header-dark text-white fw-bold">
          Create New Hostel Property
        </ModalHeader>
        <Form onSubmit={handleCreateHostel}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Hostel Code (Unique)</Label>
              <Input
                type="text"
                placeholder="e.g. HST-BLR-01"
                className="form-input-dark"
                required
                value={hostelForm.code}
                onChange={(e) => setHostelForm({ ...hostelForm, code: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Property Name</Label>
              <Input
                type="text"
                placeholder="e.g. Greenwood Luxury Heights PG"
                className="form-input-dark"
                required
                value={hostelForm.name}
                onChange={(e) => setHostelForm({ ...hostelForm, name: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Street Address</Label>
              <Input
                type="text"
                placeholder="e.g. 100 Feet Road, Indiranagar"
                className="form-input-dark"
                value={hostelForm.address}
                onChange={(e) => setHostelForm({ ...hostelForm, address: e.target.value })}
              />
            </FormGroup>
            <Row>
              <Col md="6">
                <FormGroup className="mb-3">
                  <Label className="text-muted-custom small">City</Label>
                  <Input
                    type="text"
                    placeholder="Bangalore"
                    className="form-input-dark"
                    value={hostelForm.city}
                    onChange={(e) => setHostelForm({ ...hostelForm, city: e.target.value })}
                  />
                </FormGroup>
              </Col>
              <Col md="6">
                <FormGroup className="mb-3">
                  <Label className="text-muted-custom small">State</Label>
                  <Input
                    type="text"
                    placeholder="Karnataka"
                    className="form-input-dark"
                    value={hostelForm.state}
                    onChange={(e) => setHostelForm({ ...hostelForm, state: e.target.value })}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col md="6">
                <FormGroup className="mb-3">
                  <Label className="text-muted-custom small">Gender Type</Label>
                  <Input
                    type="select"
                    className="form-select-dark"
                    value={hostelForm.genderType}
                    onChange={(e) => setHostelForm({ ...hostelForm, genderType: e.target.value })}
                  >
                    <option value="BOYS">Boys Hostel</option>
                    <option value="GIRLS">Girls Hostel</option>
                    <option value="CO_ED">Co-Ed / Unisex PG</option>
                  </Input>
                </FormGroup>
              </Col>
              <Col md="6">
                <FormGroup className="mb-3">
                  <Label className="text-muted-custom small">Total Floors</Label>
                  <Input
                    type="number"
                    className="form-input-dark"
                    value={hostelForm.totalFloors}
                    onChange={(e) => setHostelForm({ ...hostelForm, totalFloors: parseInt(e.target.value) || 1 })}
                  />
                </FormGroup>
              </Col>
            </Row>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setHostelModal(false)}>Cancel</Button>
            <Button className="btn-indigo" type="submit">Create Hostel</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Register Admin Modal */}
      <Modal isOpen={adminModal} toggle={() => setAdminModal(!adminModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setAdminModal(false)} className="modal-header-dark text-white fw-bold">
          Register New Hostel Administrator
        </ModalHeader>
        <Form onSubmit={handleCreateAdmin}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Full Name</Label>
              <Input
                type="text"
                placeholder="e.g. Vikramaditya Rao"
                className="form-input-dark"
                required
                value={adminForm.name}
                onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Username (Email ID)</Label>
              <Input
                type="email"
                placeholder="admin@smarthostel.com"
                className="form-input-dark"
                required
                value={adminForm.username}
                onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Password</Label>
              <Input
                type="password"
                placeholder="Secure password"
                className="form-input-dark"
                required
                value={adminForm.password}
                onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Phone Number</Label>
              <Input
                type="text"
                placeholder="+91 98765 00000"
                className="form-input-dark"
                value={adminForm.phoneNumber}
                onChange={(e) => setAdminForm({ ...adminForm, phoneNumber: e.target.value })}
              />
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setAdminModal(false)}>Cancel</Button>
            <Button className="btn-emerald" type="submit">Save Admin</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Assign Admin to Hostel Modal */}
      <Modal isOpen={assignModal} toggle={() => setAssignModal(!assignModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setAssignModal(false)} className="modal-header-dark text-white fw-bold">
          Assign Admin to Property
        </ModalHeader>
        <Form onSubmit={handleAssignAdmin}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Select Property Code</Label>
              <Input
                type="select"
                className="form-select-dark"
                value={assignForm.hostelCode}
                onChange={(e) => setAssignForm({ ...assignForm, hostelCode: e.target.value })}
              >
                {hostels.map((h) => (
                  <option key={h.id || h.code} value={h.code}>
                    {h.code} - {h.name}
                  </option>
                ))}
              </Input>
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Select Admin Username</Label>
              <Input
                type="select"
                className="form-select-dark"
                value={assignForm.adminUsername}
                onChange={(e) => setAssignForm({ ...assignForm, adminUsername: e.target.value })}
              >
                {admins.map((a) => (
                  <option key={a.id || a.username} value={a.username}>
                    {a.name} ({a.username})
                  </option>
                ))}
                {admins.length === 0 && (
                  <option value="admin@smarthostel.com">admin@smarthostel.com</option>
                )}
              </Input>
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setAssignModal(false)}>Cancel</Button>
            <Button className="btn-indigo" type="submit">Assign Admin</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  );
};

export default Hostels;
