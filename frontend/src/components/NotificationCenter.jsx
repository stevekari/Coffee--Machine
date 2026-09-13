import { useLanguage } from "../LanguageContext";

export default function NotificationCenter({
  isOpen,
  onClose,
  notifications = [],
  onMarkAllAsRead,
}) {
  const { t } = useLanguage();
  if (!isOpen) return null;

  return (
    <div className="bs-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="bs-modal notif-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>🔔</span>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: "#f97316", margin: 0 }}>
              {t("notifications")}
            </h2>
          </div>
          <button type="button" className="sidebar-close-btn" style={{ display: "flex", position: "static" }} onClick={onClose}>
            ✕
          </button>
        </div>

        {notifications.length > 0 && (
          <div style={{ textAlign: "right", marginBottom: 10 }}>
            <button
              type="button"
              style={{ background: "transparent", border: 0, color: "#fb923c", fontSize: 11, cursor: "pointer", fontWeight: 700 }}
              onClick={onMarkAllAsRead}
            >
              ✓ {t("markAllRead")}
            </button>
          </div>
        )}

        <div className="notif-list">
          {notifications.length === 0 ? (
            <div className="empty-state" style={{ padding: "24px 0" }}>
              <div className="empty-state-icon">🔕</div>
              <p className="empty-state-text">You're all caught up! No notifications.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className={`notif-item ${n.read ? "read" : "unread"}`}>
                <span className="notif-icon">{n.icon || "🔔"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h5 className="notif-title">{n.title}</h5>
                    <span className="notif-time">
                      {new Date(n.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="notif-msg">{n.message}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <button type="button" className="secondary-btn" style={{ width: "100%", marginTop: 14 }} onClick={onClose}>
          {t("cancel")}
        </button>
      </div>
    </div>
  );
}

