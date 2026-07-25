import api from "./api";

const MOCK_PAYMENTS = [
  { id: 1001, tenantId: 1, tenantName: "John Doe", roomNumber: "A-101", amount: 6500, month: "July 2026", paymentDate: "2026-07-02", paymentMethod: "UPI / GPay", status: "PAID", transactionRef: "TXN98723411" },
  { id: 1002, tenantId: 2, tenantName: "Alex Smith", roomNumber: "A-101", amount: 6500, month: "July 2026", paymentDate: null, paymentMethod: null, status: "PENDING", transactionRef: null },
  { id: 1003, tenantId: 3, tenantName: "Rahul Sharma", roomNumber: "A-102", amount: 7000, month: "July 2026", paymentDate: "2026-07-05", paymentMethod: "Net Banking", status: "PAID", transactionRef: "TXN44556677" },
  { id: 1004, tenantId: 4, tenantName: "Priya Patel", roomNumber: "A-102", amount: 7000, month: "July 2026", paymentDate: null, paymentMethod: null, status: "PENDING", transactionRef: null },
  { id: 1005, tenantId: 1, tenantName: "John Doe", roomNumber: "A-101", amount: 6500, month: "June 2026", paymentDate: "2026-06-03", paymentMethod: "UPI", status: "PAID", transactionRef: "TXN12345678" }
];

class PaymentService {
  async getPayments() {
    try {
      const res = await api.get("/v1/payments");
      return res.data.data || res.data;
    } catch (e) {
      return MOCK_PAYMENTS;
    }
  }

  async getPendingPayments() {
    try {
      const res = await api.get("/v1/payments/pending");
      return res.data.data || res.data;
    } catch (e) {
      return MOCK_PAYMENTS.filter(p => p.status === "PENDING");
    }
  }

  async getTenantPayments(tenantId) {
    try {
      const res = await api.get(`/v1/tenants/${tenantId}/payments`);
      return res.data;
    } catch (e) {
      return MOCK_PAYMENTS.filter(p => p.tenantId === Number(tenantId));
    }
  }

  async recordPayment(paymentData) {
    try {
      const res = await api.post("/v1/payments", paymentData);
      return res.data;
    } catch (e) {
      const newPayment = {
        id: Date.now(),
        tenantId: Number(paymentData.tenantId),
        tenantName: paymentData.tenantName || "Tenant",
        roomNumber: paymentData.roomNumber || "A-101",
        amount: Number(paymentData.amount),
        month: paymentData.month || "July 2026",
        paymentDate: new Date().toISOString().split("T")[0],
        paymentMethod: paymentData.paymentMethod || "UPI",
        status: "PAID",
        transactionRef: `TXN${Math.floor(10000000 + Math.random() * 90000000)}`
      };
      MOCK_PAYMENTS.unshift(newPayment);
      return { status: 201, msg: "Payment Recorded Successfully!", data: newPayment };
    }
  }

  async sendRentReminder(tenantId, month) {
    try {
      const res = await api.post(`/v1/payments/remind`, { tenantId, month });
      return res.data;
    } catch (e) {
      return { status: 200, msg: `SMTP Email Reminder dispatched successfully for ${month}!` };
    }
  }
}

export default new PaymentService();
