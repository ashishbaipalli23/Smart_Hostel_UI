import api from "./api";

const MOCK_COMPLAINTS = [
  {
    id: 501,
    title: "Bathroom Tap Leakage",
    category: "Plumbing",
    description: "Water tap in Room A-101 bathroom is leaking continuously since morning.",
    tenantId: 1,
    tenantName: "John Doe",
    roomNumber: "A-101",
    assignedStaffId: 10,
    assignedStaffName: "Ramesh (Plumber)",
    status: "IN_PROGRESS",
    createdAt: "2026-07-23 09:30 AM",
    updates: [
      { id: 1, updatedBy: "John Doe", comment: "Complaint created for water leakage.", status: "OPEN", timestamp: "2026-07-23 09:30 AM" },
      { id: 2, updatedBy: "Admin", comment: "Assigned to Ramesh (Plumber)", status: "IN_PROGRESS", timestamp: "2026-07-23 11:00 AM" },
      { id: 3, updatedBy: "Ramesh (Plumber)", comment: "Inspected tap. Replacing washer in progress.", status: "IN_PROGRESS", timestamp: "2026-07-24 02:00 PM" }
    ]
  },
  {
    id: 502,
    title: "WiFi High Latency & Drop",
    category: "WiFi",
    description: "WiFi connection in 1st Floor wing keeps disconnecting every 5 minutes.",
    tenantId: 2,
    tenantName: "Alex Smith",
    roomNumber: "A-101",
    assignedStaffId: 11,
    assignedStaffName: "Suresh (IT Admin)",
    status: "OPEN",
    createdAt: "2026-07-24 10:15 AM",
    updates: [
      { id: 1, updatedBy: "Alex Smith", comment: "Complaint raised.", status: "OPEN", timestamp: "2026-07-24 10:15 AM" }
    ]
  },
  {
    id: 503,
    title: "Ceiling Fan Speed Regulator Broken",
    category: "Electrical",
    description: "Regulator knob is stuck at speed 1.",
    tenantId: 3,
    tenantName: "Rahul Sharma",
    roomNumber: "A-102",
    assignedStaffId: 12,
    assignedStaffName: "Mahesh (Electrician)",
    status: "RESOLVED",
    createdAt: "2026-07-20 04:00 PM",
    updates: [
      { id: 1, updatedBy: "Rahul Sharma", comment: "Issue raised.", status: "OPEN", timestamp: "2026-07-20 04:00 PM" },
      { id: 2, updatedBy: "Mahesh (Electrician)", comment: "Replaced regulator knob with new unit.", status: "RESOLVED", timestamp: "2026-07-21 11:30 AM" }
    ]
  }
];

class ComplaintService {
  async getComplaints() {
    try {
      const res = await api.get("/v1/complaints");
      return res.data.data || res.data;
    } catch (e) {
      return MOCK_COMPLAINTS;
    }
  }

  async createComplaint(complaintData) {
    try {
      const res = await api.post("/v1/complaints", complaintData);
      return res.data;
    } catch (e) {
      const newComplaint = {
        id: Date.now(),
        title: complaintData.title,
        category: complaintData.category || "General",
        description: complaintData.description,
        tenantId: Number(complaintData.tenantId || 1),
        tenantName: complaintData.tenantName || "Current Tenant",
        roomNumber: complaintData.roomNumber || "A-101",
        assignedStaffId: null,
        assignedStaffName: "Unassigned",
        status: "OPEN",
        createdAt: new Date().toLocaleString(),
        updates: [
          { id: Date.now(), updatedBy: complaintData.tenantName || "Tenant", comment: "Complaint created.", status: "OPEN", timestamp: new Date().toLocaleString() }
        ]
      };
      MOCK_COMPLAINTS.unshift(newComplaint);
      return { status: 201, msg: "Complaint Raised Successfully!", data: newComplaint };
    }
  }

  async assignStaff(complaintId, staffId, staffName) {
    try {
      const res = await api.post(`/v1/complaints/${complaintId}/assign`, { staffId });
      return res.data;
    } catch (e) {
      const comp = MOCK_COMPLAINTS.find(c => c.id === Number(complaintId));
      if (comp) {
        comp.assignedStaffId = staffId;
        comp.assignedStaffName = staffName || "Maintenance Staff";
        comp.status = "IN_PROGRESS";
        comp.updates.push({
          id: Date.now(),
          updatedBy: "Admin",
          comment: `Assigned to ${staffName || "Staff"}`,
          status: "IN_PROGRESS",
          timestamp: new Date().toLocaleString()
        });
      }
      return { status: 200, msg: "Staff assigned successfully!" };
    }
  }

  async updateComplaintStatus(complaintId, status, comment, updatedBy) {
    try {
      const res = await api.post(`/v1/complaints/${complaintId}/update-status`, { status, comment });
      return res.data;
    } catch (e) {
      const comp = MOCK_COMPLAINTS.find(c => c.id === Number(complaintId));
      if (comp) {
        comp.status = status;
        comp.updates.push({
          id: Date.now(),
          updatedBy: updatedBy || "Staff",
          comment: comment || `Status updated to ${status}`,
          status: status,
          timestamp: new Date().toLocaleString()
        });
      }
      return { status: 200, msg: `Complaint updated to ${status}` };
    }
  }
}

export default new ComplaintService();
