import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Input,
  Alert,
  Badge,
  Nav,
  NavItem,
  NavLink
} from "reactstrap";
import { FaTools, FaPlus, FaUserCog, FaClock, FaCheckCircle, FaCommentAlt, FaExclamationCircle } from "react-icons/fa";
import complaintService from "../services/complaintService";
import dashboardService from "../services/dashboardService";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import authService from "../services/authService";

const Complaints = () => {
  const role = authService.getUserRole();
  const isAdmin = role === "ROLE_ADMIN" || role === "ROLE_SUPER_ADMIN";
  const isStaff = role === "ROLE_STAFF";
  const isTenant = role === "ROLE_TENANT";
  const currentUser = authService.getCurrentUser();

  const [complaints, setComplaints] = useState([]);
  const [staffStats, setStaffStats] = useState({ totalAssignedCount: 0, completedCount: 0, inProgressCount: 0, openCount: 0 });
  const [activeTab, setActiveTab] = useState("ALL");
  const [loading, setLoading] = useState(true);

  // Modals state
  const [raiseModal, setRaiseModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [updateModal, setUpdateModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Forms
  const [raiseForm, setRaiseForm] = useState({ title: "", category: "Plumbing", description: "", roomNumber: "A-101" });
  const [assignForm, setAssignForm] = useState({ staffId: 10, staffName: "Ramesh (Plumber)" });
  const [updateForm, setUpdateForm] = useState({ status: "IN_PROGRESS", comment: "" });
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const data = await complaintService.getComplaints();
      const compList = Array.isArray(data) ? data : [];
      setComplaints(compList);

      if (isStaff || isAdmin) {
        const sData = await dashboardService.getStaffDashboardStats();
        if (sData) {
          setStaffStats(sData);
        } else {
          // Calculate dynamically from compList if endpoint is fallback
          const completed = compList.filter(c => c.status === "RESOLVED" || c.status === "CLOSED").length;
          const inProg = compList.filter(c => c.status === "IN_PROGRESS").length;
          const open = compList.filter(c => c.status === "OPEN").length;
          setStaffStats({
            totalAssignedCount: compList.length,
            completedCount: completed,
            inProgressCount: inProg,
            openCount: open
          });
        }
      }
    } catch (e) {
      console.error(e);
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRaiseComplaint = async (e) => {
    e.preventDefault();
    const res = await complaintService.createComplaint({
      ...raiseForm,
      tenantId: currentUser?.id
    });
    setFeedbackMsg(res.msg || "Maintenance complaint submitted successfully!");
    setRaiseModal(false);
    loadComplaints();
  };

  const handleAssignStaff = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    const res = await complaintService.assignStaff(selectedComplaint.id, assignForm.staffId, assignForm.staffName);
    setFeedbackMsg(res.msg || "Staff assigned to complaint!");
    setAssignModal(false);
    loadComplaints();
    const updated = complaints.find((c) => c.id === selectedComplaint.id);
    if (updated) setSelectedComplaint({ ...updated, assignedStaffName: assignForm.staffName, status: "IN_PROGRESS" });
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    const res = await complaintService.updateComplaintStatus(
      selectedComplaint.id,
      updateForm.status,
      updateForm.comment,
      currentUser?.name || "Staff"
    );
    setFeedbackMsg(res.msg || `Complaint marked as ${updateForm.status}`);
    setUpdateModal(false);
    loadComplaints();
  };

  const filteredComplaints = complaints.filter((comp) => {
    if (isTenant) {
      const cName = currentUser?.name ? currentUser.name.toLowerCase() : "";
      const cEmail = currentUser?.email ? currentUser.email.toLowerCase() : "";
      const cUser = currentUser?.username ? currentUser.username.toLowerCase() : "";

      const compTenantName = comp.tenantName ? comp.tenantName.toLowerCase() : "";
      const compTenantUser = comp.tenant?.username ? comp.tenant.username.toLowerCase() : "";
      const compTenantRealName = comp.tenant?.name ? comp.tenant.name.toLowerCase() : "";

      const isMine =
        (cName && compTenantName === cName) ||
        (cEmail && compTenantName === cEmail) ||
        (cUser && compTenantName === cUser) ||
        (cUser && compTenantUser === cUser) ||
        (cName && compTenantRealName === cName) ||
        (comp.tenantId && currentUser?.id && Number(comp.tenantId) === Number(currentUser.id)) ||
        (comp.tenant?.id && currentUser?.id && Number(comp.tenant.id) === Number(currentUser.id));

      if (!isMine) return false;
    }

    if (activeTab === "ALL") return true;
    return comp.status === activeTab;
  });

  return (
    <div className="p-3 p-md-4 flex-grow-1">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
            <FaTools className="text-amber-400" /> Maintenance Dashboard
          </h2>
          <p className="text-muted-custom small mb-0">
            {isStaff ? "Track your assigned maintenance tasks and completed resolutions." : isTenant ? "Report hostel issues and track resolution progress." : "Tenant issue reporting, staff assignment workflow, and resolution tracking."}
          </p>
        </div>

        {!isStaff && (
          <Button className="btn-indigo d-flex align-items-center gap-2" onClick={() => setRaiseModal(true)}>
            <FaPlus size={14} /> Raise New Complaint
          </Button>
        )}
      </div>

      {/* Staff KPI Summary Row */}
      {isStaff && (
        <Row className="g-3 mb-4">
          <Col sm="6" lg="3">
            <StatCard
              title="Assigned Tasks"
              value={staffStats.totalAssignedCount}
              subtitle="Total tasks assigned to you"
              icon={FaTools}
              color="indigo"
            />
          </Col>
          <Col sm="6" lg="3">
            <StatCard
              title="Completed Issues"
              value={staffStats.completedCount}
              subtitle="Resolved & closed by staff"
              icon={FaCheckCircle}
              color="emerald"
              trend="Completed"
            />
          </Col>
          <Col sm="6" lg="3">
            <StatCard
              title="In Progress"
              value={staffStats.inProgressCount}
              subtitle="Active repair jobs"
              icon={FaClock}
              color="amber"
            />
          </Col>
          <Col sm="6" lg="3">
            <StatCard
              title="Pending Open"
              value={staffStats.openCount}
              subtitle="Awaiting action"
              icon={FaExclamationCircle}
              color="rose"
            />
          </Col>
        </Row>
      )}

      {feedbackMsg && (
        <Alert color="success" className="bg-emerald-900 border-0 text-emerald-200 py-2 mb-4 d-flex justify-content-between align-items-center">
          <span>{feedbackMsg}</span>
          <Button close onClick={() => setFeedbackMsg("")} />
        </Alert>
      )}

      {/* Filter Tabs */}
      <div className="glass-panel p-2 mb-4">
        <Nav pills className="gap-2">
          {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((tab) => (
            <NavItem key={tab}>
              <NavLink
                className={`py-2 px-3 rounded-3 cursor-pointer text-nowrap ${
                  activeTab === tab ? "bg-indigo text-white fw-bold shadow-sm" : "text-muted-custom"
                }`}
                style={{ cursor: "pointer", background: activeTab === tab ? "#6366f1" : "transparent" }}
                onClick={() => setActiveTab(tab)}
              >
                {tab.replace("_", " ")}
              </NavLink>
            </NavItem>
          ))}
        </Nav>
      </div>

      {/* Complaints Cards Grid */}
      <Row className="g-4">
        {filteredComplaints.map((comp) => (
          <Col key={comp.id} md="6" xl="4">
            <div className="glass-panel p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="badge bg-secondary opacity-75 text-uppercase" style={{ fontSize: "0.65rem" }}>
                    {comp.category}
                  </span>
                  <StatusBadge status={comp.status} />
                </div>

                <h5 className="fw-bold text-white mb-2">{comp.title}</h5>
                <p className="text-muted-custom small mb-3 text-truncate-3">{comp.description}</p>

                <div className="p-2.5 rounded-3 mb-3" style={{ background: "rgba(255,255,255,0.03)", fontSize: "0.8rem" }}>
                  <div className="text-light">Resident: <span className="fw-semibold text-white">{comp.tenantName || comp.tenant?.name || "Tenant"}</span></div>
                  <div className="text-light">Room: <span className="fw-semibold text-indigo-400">{comp.roomNumber || "A-101"}</span></div>
                  <div className="text-muted-custom mt-1">Assigned: <span className="fw-semibold text-amber-400">{comp.assignedStaffName || comp.assignedStaff?.name || "Unassigned"}</span></div>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center pt-2 border-top border-secondary">
                <span className="text-muted-custom" style={{ fontSize: "0.7rem" }}>
                  <FaClock className="me-1" /> {comp.createdAt || "Recent"}
                </span>

                <div className="d-flex gap-1">
                  <Button
                    size="sm"
                    className="btn-outline-glass py-1 px-2"
                    onClick={() => {
                      setSelectedComplaint(comp);
                      setDetailModal(true);
                    }}
                  >
                    View Timeline
                  </Button>

                  {isAdmin && (
                    <Button
                      size="sm"
                      className="btn-indigo py-1 px-2"
                      onClick={() => {
                        setSelectedComplaint(comp);
                        setAssignModal(true);
                      }}
                    >
                      <FaUserCog size={12} />
                    </Button>
                  )}

                  {(isAdmin || isStaff) && (
                    <Button
                      size="sm"
                      className="btn-emerald py-1 px-2"
                      onClick={() => {
                        setSelectedComplaint(comp);
                        setUpdateModal(true);
                      }}
                    >
                      Update Progress
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Col>
        ))}
        {filteredComplaints.length === 0 && (
          <Col md="12">
            <div className="glass-panel p-4 text-center text-muted-custom">
              No maintenance complaints found.
            </div>
          </Col>
        )}
      </Row>

      {/* Raise Complaint Modal */}
      <Modal isOpen={raiseModal} toggle={() => setRaiseModal(!raiseModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setRaiseModal(false)} className="modal-header-dark text-white fw-bold">
          Raise Maintenance Request
        </ModalHeader>
        <Form onSubmit={handleRaiseComplaint}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Issue Title</Label>
              <Input
                type="text"
                placeholder="e.g. Water tap leaking / Fan noise"
                className="form-input-dark"
                required
                value={raiseForm.title}
                onChange={(e) => setRaiseForm({ ...raiseForm, title: e.target.value })}
              />
            </FormGroup>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Category</Label>
              <Input
                type="select"
                className="form-select-dark"
                value={raiseForm.category}
                onChange={(e) => setRaiseForm({ ...raiseForm, category: e.target.value })}
              >
                <option value="Plumbing">Plumbing (Water / Tap / Washroom)</option>
                <option value="Electrical">Electrical (Fan / Light / Switch)</option>
                <option value="WiFi">WiFi & Internet Network</option>
                <option value="Appliance">Appliance (Water Heater / RO)</option>
                <option value="Furniture">Furniture & Room Cleaning</option>
              </Input>
            </FormGroup>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Room Number</Label>
              <Input
                type="text"
                className="form-input-dark"
                value={raiseForm.roomNumber}
                onChange={(e) => setRaiseForm({ ...raiseForm, roomNumber: e.target.value })}
              />
            </FormGroup>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Issue Description</Label>
              <Input
                type="textarea"
                rows="3"
                placeholder="Provide detailed description of the maintenance issue..."
                className="form-input-dark"
                required
                value={raiseForm.description}
                onChange={(e) => setRaiseForm({ ...raiseForm, description: e.target.value })}
              />
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setRaiseModal(false)}>Cancel</Button>
            <Button className="btn-indigo" type="submit">Submit Complaint</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Assign Staff Modal */}
      <Modal isOpen={assignModal} toggle={() => setAssignModal(!assignModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setAssignModal(false)} className="modal-header-dark text-white fw-bold">
          Assign Maintenance Staff
        </ModalHeader>
        <Form onSubmit={handleAssignStaff}>
          <ModalBody>
            <div className="p-3 rounded-3 mb-3" style={{ background: "rgba(255,255,255,0.03)" }}>
              <div className="fw-bold text-white">{selectedComplaint?.title}</div>
              <div className="text-muted-custom small">Room {selectedComplaint?.roomNumber}</div>
            </div>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Select Staff Member</Label>
              <Input
                type="select"
                className="form-select-dark"
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "10") setAssignForm({ staffId: 10, staffName: "Ramesh (Plumber)" });
                  else if (val === "11") setAssignForm({ staffId: 11, staffName: "Suresh (IT Admin)" });
                  else setAssignForm({ staffId: 12, staffName: "Mahesh (Electrician)" });
                }}
              >
                <option value="10">Ramesh (Plumber)</option>
                <option value="11">Suresh (IT Admin)</option>
                <option value="12">Mahesh (Electrician)</option>
              </Input>
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setAssignModal(false)}>Cancel</Button>
            <Button className="btn-indigo" type="submit">Assign Staff</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Update Status Modal */}
      <Modal isOpen={updateModal} toggle={() => setUpdateModal(!updateModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setUpdateModal(false)} className="modal-header-dark text-white fw-bold">
          Update Complaint Progress
        </ModalHeader>
        <Form onSubmit={handleUpdateStatus}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Update Status</Label>
              <Input
                type="select"
                className="form-select-dark"
                value={updateForm.status}
                onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
              >
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
              </Input>
            </FormGroup>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Progress Comment / Note</Label>
              <Input
                type="textarea"
                rows="3"
                placeholder="Explain resolution steps taken or work in progress..."
                className="form-input-dark"
                required
                value={updateForm.comment}
                onChange={(e) => setUpdateForm({ ...updateForm, comment: e.target.value })}
              />
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setUpdateModal(false)}>Cancel</Button>
            <Button className="btn-emerald" type="submit">Save Update</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Complaint Timeline Drawer Modal */}
      <Modal isOpen={detailModal} toggle={() => setDetailModal(!detailModal)} size="lg" contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setDetailModal(false)} className="modal-header-dark text-white fw-bold">
          Complaint Resolution Timeline
        </ModalHeader>
        <ModalBody>
          {selectedComplaint && (
            <div>
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="fw-bold text-white mb-1">{selectedComplaint.title}</h5>
                  <div className="text-muted-custom small">
                    Room {selectedComplaint.roomNumber} | Raised by {selectedComplaint.tenantName || selectedComplaint.tenant?.name || "Tenant"}
                  </div>
                </div>
                <StatusBadge status={selectedComplaint.status} />
              </div>

              <div className="p-3 rounded-3 mb-4" style={{ background: "rgba(255,255,255,0.03)" }}>
                <div className="text-muted-custom small fw-semibold mb-1">Issue Description:</div>
                <div className="text-light">{selectedComplaint.description}</div>
              </div>

              <h6 className="fw-bold text-white mb-3 d-flex align-items-center gap-2">
                <FaCommentAlt className="text-indigo-400" /> Audit Log & Progress Updates
              </h6>

              <div className="position-relative ps-4 border-start border-secondary ms-2 d-flex flex-column gap-3">
                {selectedComplaint.updates && selectedComplaint.updates.map((up) => (
                  <div key={up.id || Math.random()} className="position-relative">
                    <div
                      className="position-absolute rounded-circle bg-indigo"
                      style={{ width: "12px", height: "12px", left: "-31px", top: "4px", background: "#6366f1" }}
                    />
                    <div className="fw-bold text-white small">{up.updatedBy}</div>
                    <div className="text-light small">{up.comment}</div>
                    <div className="text-muted-custom" style={{ fontSize: "0.7rem" }}>
                      {up.timestamp || up.updatedAt} | Status: {up.status}
                    </div>
                  </div>
                ))}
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

export default Complaints;
