import React from "react";
import { FaCheckCircle, FaClock, FaExclamationCircle, FaTimesCircle, FaTools } from "react-icons/fa";

const StatusBadge = ({ status }) => {
  if (!status) return null;
  const s = String(status).toUpperCase();

  let className = "badge-status ";
  let icon = <FaClock size={12} />;

  switch (s) {
    case "OPEN":
    case "PENDING":
    case "UNPAID":
    case "PENDING_VERIFICATION":
      className += "badge-open";
      icon = <FaExclamationCircle size={12} />;
      break;
    case "IN_PROGRESS":
      className += "badge-in-progress";
      icon = <FaTools size={12} />;
      break;
    case "RESOLVED":
    case "PAID":
    case "ACTIVE":
    case "AVAILABLE":
    case "VERIFIED":
      className += "badge-resolved";
      icon = <FaCheckCircle size={12} />;
      break;
    case "CLOSED":
    case "CHECKED_OUT":
      className += "badge-closed";
      icon = <FaTimesCircle size={12} />;
      break;
    case "OCCUPIED":
    case "REJECTED":
      className += "badge-occupied";
      icon = <FaTimesCircle size={12} />;
      break;
    default:
      className += "badge-open";
      break;
  }

  return (
    <span className={className}>
      {icon} {s.replace("_", " ")}
    </span>
  );
};

export default StatusBadge;
