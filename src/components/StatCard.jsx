import React from "react";

const StatCard = ({ title, value, subtitle, icon: Icon, color = "indigo", trend }) => {
  const gradientMap = {
    indigo: "linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(79,70,229,0.05) 100%)",
    emerald: "linear-gradient(135deg, rgba(16,185,129,0.2) 0%, rgba(5,150,105,0.05) 100%)",
    amber: "linear-gradient(135deg, rgba(245,158,11,0.2) 0%, rgba(217,119,6,0.05) 100%)",
    rose: "linear-gradient(135deg, rgba(239,68,68,0.2) 0%, rgba(220,38,38,0.05) 100%)",
    blue: "linear-gradient(135deg, rgba(59,130,246,0.2) 0%, rgba(37,99,235,0.05) 100%)"
  };

  const iconColorMap = {
    indigo: "#818cf8",
    emerald: "#34d399",
    amber: "#fbbf24",
    rose: "#f87171",
    blue: "#60a5fa"
  };

  return (
    <div
      className="glass-panel glass-panel-hover p-4 h-100 position-relative overflow-hidden"
      style={{ background: gradientMap[color] || gradientMap.indigo }}
    >
      <div className="d-flex align-items-center justify-content-between mb-3">
        <span className="text-muted-custom small fw-semibold text-uppercase" style={{ letterSpacing: '0.05em' }}>
          {title}
        </span>
        {Icon && (
          <div
            className="p-2.5 rounded-3 d-flex align-items-center justify-content-center"
            style={{ background: 'rgba(255,255,255,0.08)', color: iconColorMap[color] || '#fff' }}
          >
            <Icon size={20} />
          </div>
        )}
      </div>

      <div className="d-flex align-items-baseline gap-2 mb-1">
        <h2 className="display-6 fw-extrabold mb-0" style={{ fontSize: '2rem' }}>
          {value}
        </h2>
        {trend && (
          <span className={`small fw-semibold ${trend.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`} style={{ color: trend.startsWith('+') ? '#34d399' : '#f87171' }}>
            {trend}
          </span>
        )}
      </div>

      {subtitle && <p className="text-muted-custom small mb-0">{subtitle}</p>}
    </div>
  );
};

export default StatCard;
