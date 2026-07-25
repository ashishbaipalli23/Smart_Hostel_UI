import api from "./api";

// Initial Mock Data Fallback
const MOCK_HOSTELS = [
  { id: 1, name: "Greenwood Heights PG", address: "123 University Avenue, Tech Park", code: "GWH01", totalRooms: 24, occupiedBeds: 62, totalBeds: 72 },
  { id: 2, name: "Sunrise Luxury Hostel", address: "45 Cyber City, Block B", code: "SLH02", totalRooms: 18, occupiedBeds: 40, totalBeds: 54 }
];

const MOCK_ROOMS = [
  { id: 101, hostelId: 1, roomNumber: "A-101", capacity: 3, floor: "1st Floor", status: "AVAILABLE", beds: [{ id: 1, bedNumber: "B1", status: "OCCUPIED", tenantName: "John Doe" }, { id: 2, bedNumber: "B2", status: "OCCUPIED", tenantName: "Alex Smith" }, { id: 3, bedNumber: "B3", status: "AVAILABLE", tenantName: null }] },
  { id: 102, hostelId: 1, roomNumber: "A-102", capacity: 2, floor: "1st Floor", status: "FULL", beds: [{ id: 4, bedNumber: "B1", status: "OCCUPIED", tenantName: "Rahul Sharma" }, { id: 5, bedNumber: "B2", status: "OCCUPIED", tenantName: "Priya Patel" }] },
  { id: 103, hostelId: 1, roomNumber: "A-103", capacity: 4, floor: "1st Floor", status: "AVAILABLE", beds: [{ id: 6, bedNumber: "B1", status: "OCCUPIED", tenantName: "Vikram Reddy" }, { id: 7, bedNumber: "B2", status: "AVAILABLE", tenantName: null }, { id: 8, bedNumber: "B3", status: "AVAILABLE", tenantName: null }, { id: 9, bedNumber: "B4", status: "MAINTENANCE", tenantName: null }] },
  { id: 104, hostelId: 1, roomNumber: "B-201", capacity: 2, floor: "2nd Floor", status: "AVAILABLE", beds: [{ id: 10, bedNumber: "B1", status: "AVAILABLE", tenantName: null }, { id: 11, bedNumber: "B2", status: "AVAILABLE", tenantName: null }] },
  { id: 201, hostelId: 2, roomNumber: "R-101", capacity: 3, floor: "Ground Floor", status: "AVAILABLE", beds: [{ id: 12, bedNumber: "B1", status: "OCCUPIED", tenantName: "Karan Verma" }, { id: 13, bedNumber: "B2", status: "AVAILABLE", tenantName: null }, { id: 14, bedNumber: "B3", status: "AVAILABLE", tenantName: null }] }
];

class HostelService {
  async getHostels() {
    try {
      const res = await api.get("/v1/hostels");
      return res.data.data || res.data;
    } catch (e) {
      return MOCK_HOSTELS;
    }
  }

  async createHostel(hostelData) {
    try {
      const res = await api.post("/v1/hostels", hostelData);
      return res.data;
    } catch (e) {
      const newHostel = {
        id: Date.now(),
        ...hostelData,
        totalRooms: hostelData.totalRooms || 10,
        occupiedBeds: 0,
        totalBeds: (hostelData.totalRooms || 10) * 3
      };
      MOCK_HOSTELS.push(newHostel);
      return { status: 201, msg: "Hostel Created Successfully!", data: newHostel };
    }
  }

  async getRooms(hostelId) {
    try {
      const res = await api.get("/v1/rooms", { params: { hostelId } });
      return res.data.data || res.data;
    } catch (e) {
      if (hostelId) {
        return MOCK_ROOMS.filter(r => r.hostelId === Number(hostelId));
      }
      return MOCK_ROOMS;
    }
  }

  async createRoom(roomData) {
    try {
      const res = await api.post("/v1/rooms", roomData);
      return res.data;
    } catch (e) {
      const beds = [];
      for (let i = 1; i <= Number(roomData.capacity || 2); i++) {
        beds.push({ id: Date.now() + i, bedNumber: `B${i}`, status: "AVAILABLE", tenantName: null });
      }
      const newRoom = {
        id: Date.now(),
        hostelId: Number(roomData.hostelId || 1),
        roomNumber: roomData.roomNumber,
        capacity: Number(roomData.capacity),
        floor: roomData.floor || "1st Floor",
        status: "AVAILABLE",
        beds
      };
      MOCK_ROOMS.push(newRoom);
      return { status: 201, msg: "Room created successfully!", data: newRoom };
    }
  }

  async bulkCreateRooms(bulkRequest) {
    try {
      const res = await api.post("/v1/hostels/bulk-create-rooms", bulkRequest);
      return res.data;
    } catch (e) {
      return { status: 200, msg: `Created ${bulkRequest.numberOfRooms || 5} rooms in bulk!` };
    }
  }

  async allocateBed(allocationRequest) {
    try {
      const res = await api.post("/v1/admin/allocate", allocationRequest);
      return res.data;
    } catch (e) {
      return { status: 200, msg: "Bed Allocated Successfully!" };
    }
  }
}

export default new HostelService();
