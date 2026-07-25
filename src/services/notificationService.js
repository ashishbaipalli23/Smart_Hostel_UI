import api from "./api";

const MOCK_NOTIFICATIONS = [
  { id: 1, type: "RENT_REMINDER", title: "Rent Due Reminder", message: "Your rent payment of ₹6,500 for July 2026 is due in 3 days.", createdAt: "2 hours ago", isRead: false },
  { id: 2, type: "COMPLAINT_UPDATE", title: "Complaint #501 In Progress", message: "Ramesh (Plumber) has been assigned to your complaint 'Bathroom Tap Leakage'.", createdAt: "Yesterday", isRead: false },
  { id: 3, type: "ANNOUNCEMENT", title: "Water Supply Maintenance", message: "Main tank cleaning scheduled for Sunday, 10 AM to 1 PM. Please store water.", createdAt: "2 days ago", isRead: true },
  { id: 4, type: "VISITOR", title: "Visitor Entry Alert", message: "Rahul Deshmukh checked in as your visitor at 11:30 AM.", createdAt: "3 hours ago", isRead: true }
];

class NotificationService {
  async getNotifications() {
    try {
      const res = await api.get("/v1/notifications");
      return res.data.data || res.data;
    } catch (e) {
      return MOCK_NOTIFICATIONS;
    }
  }

  async markAsRead(id) {
    try {
      const res = await api.put(`/v1/notifications/${id}/read`);
      return res.data;
    } catch (e) {
      const notif = MOCK_NOTIFICATIONS.find(n => n.id === Number(id));
      if (notif) notif.isRead = true;
      return { status: 200, msg: "Notification marked as read" };
    }
  }

  async markAllAsRead() {
    MOCK_NOTIFICATIONS.forEach(n => n.isRead = true);
    return { status: 200, msg: "All notifications marked as read" };
  }
}

export default new NotificationService();
