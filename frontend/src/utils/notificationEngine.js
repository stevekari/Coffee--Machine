/**
 * In-App Notification Center Engine
 */

export function getNotifications(userId) {
  try {
    return JSON.parse(localStorage.getItem(`budgetUser_notifications_${userId}`) || "[]");
  } catch {
    return [];
  }
}

export const loadNotifications = getNotifications;

export function saveNotifications(userId, notifications = []) {
  localStorage.setItem(`budgetUser_notifications_${userId}`, JSON.stringify(notifications));
}

export function getUnreadCount(userId) {
  const notifs = getNotifications(userId);
  return notifs.filter((n) => !n.read).length;
}

export function addNotification(userId, { title, message, type = "info", icon = "🔔" }) {
  const current = getNotifications(userId);
  const newNotif = {
    id: "notif_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
    title,
    message,
    type, // 'warning' | 'success' | 'info' | 'badge'
    icon,
    timestamp: new Date().toISOString(),
    read: false,
  };

  const updated = [newNotif, ...current].slice(0, 30);
  saveNotifications(userId, updated);
  return updated;
}

export function markAllAsRead(userId) {
  const current = getNotifications(userId);
  const updated = current.map((n) => ({ ...n, read: true }));
  saveNotifications(userId, updated);
  return updated;
}

export function checkAndTriggerSystemAlerts(userId, { totalSpent, budgetAmount, streak, goals = [] }) {
  const notifications = getNotifications(userId);
  const todayStr = new Date().toDateString();

  // Check 80% budget alert
  if (budgetAmount > 0 && totalSpent / budgetAmount >= 0.8 && totalSpent < budgetAmount) {
    const key = `alert_80_${todayStr}`;
    if (!notifications.some((n) => n.id.includes(key))) {
      addNotification(userId, {
        title: "80% Budget Reached",
        message: `You have used ${( (totalSpent / budgetAmount) * 100 ).toFixed(0)}% of your monthly budget (€${totalSpent.toFixed(2)}).`,
        type: "warning",
        icon: "⚠️",
      });
    }
  }

  // Check 100% budget alert
  if (budgetAmount > 0 && totalSpent >= budgetAmount) {
    const key = `alert_100_${todayStr}`;
    if (!notifications.some((n) => n.id.includes(key))) {
      addNotification(userId, {
        title: "Budget Cap Exceeded",
        message: `You have spent €${totalSpent.toFixed(2)}, reaching your €${budgetAmount.toFixed(2)} budget limit.`,
        type: "warning",
        icon: "🚨",
      });
    }
  }

  // Streak milestone alert
  if (streak > 0 && streak % 3 === 0) {
    const key = `alert_streak_${streak}`;
    if (!notifications.some((n) => n.id.includes(key))) {
      addNotification(userId, {
        title: `${streak}-Day Streak! 🔥`,
        message: `Amazing consistency! You've logged your expenses for ${streak} consecutive days.`,
        type: "badge",
        icon: "🔥",
      });
    }
  }

  // Goal milestone alert
  goals.forEach((goal) => {
    if (goal.targetAmount > 0 && (goal.currentAmount || 0) >= goal.targetAmount) {
      const key = `goal_completed_${goal.id}`;
      if (!notifications.some((n) => n.id.includes(key))) {
        addNotification(userId, {
          title: `Goal Achieved! 🎯`,
          message: `Congratulations! You reached your savings goal for "${goal.title}" (€${goal.targetAmount}).`,
          type: "badge",
          icon: "🎯",
        });
      }
    }
  });
}

export function checkBudgetAlerts({ budgetAmount, totalSpent, streak, userId, goals = [] }) {
  return checkAndTriggerSystemAlerts(userId, { totalSpent, budgetAmount, streak, goals });
}
