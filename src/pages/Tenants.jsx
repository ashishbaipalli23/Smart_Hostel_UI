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
import { FaUsers, FaUserPlus, FaSearch, FaFileAlt, FaShieldAlt, FaCheckCircle, FaTimesCircle, FaUpload, FaEye, FaLock } from "react-icons/fa";
import tenantService from "../services/tenantService";
import StatusBadge from "../components/StatusBadge";
import authService from "../services/authService";

const Tenants = () => {
  const role = authService.getUserRole();
  const isAdmin = role === "ROLE_ADMIN" || role === "ROLE_SUPER_ADMIN";

  const [tenants, setTenants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals state
  const [registerModal, setRegisterModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);

  // Forms & Upload
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "Tenant@123",
    phone: "+91 98765 43210",
    roomNumber: "A-101",
    rentAmount: 6500
  });
  const [uploadDocType, setUploadDocType] = useState("AADHAR");
  const [selectedFile, setSelectedFile] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    loadTenants();
  }, []);

  const loadTenants = async () => {
    setLoading(true);
    try {
      const data = await tenantService.getTenants();
      const tenantList = Array.isArray(data) ? data : [];

      const enrichedTenants = await Promise.all(
        tenantList.map(async (t) => {
          try {
            const docs = await tenantService.getTenantDocuments(t.id);
            return { ...t, documents: Array.isArray(docs) ? docs : [] };
          } catch {
            return { ...t, documents: [] };
          }
        })
      );
      setTenants(enrichedTenants);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openTenantProfileModal = async (tenant) => {
    try {
      const docs = await tenantService.getTenantDocuments(tenant.id);
      setSelectedTenant({ ...tenant, documents: Array.isArray(docs) ? docs : [] });
    } catch (e) {
      setSelectedTenant({ ...tenant, documents: [] });
    }
    setDetailModal(true);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await tenantService.registerTenant(registerForm);
      setFeedbackMsg(res.msg || res.data || "Tenant registered successfully!");
      setRegisterModal(false);
      setRegisterForm({ name: "", email: "", password: "Tenant@123", phone: "+91 98765 43210", roomNumber: "A-101", rentAmount: 6500 });
      loadTenants();
    } catch (err) {
      setFeedbackMsg(err.response?.data?.message || "Registration failed.");
    }
  };

  const handleDocumentUpload = async (e) => {
    e.preventDefault();
    if (!selectedTenant || !selectedFile) return;
    try {
      await tenantService.uploadDocument(selectedTenant.id, uploadDocType, selectedFile);
      setFeedbackMsg("Document uploaded & encrypted via javax.crypto (AES-256)");
      setSelectedFile(null);

      const docs = await tenantService.getTenantDocuments(selectedTenant.id);
      setSelectedTenant(prev => ({ ...prev, documents: Array.isArray(docs) ? docs : [] }));
      loadTenants();
    } catch (err) {
      setFeedbackMsg("Document upload failed.");
    }
  };

  const handleVerifyDocument = async (docId, status) => {
    await tenantService.verifyDocument(docId, status);
    setFeedbackMsg(`Document verification status updated to ${status}`);
    if (selectedTenant) {
      const docs = await tenantService.getTenantDocuments(selectedTenant.id);
      setSelectedTenant(prev => ({ ...prev, documents: Array.isArray(docs) ? docs : [] }));
    }
    loadTenants();
  };

  const filteredTenants = tenants.filter(
    (t) =>
      (t.name && t.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.email && t.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.username && t.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.roomNumber && t.roomNumber.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-3 p-md-4 flex-grow-1">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
            <FaUsers className="text-emerald-400" /> Tenant Directory & Verification
          </h2>
          <p className="text-muted-custom small mb-0">
            Resident records, sensitive data encryption, and identity proof verification.
          </p>
        </div>

        {isAdmin && (
          <Button className="btn-emerald d-flex align-items-center gap-2" onClick={() => setRegisterModal(true)}>
            <FaUserPlus size={14} /> Register New Tenant
          </Button>
        )}
      </div>

      {feedbackMsg && (
        <Alert color="success" className="bg-emerald-900 border-0 text-emerald-200 py-2 mb-4 d-flex justify-content-between align-items-center">
          <span>{feedbackMsg}</span>
          <Button close onClick={() => setFeedbackMsg("")} />
        </Alert>
      )}

      {/* Search Bar */}
      <div className="glass-panel p-3 mb-4">
        <div className="position-relative">
          <Input
            type="text"
            placeholder="Search tenant by name, email, or room number..."
            className="form-input-dark ps-5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FaSearch className="position-absolute text-muted-custom" style={{ top: "14px", left: "16px" }} />
        </div>
      </div>

      {/* Tenant Directory Table */}
      <div className="glass-panel overflow-hidden">
        <div className="table-responsive">
          <Table className="table-custom">
            <thead>
              <tr>
                <th>Resident Name</th>
                <th>Contact Info</th>
                <th>Room / Allocation</th>
                <th>Monthly Rent</th>
                <th>ID Encryption</th>
                <th>Documents</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map((tenant) => (
                <tr key={tenant.id}>
                  <td>
                    <div className="fw-bold text-white">{tenant.name}</div>
                    <div className="text-muted-custom small" style={{ fontSize: "0.75rem" }}>
                      Check-in: {tenant.checkInDate || tenant.joiningDate || "Active"}
                    </div>
                  </td>
                  <td>
                    <div className="text-light small">{tenant.email || tenant.username}</div>
                    <div className="text-muted-custom small">{tenant.phoneNumber || tenant.phone || "+91 98765 00000"}</div>
                  </td>
                  <td>
                    <span className="badge bg-indigo" style={{ background: "#4f46e5" }}>
                      Room {tenant.roomNumber || "A-101"} ({tenant.bedNumber || "B1"})
                    </span>
                  </td>
                  <td className="fw-bold text-emerald-400">₹{(tenant.rentAmount || 6500).toLocaleString()}</td>
                  <td>
                    <Badge color="dark" className="border border-secondary text-info d-inline-flex align-items-center gap-1" style={{ fontSize: "0.7rem" }}>
                      <FaShieldAlt size={10} /> AES-256 Encrypted
                    </Badge>
                  </td>
                  <td>
                    <span className="small text-light fw-medium">
                      {tenant.documents?.length || 0} File(s)
                    </span>
                  </td>
                  <td>
                    <Button
                      size="sm"
                      className="btn-outline-glass d-flex align-items-center gap-1"
                      onClick={() => openTenantProfileModal(tenant)}
                    >
                      <FaEye size={12} /> View Profile
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>

      {/* Register Tenant Modal */}
      <Modal isOpen={registerModal} toggle={() => setRegisterModal(!registerModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setRegisterModal(false)} className="modal-header-dark text-white fw-bold">
          Register New Hostel Tenant
        </ModalHeader>
        <Form onSubmit={handleRegister}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Full Name</Label>
              <Input
                type="text"
                placeholder="e.g. Rahul Sharma"
                className="form-input-dark"
                required
                value={registerForm.name}
                onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Email Address (Username)</Label>
              <Input
                type="email"
                placeholder="tenant@gmail.com"
                className="form-input-dark"
                required
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small d-flex align-items-center gap-1">
                <FaLock className="text-amber-400" /> Set Tenant Login Password
              </Label>
              <Input
                type="text"
                placeholder="e.g. Tenant@123"
                className="form-input-dark"
                required
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Phone Number</Label>
              <Input
                type="text"
                placeholder="+91 98765 43210"
                className="form-input-dark"
                value={registerForm.phone}
                onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Assign Room</Label>
              <Input
                type="text"
                placeholder="A-101"
                className="form-input-dark"
                value={registerForm.roomNumber}
                onChange={(e) => setRegisterForm({ ...registerForm, roomNumber: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Monthly Rent Amount (₹)</Label>
              <Input
                type="number"
                className="form-input-dark"
                value={registerForm.rentAmount}
                onChange={(e) => setRegisterForm({ ...registerForm, rentAmount: e.target.value })}
              />
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setRegisterModal(false)}>Cancel</Button>
            <Button className="btn-emerald" type="submit">Save & Register Tenant</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Tenant Profile & Document Verification Modal */}
      <Modal isOpen={detailModal} toggle={() => setDetailModal(!detailModal)} size="lg" contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setDetailModal(false)} className="modal-header-dark text-white fw-bold">
          Tenant Profile & Encrypted Documents
        </ModalHeader>
        <ModalBody>
          {selectedTenant && (
            <div>
              <Row className="mb-4">
                <Col md="6">
                  <div className="p-3 rounded-3 mb-3" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <div className="fw-bold text-white h5 mb-1">{selectedTenant.name}</div>
                    <div className="text-muted-custom small mb-1">{selectedTenant.email || selectedTenant.username}</div>
                    <div className="text-muted-custom small">{selectedTenant.phoneNumber || selectedTenant.phone || "+91 98765 00000"}</div>
                  </div>
                </Col>
                <Col md="6">
                  <div className="p-3 rounded-3 mb-3" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <div className="text-muted-custom small mb-1">Hostel Allocation:</div>
                    <div className="fw-bold text-indigo-400">{selectedTenant.hostelName || "Greenwood Heights PG"}</div>
                    <div className="text-light small">Room: {selectedTenant.roomNumber || "A-101"} (Bed: {selectedTenant.bedNumber || "B1"})</div>
                    <div className="text-emerald-400 fw-bold mt-1">Monthly Rent: ₹{selectedTenant.rentAmount || 6500}</div>
                  </div>
                </Col>
              </Row>

              <hr className="border-secondary opacity-25 my-3" />

              {/* Upload Document Section */}
              <div className="mb-4">
                <h6 className="fw-bold text-white mb-2 d-flex align-items-center gap-2">
                  <FaUpload className="text-indigo-400" /> Upload Identity Proof (Encrypted via javax.crypto)
                </h6>
                <Form onSubmit={handleDocumentUpload} className="row g-2 align-items-center">
                  <Col md="4">
                    <Input
                      type="select"
                      className="form-select-dark"
                      value={uploadDocType}
                      onChange={(e) => setUploadDocType(e.target.value)}
                    >
                      <option value="AADHAR">Aadhar Card</option>
                      <option value="PAN">PAN Card</option>
                      <option value="PASSPORT">Passport</option>
                      <option value="DRIVING_LICENSE">Driving License</option>
                      <option value="OTHER">Other ID Proof</option>
                    </Input>
                  </Col>
                  <Col md="5">
                    <Input
                      type="file"
                      className="form-input-dark"
                      onChange={(e) => setSelectedFile(e.target.files[0])}
                    />
                  </Col>
                  <Col md="3">
                    <Button type="submit" className="btn-indigo w-100" disabled={!selectedFile}>
                      Upload & Encrypt
                    </Button>
                  </Col>
                </Form>
              </div>

              {/* Existing Documents List */}
              <h6 className="fw-bold text-white mb-2 d-flex align-items-center gap-2">
                <FaFileAlt className="text-amber-400" /> Verified / Encrypted Documents
              </h6>
              <div className="table-responsive">
                <Table className="table-custom">
                  <thead>
                    <tr>
                      <th>Doc Type</th>
                      <th>Encrypted File Path</th>
                      <th>Verification Status</th>
                      <th>Admin Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedTenant.documents && selectedTenant.documents.length > 0 ? (
                      selectedTenant.documents.map((doc) => (
                        <tr key={doc.id}>
                          <td className="fw-bold text-white">{doc.documentType}</td>
                          <td className="text-muted-custom small font-monospace">{doc.filePath}</td>
                          <td>
                            <StatusBadge status={doc.status} />
                          </td>
                          <td>
                            {isAdmin && doc.status !== "VERIFIED" && (
                              <div className="d-flex gap-1">
                                <Button
                                  size="sm"
                                  color="success"
                                  className="py-0 px-2"
                                  onClick={() => handleVerifyDocument(doc.id, "VERIFIED")}
                                >
                                  Verify
                                </Button>
                                <Button
                                  size="sm"
                                  color="danger"
                                  className="py-0 px-2"
                                  onClick={() => handleVerifyDocument(doc.id, "REJECTED")}
                                >
                                  Reject
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center text-muted-custom py-3">
                          No identity documents uploaded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
            </div>
          )}
        </ModalBody>
        <ModalFooter className="modal-footer-dark">
          <Button color="secondary" onClick={() => setDetailModal(false)}>Close</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default Tenants;
