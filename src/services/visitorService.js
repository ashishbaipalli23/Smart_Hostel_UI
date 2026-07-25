import api from "./api";

const MOCK_VISITORS = [
  { id: 1, name: "Rahul Deshmukh", phone: "+91 98220 11223", purpose: "Friend Visit", tenantId: 1, tenantName: "John Doe", roomNumber: "A-101", entryTime: "2026-07-24 11:30 AM", exitTime: null, status: "INSIDE" },
  { id: 2, name: "Suresh Sharma (Parent)", phone: "+91 94221 55667", purpose: "Parent Visit", tenantId: 3, tenantName: "Rahul Sharma", roomNumber: "A-102", entryTime: "2026-07-24 10:00 AM", exitTime: "2026-07-24 01:15 PM", status: "CHECKED_OUT" },
  { id: 3, name: "Amazon Delivery Agent", phone: "+91 88990 00112", purpose: "Parcel Delivery", tenantId: 2, tenantName: "Alex Smith", roomNumber: "A-101", entryTime: "2026-07-24 02:10 PM", exitTime: "2026-07-24 02:25 PM", status: "CHECKED_OUT" }
];

class VisitorService {
  async getVisitors() {
    try {
      const res = await api.get("/v1/visitors");
      return res.data.data || res.data;
    } catch (e) {
      return MOCK_VISITORS;
    }
  }

  async registerVisitor(visitorData) {
    try {
      const res = await api.post("/v1/visitors", visitorData);
      return res.data;
    } catch (e) {
      const newVisitor = {
        id: Date.now(),
        name: visitorData.name,
        phone: visitorData.phone,
        purpose: visitorData.purpose || "Guest Visit",
        tenantId: Number(visitorData.tenantId),
        tenantName: visitorData.tenantName || "Tenant",
        roomNumber: visitorData.roomNumber || "A-101",
        entryTime: new Date().toLocaleString(),
        exitTime: null,
        status: "INSIDE"
      };
      MOCK_VISITORS.unshift(newVisitor);
      return { status: 201, msg: "Visitor Registered Successfully!", data: newVisitor };
    }
  }

  async checkoutVisitor(id) {
    try {
      const res = await api.put(`/v1/visitors/${id}/checkout`);
      return res.data;
    } catch (e) {
      const vis = MOCK_VISITORS.find(v => v.id === Number(id));
      if (vis) {
        vis.exitTime = new Date().toLocaleString();
        vis.status = "CHECKED_OUT";
      }
      return { status: 200, msg: "Visitor Checked Out Successfully!" };
    }
  }
}

export default new VisitorService();
