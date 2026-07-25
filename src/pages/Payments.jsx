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
  Alert,
  Badge
} from "reactstrap";
import { FaCreditCard, FaEnvelope, FaPlusCircle, FaCheckCircle, FaExclamationTriangle, FaSearch } from "react-icons/fa";
import paymentService from "../services/paymentService";
import tenantService from "../services/tenantService";
import StatusBadge from "../components/StatusBadge";
import authService from "../services/authService";

const Payments = () => {
  const role = authService.getUserRole();
  const isAdmin = role === "ROLE_ADMIN" || role === "ROLE_SUPER_ADMIN";
  const isTenant = role === "ROLE_TENANT";
  const currentUser = authService.getCurrentUser();

  const [payments, setPayments] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals state
  const [recordModal, setRecordModal] = useState(false);
  const [payOnlineModal, setPayOnlineModal] = useState(false);

  // Forms
  const [recordForm, setRecordForm] = useState({ tenantId: "", amount: 6500, month: "July 2026", paymentMethod: "UPI / GPay" });
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    loadPaymentsData();
  }, []);

  const loadPaymentsData = async () => {
    setLoading(true);
    try {
      const [pList, tList] = await Promise.all([
        paymentService.getPayments(),
        tenantService.getTenants()
      ]);

      const rawPayments = Array.isArray(pList) ? pList : (pList?.data || []);
      const rawTenants = Array.isArray(tList) ? tList : (tList?.data || []);

      const normalizedPayments = rawPayments.map((p) => {
        const tenantObj = p.tenant || rawTenants.find((t) => t.id === p.tenantId);
        return {
          ...p,
          tenantId: p.tenantId || p.tenant?.id,
          tenantName: p.tenantName || tenantObj?.name || tenantObj?.username || "Resident",
          roomNumber: p.roomNumber || tenantObj?.roomNumber || "A-101",
          month: p.month || "Current Month",
          amount: p.amount || 6500,
          status: p.status || "PAID"
        };
      });

      setPayments(normalizedPayments);
      setTenants(rawTenants);
    } catch (e) {
      console.error(e);
      setPayments([]);
      setTenants([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    const selectedTenantObj = tenants.find((t) => t.id === Number(recordForm.tenantId));
    const res = await paymentService.recordPayment({
      ...recordForm,
      tenantName: selectedTenantObj ? selectedTenantObj.name : "Tenant",
      roomNumber: selectedTenantObj ? selectedTenantObj.roomNumber : "A-101"
    });
    setFeedbackMsg(res.msg || "Payment Recorded Successfully!");
    setRecordModal(false);
    loadPaymentsData();
  };

  const handleSendReminder = async (tenantId, month, tenantName) => {
    const res = await paymentService.sendRentReminder(tenantId, month);
    setFeedbackMsg(`SMTP Rent Reminder email sent to ${tenantName} for ${month}!`);
  };

  const handleTenantPayOnline = async (e) => {
    e.preventDefault();
    const res = await paymentService.recordPayment({
      tenantId: currentUser?.id || 1,
      tenantName: currentUser?.name || "Active Resident",
      roomNumber: "A-101",
      amount: 6500,
      month: "July 2026",
      paymentMethod: "UPI / Razorpay"
    });
    setFeedbackMsg("Payment successful! Digital receipt generated.");
    setPayOnlineModal(false);
    loadPaymentsData();
  };

  const filteredPayments = payments.filter((p) => {
    // If logged in as TENANT, strictly restrict to current tenant's own records only
    if (isTenant) {
      const cName = currentUser?.name ? currentUser.name.toLowerCase() : "";
      const cEmail = currentUser?.email ? currentUser.email.toLowerCase() : "";
      const cUser = currentUser?.username ? currentUser.username.toLowerCase() : "";

      const pName = p.tenantName ? p.tenantName.toLowerCase() : "";
      const pTenantUser = p.tenant?.username ? p.tenant.username.toLowerCase() : "";
      const pTenantName = p.tenant?.name ? p.tenant.name.toLowerCase() : "";

      const isMine =
        (cName && pName === cName) ||
        (cEmail && pName === cEmail) ||
        (cUser && pName === cUser) ||
        (cUser && pTenantUser === cUser) ||
        (cName && pTenantName === cName) ||
        (p.tenantId && currentUser?.id && Number(p.tenantId) === Number(currentUser.id)) ||
        (p.tenant?.id && currentUser?.id && Number(p.tenant.id) === Number(currentUser.id));

      if (!isMine) return false;
    }

    const tName = p.tenantName ? p.tenantName.toLowerCase() : "";
    const pMonth = p.month ? p.month.toLowerCase() : "";
    const rNum = p.roomNumber ? p.roomNumber.toLowerCase() : "";
    const sTerm = searchTerm.toLowerCase();

    return tName.includes(sTerm) || pMonth.includes(sTerm) || rNum.includes(sTerm);
  });

  const pendingList = payments.filter((p) => p.status === "PENDING" || p.status === "UNPAID");

  return (
    <div className="p-3 p-md-4 flex-grow-1">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
            <FaCreditCard className="text-rose-400" /> {isTenant ? "My Rent & Payment History" : "Rent & Payment Management"}
          </h2>
          <p className="text-muted-custom small mb-0">
            {isTenant ? "View your monthly rent invoices, payment receipts, and due dates." : "Monthly rent tracking, recorded payments ledger, and SMTP automated reminders."}
          </p>
        </div>

        <div className="d-flex gap-2">
          {isAdmin && (
            <Button className="btn-emerald d-flex align-items-center gap-2" onClick={() => setRecordModal(true)}>
              <FaPlusCircle size={14} /> Record Rent Payment
            </Button>
          )}
          {isTenant && (
            <Button className="btn-indigo d-flex align-items-center gap-2" onClick={() => setPayOnlineModal(true)}>
              <FaCreditCard size={14} /> Pay Monthly Rent
            </Button>
          )}
        </div>
      </div>

      {feedbackMsg && (
        <Alert color="success" className="bg-emerald-900 border-0 text-emerald-200 py-2 mb-4 d-flex justify-content-between align-items-center">
          <span>{feedbackMsg}</span>
          <Button close onClick={() => setFeedbackMsg("")} />
        </Alert>
      )}

      {/* Pending Reminders Card Row for Admin */}
      {isAdmin && pendingList.length > 0 && (
        <div className="glass-panel p-4 mb-4" style={{ borderColor: "rgba(245, 158, 11, 0.3)" }}>
          <div className="d-flex align-items-center gap-2 text-amber-400 mb-3">
            <FaExclamationTriangle size={18} />
            <h5 className="fw-bold mb-0 text-white">Pending Monthly Rent Dues ({pendingList.length})</h5>
          </div>

          <Row className="g-3">
            {pendingList.map((p) => (
              <Col key={p.id} md="6" lg="4">
                <div className="p-3 rounded-3 d-flex justify-content-between align-items-center" style={{ background: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.2)" }}>
                  <div>
                    <div className="fw-bold text-white">{p.tenantName}</div>
                    <div className="text-muted-custom small">Room {p.roomNumber} | Due: {p.month}</div>
                    <div className="fw-bold text-rose-400 mt-1">₹{p.amount?.toLocaleString()}</div>
                  </div>
                  <Button
                    size="sm"
                    className="btn-indigo d-flex align-items-center gap-1"
                    onClick={() => handleSendReminder(p.tenantId || p.tenant?.id, p.month, p.tenantName)}
                  >
                    <FaEnvelope size={12} /> Send SMTP Reminder
                  </Button>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Search Bar */}
      <div className="glass-panel p-3 mb-4">
        <div className="position-relative">
          <Input
            type="text"
            placeholder="Search payment by tenant, month, or room..."
            className="form-input-dark ps-5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FaSearch className="position-absolute text-muted-custom" style={{ top: "14px", left: "16px" }} />
        </div>
      </div>

      {/* Payments History Ledger Table */}
      <div className="glass-panel overflow-hidden">
        <div className="table-responsive">
          <Table className="table-custom">
            <thead>
              <tr>
                <th>Resident</th>
                <th>Room</th>
                <th>Rent Month</th>
                <th>Amount</th>
                <th>Payment Date</th>
                <th>Method</th>
                <th>Status</th>
                <th>Transaction Ref</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((p) => (
                <tr key={p.id}>
                  <td className="fw-bold text-white">{p.tenantName}</td>
                  <td>
                    <span className="badge bg-indigo" style={{ background: "#4f46e5" }}>{p.roomNumber}</span>
                  </td>
                  <td className="text-light fw-medium">{p.month}</td>
                  <td className="fw-bold text-emerald-400">₹{p.amount?.toLocaleString()}</td>
                  <td className="text-muted-custom small">{p.paymentDate || "Not Paid"}</td>
                  <td className="text-muted-custom small">{p.paymentMethod || "-"}</td>
                  <td>
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="text-muted-custom small font-monospace">{p.transactionRef || "-"}</td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center text-muted-custom py-4">
                    No rent payment records found for your account.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal isOpen={recordModal} toggle={() => setRecordModal(!recordModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setRecordModal(false)} className="modal-header-dark text-white fw-bold">
          Record Rent Payment
        </ModalHeader>
        <Form onSubmit={handleRecordPayment}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Select Tenant</Label>
              <Input
                type="select"
                className="form-select-dark"
                required
                value={recordForm.tenantId}
                onChange={(e) => setRecordForm({ ...recordForm, tenantId: e.target.value })}
              >
                <option value="">-- Choose Resident --</option>
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>{t.name || t.username} (Room {t.roomNumber || "A-101"})</option>
                ))}
              </Input>
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Rent Month</Label>
              <Input
                type="text"
                className="form-input-dark"
                value={recordForm.month}
                onChange={(e) => setRecordForm({ ...recordForm, month: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Amount Paid (₹)</Label>
              <Input
                type="number"
                className="form-input-dark"
                value={recordForm.amount}
                onChange={(e) => setRecordForm({ ...recordForm, amount: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Payment Method</Label>
              <Input
                type="select"
                className="form-select-dark"
                value={recordForm.paymentMethod}
                onChange={(e) => setRecordForm({ ...recordForm, paymentMethod: e.target.value })}
              >
                <option value="UPI / GPay">UPI / GPay / PhonePe</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Cash Deposit">Cash Deposit</option>
                <option value="Cheque">Cheque</option>
              </Input>
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setRecordModal(false)}>Cancel</Button>
            <Button className="btn-emerald" type="submit">Record Payment</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Tenant Pay Online Modal */}
      <Modal isOpen={payOnlineModal} toggle={() => setPayOnlineModal(!payOnlineModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setPayOnlineModal(false)} className="modal-header-dark text-white fw-bold">
          Pay Monthly Rent (July 2026)
        </ModalHeader>
        <Form onSubmit={handleTenantPayOnline}>
          <ModalBody>
            <div className="p-3 rounded-3 mb-3 text-center" style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)" }}>
              <div className="text-muted-custom small">Total Rent Due Amount</div>
              <div className="display-6 fw-extrabold text-emerald-400">₹6,500</div>
              <div className="small text-light mt-1">Room A-101 (Greenwood Heights PG)</div>
            </div>

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Choose Payment Method</Label>
              <Input type="select" className="form-select-dark">
                <option value="UPI">Instant UPI (GPay / Paytm / PhonePe)</option>
                <option value="CARD">Credit / Debit Card</option>
                <option value="NB">Net Banking</option>
              </Input>
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setPayOnlineModal(false)}>Cancel</Button>
            <Button className="btn-indigo fw-bold" type="submit">Pay ₹6,500 Now</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  );
};

export default Payments;
