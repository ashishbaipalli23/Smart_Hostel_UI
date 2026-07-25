import React, { useState, useEffect } from "react";
import { Container, Row, Col, Button, Badge } from "reactstrap";
import { FaBell, FaCheckDouble, FaCreditCard, FaTools, FaBullhorn, FaUserFriends } from "react-icons/fa";
import notificationService from "../services/notificationService";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    const data = await notificationService.getNotifications();
    setNotifications(data);
  };

  const handleMarkAsRead = async (id) => {
    await notificationService.markAsRead(id);
    loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead();
    loadNotifications();
  };

  const getIcon = (type) => {
    switch (type) {
      case "RENT_REMINDER": return <FaCreditCard className="text-rose-400" size={18} />;
      case "COMPLAINT_UPDATE": return <FaTools className="text-amber-400" size={18} />;
      case "ANNOUNCEMENT": return <FaBullhorn className="text-indigo-400" size={18} />;
      case "VISITOR": return <FaUserFriends className="text-emerald-400" size={18} />;
      default: return <FaBell className="text-indigo-400" size={18} />;
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === "ALL") return true;
    return n.type === filter;
  });

  return (
    <div className="p-3 p-md-4 flex-grow-1">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
            <FaBell className="text-indigo-400" /> Notifications & Alerts
          </h2>
          <p className="text-muted-custom small mb-0">
            System announcements, rent due reminders, and complaint progress updates.
          </p>
        </div>

        <Button outline className="btn-outline-glass d-flex align-items-center gap-2" onClick={handleMarkAllRead}>
          <FaCheckDouble size={14} /> Mark All as Read
        </Button>
      </div>

      <div className="glass-panel p-4">
        <div className="d-flex flex-column gap-3">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-3 d-flex align-items-start justify-content-between gap-3 border transition-all ${
                !n.isRead ? "bg-indigo-900 border-indigo-500" : "bg-dark border-secondary opacity-75"
              }`}
              style={{
                background: !n.isRead ? "rgba(99, 102, 241, 0.08)" : "rgba(255, 255, 255, 0.02)",
                borderColor: !n.isRead ? "rgba(99, 102, 241, 0.25)" : "rgba(255, 255, 255, 0.06)"
              }}
            >
              <div className="d-flex align-items-start gap-3">
                <div className="p-2.5 rounded-3" style={{ background: "rgba(255,255,255,0.05)" }}>
                  {getIcon(n.type)}
                </div>
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="fw-bold text-white">{n.title}</span>
                    {!n.isRead && (
                      <Badge color="danger" pill style={{ fontSize: "0.6rem" }}>NEW</Badge>
                    )}
                  </div>
                  <div className="text-light small mb-1">{n.message}</div>
                  <div className="text-muted-custom" style={{ fontSize: "0.7rem" }}>{n.createdAt}</div>
                </div>
              </div>

              {!n.isRead && (
                <Button
                  size="sm"
                  className="btn-outline-glass text-nowrap py-1 px-2"
                  onClick={() => handleMarkAsRead(n.id)}
                >
                  Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
