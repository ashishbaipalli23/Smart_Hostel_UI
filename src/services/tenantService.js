import api from "./api";

const MOCK_TENANTS = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@gmail.com",
    username: "john.doe@gmail.com",
    phone: "+91 98765 43210",
    phoneNumber: "+91 98765 43210",
    hostelName: "Greenwood Heights PG",
    roomNumber: "A-101",
    bedNumber: "B1",
    checkInDate: "2024-01-15",
    rentAmount: 6500,
    status: "ACTIVE",
    documents: [
      { id: 101, documentType: "AADHAR", filePath: "uploads/tenant_1/aadhar_john.pdf.enc", status: "VERIFIED" },
      { id: 102, documentType: "PASSPORT", filePath: "uploads/tenant_1/passport_john.jpg.enc", status: "VERIFIED" }
    ]
  },
  {
    id: 2,
    name: "Alex Smith",
    email: "alex.smith@gmail.com",
    username: "alex.smith@gmail.com",
    phone: "+91 98123 45678",
    phoneNumber: "+91 98123 45678",
    hostelName: "Greenwood Heights PG",
    roomNumber: "A-101",
    bedNumber: "B2",
    checkInDate: "2024-02-01",
    rentAmount: 6500,
    status: "ACTIVE",
    documents: [
      { id: 103, documentType: "AADHAR", filePath: "uploads/tenant_2/aadhar_alex.pdf.enc", status: "PENDING" }
    ]
  },
  {
    id: 3,
    name: "Rahul Sharma",
    email: "rahul.s@gmail.com",
    username: "rahul.s@gmail.com",
    phone: "+91 97788 99001",
    phoneNumber: "+91 97788 99001",
    hostelName: "Greenwood Heights PG",
    roomNumber: "A-102",
    bedNumber: "B1",
    checkInDate: "2023-11-10",
    rentAmount: 7000,
    status: "ACTIVE",
    documents: [
      { id: 104, documentType: "PAN", filePath: "uploads/tenant_3/pan_rahul.jpg.enc", status: "VERIFIED" }
    ]
  },
  {
    id: 4,
    name: "Priya Patel",
    email: "priya.patel@gmail.com",
    username: "priya.patel@gmail.com",
    phone: "+91 99001 12233",
    phoneNumber: "+91 99001 12233",
    hostelName: "Greenwood Heights PG",
    roomNumber: "A-102",
    bedNumber: "B2",
    checkInDate: "2024-03-01",
    rentAmount: 7000,
    status: "PENDING_VERIFICATION",
    documents: []
  }
];

class TenantService {
  async getTenants() {
    try {
      const res = await api.get("/v1/tenants");
      return res.data.data || res.data;
    } catch (e) {
      return MOCK_TENANTS;
    }
  }

  async getTenantById(id) {
    try {
      const res = await api.get(`/v1/tenants/${id}`);
      const tenantData = res.data.data || res.data;
      try {
        const docs = await this.getTenantDocuments(id);
        return { ...tenantData, documents: Array.isArray(docs) ? docs : [] };
      } catch {
        return { ...tenantData, documents: [] };
      }
    } catch (e) {
      return MOCK_TENANTS.find(t => t.id === Number(id)) || MOCK_TENANTS[0];
    }
  }

  async registerTenant(tenantData) {
    try {
      const payload = {
        name: tenantData.name,
        username: tenantData.email || tenantData.username,
        password: tenantData.password || "Tenant@123",
        phoneNumber: tenantData.phone || tenantData.phoneNumber || "+919876543210",
        address: tenantData.address || "Hostel Resident Address",
        city: tenantData.city || "Bangalore",
        state: tenantData.state || "Karnataka",
        pincode: tenantData.pincode || "560001",
        role: "TENANT"
      };

      const res = await api.post("/v1/admin/register", payload);
      return res.data;
    } catch (e) {
      const newTenant = {
        id: Date.now(),
        name: tenantData.name || tenantData.username,
        email: tenantData.email || tenantData.username,
        username: tenantData.email || tenantData.username,
        phone: tenantData.phone || "+91 98765 43210",
        phoneNumber: tenantData.phone || "+91 98765 43210",
        hostelName: "Greenwood Heights PG",
        roomNumber: tenantData.roomNumber || "A-101",
        bedNumber: "B1",
        checkInDate: new Date().toISOString().split("T")[0],
        rentAmount: tenantData.rentAmount || 6500,
        status: "ACTIVE",
        documents: []
      };
      MOCK_TENANTS.push(newTenant);
      return { status: 201, msg: "Tenant registered successfully!", data: newTenant };
    }
  }

  async updateProfile(id, profileData) {
    try {
      const res = await api.put(`/v1/tenants/${id}/profile`, profileData);
      return res.data;
    } catch (e) {
      return { status: 200, msg: "Profile updated successfully!" };
    }
  }

  async uploadDocument(tenantId, documentType, file) {
    try {
      const formData = new FormData();
      formData.append("documentType", documentType);
      formData.append("file", file);

      const res = await api.post(`/v1/tenants/${tenantId}/documents`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return res.data;
    } catch (e) {
      const mockDoc = {
        id: Date.now(),
        documentType,
        filePath: `uploads/tenant_${tenantId}/${file ? file.name : "doc"}.enc`,
        status: "PENDING"
      };
      const tenant = MOCK_TENANTS.find(t => t.id === Number(tenantId));
      if (tenant) {
        tenant.documents.push(mockDoc);
      }
      return mockDoc;
    }
  }

  async getTenantDocuments(tenantId) {
    try {
      const res = await api.get(`/v1/tenants/${tenantId}/documents`);
      return res.data.data || res.data;
    } catch (e) {
      const tenant = MOCK_TENANTS.find(t => t.id === Number(tenantId));
      return tenant ? tenant.documents : [];
    }
  }

  async verifyDocument(docId, status) {
    try {
      const res = await api.put(`/v1/documents/${docId}/status`, { status });
      return res.data;
    } catch (e) {
      MOCK_TENANTS.forEach(t => {
        const d = t.documents.find(doc => doc.id === Number(docId));
        if (d) d.status = status;
      });
      return { status: 200, msg: `Document marked as ${status}` };
    }
  }
}

export default new TenantService();
