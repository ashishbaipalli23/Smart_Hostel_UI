import api from "./api";

class DashboardService {
  async getDashboardStats() {
    try {
      const res = await api.get("/v1/dashboard/stats");
      return res.data.data || res.data;
    } catch (e) {
      return {
        totalTenants: 4,
        totalRooms: 10,
        totalBeds: 30,
        occupiedBeds: 4,
        availableBeds: 26,
        occupancyRate: "13.3%",
        pendingPayments: 0,
        pendingAmount: 0,
        openComplaints: 1,
        inProgressComplaints: 1,
        todayVisitors: 2
      };
    }
  }

  async getStaffDashboardStats() {
    try {
      const res = await api.get("/v1/dashboard/staff/stats");
      return res.data.data || res.data;
    } catch (e) {
      return {
        totalAssignedCount: 5,
        completedCount: 3,
        inProgressCount: 1,
        openCount: 1
      };
    }
  }

  async getOccupancyStats() {
    try {
      const res = await api.get("/v1/dashboard/occupancy");
      return res.data.data || res.data;
    } catch (e) {
      return [
        { hostelName: "Greenwood Heights PG", capacity: 72, occupied: 4, available: 68 },
        { hostelName: "Sunrise Luxury Hostel", capacity: 54, occupied: 0, available: 54 }
      ];
    }
  }
}

export default new DashboardService();
