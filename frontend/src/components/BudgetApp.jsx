import { useState, useEffect, useRef, useCallback } from "react";
import { useLanguage } from "../LanguageContext";
import { ThemeToggle } from "../ThemeContext";
import {
  createTransaction,
  deleteTransaction,
  updateTransaction,
  getUserBudgets,
  getUserTransactions,
  createOrUpdateBudget,
} from "../dataApi";

export default function BudgetApp({ userId, username, onLogout }) {
  const { language, t, setShowLanguagePicker } = useLanguage();

  // ── STATE ─────────────────────────────────────────────────────────────────
  const [transactions, setTransactions] = useState([]);
  const [budget, setBudget] = useState(null);
  const [tabMode, setTabMode] = useState("all"); // 'all' | 'daily' | 'weekly' | 'monthly'

  const [displayName, setDisplayName] = useState(() => {
    return localStorage.getItem(`budgetUser_name_${userId}`) || username || "User";
  });

  const [localBudget, setLocalBudget] = useState(() => {
    const stored = localStorage.getItem(`budgetUser_budget_${userId}`);
    return stored ? parseFloat(stored) : null;
  });

  const [localDailyLimit, setLocalDailyLimit] = useState(() => {
    const stored = localStorage.getItem(`budgetUser_daily_${userId}`);
    return stored ? parseFloat(stored) : null;
  });

  const [showSettings, setShowSettings] = useState(false);
  const [settingsName, setSettingsName] = useState(displayName);
  const [settingsBudget, setSettingsBudget] = useState("");
  const [settingsDaily, setSettingsDaily] = useState("");

  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(displayName);
  const nameInputRef = useRef(null);

  // Inline transaction editing
  const [editingTx, setEditingTx] = useState(null); // { id, name, amount, type, category, description }

  const [now, setNow] = useState(new Date());

  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    type: "EXPENSE",
    dateTime: new Date().toISOString().slice(0, 16),
    category: "General",
    reason: "",
  });

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // ── API CALLBACKS ─────────────────────────────────────────────────────────
  const loadBudget = useCallback(async () => {
    try {
      const budgets = await getUserBudgets(userId);
      if (budgets && budgets.length > 0) setBudget(budgets[0]);
    } catch (err) {
      console.error("Error loading budget:", err);
    }
  }, [userId]);

  const loadTransactions = useCallback(async () => {
    try {
      const data = await getUserTransactions(userId);
      setTransactions(data || []);
    } catch (err) {
      console.error("Error loading transactions:", err);
    }
  }, [userId]);

  // ── EFFECTS ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;
    if (!userId) return;

    async function fetchUserData() {
      try {
        const budgets = await getUserBudgets(userId);
        if (isMounted && budgets && budgets.length > 0) setBudget(budgets[0]);
      } catch (err) {
        console.error("Error loading budget:", err);
      }
      try {
        const data = await getUserTransactions(userId);
        if (isMounted) setTransactions(data || []);
      } catch (err) {
        console.error("Error loading transactions:", err);
      }
    }

    fetchUserData();
    return () => {
      isMounted = false;
    };
  }, [userId]);

  useEffect(() => {
    if (editingName && nameInputRef.current) nameInputRef.current.focus();
  }, [editingName]);

  // ── HANDLERS ──────────────────────────────────────────────────────────────
  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.amount) {
      alert(t("pleaseFillNameAmount"));
      return;
    }

    try {
      await createTransaction({
        userId: parseInt(userId),
        name: formData.name,
        amount: parseFloat(formData.amount),
        type: formData.type,
        dateTime: formData.dateTime,
        category: formData.category || "General",
        description: formData.reason,
      });

      setFormData({
        name: "",
        amount: "",
        type: "EXPENSE",
        dateTime: new Date().toISOString().slice(0, 16),
        category: "General",
        reason: "",
      });
      loadTransactions();
    } catch (err) {
      console.error("Error adding transaction:", err);
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      await deleteTransaction(id);
      loadTransactions();
    } catch (err) {
      console.error("Error deleting transaction:", err);
    }
  };

  const handleEditTransaction = async () => {
    if (!editingTx) return;
    try {
      await updateTransaction(editingTx.id, {
        userId: parseInt(userId),
        name: editingTx.name,
        amount: parseFloat(editingTx.amount),
        type: editingTx.type,
        category: editingTx.category,
        description: editingTx.description,
      });
      setEditingTx(null);
      loadTransactions();
    } catch (err) {
      console.error("Error updating transaction:", err);
      // Fallback local update
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === editingTx.id
            ? { ...t, amount: parseFloat(editingTx.amount), type: editingTx.type, name: editingTx.name }
            : t
        )
      );
      setEditingTx(null);
    }
  };

  const handleLogout = () => {
    if (window.confirm(t("areYouSureLogout"))) onLogout();
  };

  const commitNameEdit = async () => {
    const trimmed = tempName.trim() || username;
    setDisplayName(trimmed);
    localStorage.setItem(`budgetUser_name_${userId}`, trimmed);
    setSettingsName(trimmed);
    setEditingName(false);
  };

  const handleSaveSettings = async () => {
    const trimmed = settingsName.trim() || username;
    setDisplayName(trimmed);
    setTempName(trimmed);
    localStorage.setItem(`budgetUser_name_${userId}`, trimmed);

    let newBudgetVal = localBudget;
    if (settingsBudget && parseFloat(settingsBudget) > 0) {
      newBudgetVal = parseFloat(settingsBudget);
      setLocalBudget(newBudgetVal);
      localStorage.setItem(`budgetUser_budget_${userId}`, String(newBudgetVal));
    }

    let newDailyVal = localDailyLimit;
    if (settingsDaily && parseFloat(settingsDaily) > 0) {
      newDailyVal = parseFloat(settingsDaily);
      setLocalDailyLimit(newDailyVal);
      localStorage.setItem(`budgetUser_daily_${userId}`, String(newDailyVal));
    }

    try {
      if (newBudgetVal && newBudgetVal > 0) {
        await createOrUpdateBudget({
          userId: parseInt(userId),
          user: { id: parseInt(userId) },
          name: trimmed,
          totalBudget: newBudgetVal,
          dailyLimit: newDailyVal || Math.round(newBudgetVal / 30),
          monthlyLimit: newBudgetVal,
        });
        loadBudget();
      }
    } catch (err) {
      console.error("Error updating budget in settings:", err);
    }

    setSettingsBudget("");
    setSettingsDaily("");
    setShowSettings(false);
  };

  // ── CALCULATIONS & FILTERING ──────────────────────────────────────────────
  const getRecentTransactions = (period) => {
    const today = new Date();
    return transactions
      .filter((t) => {
        const txDate = new Date(t.dateTime);
        if (period === "daily") {
          return txDate.toDateString() === today.toDateString();
        } else if (period === "weekly") {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          return txDate >= weekAgo;
        } else if (period === "monthly") {
          return txDate.getMonth() === today.getMonth() && txDate.getFullYear() === today.getFullYear();
        }
        return true;
      })
      .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
  };

  const filteredTransactions = tabMode === "all" ? transactions : getRecentTransactions(tabMode);

  const getDailySpending = () => {
    const today = new Date();
    return transactions
      .filter((t) => t.type === "EXPENSE" && new Date(t.dateTime).toDateString() === today.toDateString())
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  const getMonthlySpending = () => {
    const today = new Date();
    return transactions
      .filter((t) => {
        const txDate = new Date(t.dateTime);
        return t.type === "EXPENSE" && txDate.getMonth() === today.getMonth() && txDate.getFullYear() === today.getFullYear();
      })
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  const totalSpent = transactions.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + parseFloat(t.amount), 0);
  const totalIncome = transactions.filter((t) => t.type === "INCOME").reduce((s, t) => s + parseFloat(t.amount), 0);

  const budgetAmount = localBudget ?? (budget?.totalBudget ?? 0);
  const dailyLimitAmount = localDailyLimit ?? (budget?.dailyLimit ?? (budgetAmount > 0 ? Math.round(budgetAmount / 30) : 50));
  const monthlyLimitAmount = budgetAmount;

  const dailySpent = getDailySpending();
  const monthlySpent = getMonthlySpending();

  const remaining = budgetAmount - totalSpent;
  const percentage = budgetAmount > 0 ? Math.min((totalSpent / budgetAmount) * 100, 100) : 0;

  const gaugePercentage = Math.min(percentage, 100);
  const gaugeAngle = (gaugePercentage / 100) * 180 - 90;
  let gaugeColor = "#22c55e";
  if (gaugePercentage > 80) gaugeColor = "#ef4444";
  else if (gaugePercentage > 50) gaugeColor = "#f97316";

  const locale = { en: "en-GB", es: "es-ES", fr: "fr-FR", pt: "pt-PT" }[language] || "en-GB";
  const timeStr = now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = now.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="budget-app">

      {/* ── SETTINGS MODAL ────────────────────────────────────────── */}
      {showSettings && (
        <div className="bs-modal-backdrop" onClick={() => setShowSettings(false)}>
          <div className="bs-modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 20, letterSpacing: 2, color: "#f97316" }}>
              ⚙️ {t("settings")}
            </h2>

            <label className="auth-label">{t("yourName")}</label>
            <input
              className="bs-form-input"
              type="text"
              value={settingsName}
              onChange={(e) => setSettingsName(e.target.value)}
              placeholder="Enter your name"
              style={{ marginBottom: 14 }}
            />

            <label className="auth-label">{t("monthlyBudget")}</label>
            <input
              className="bs-form-input"
              type="number"
              min="1"
              step="1"
              value={settingsBudget}
              onChange={(e) => setSettingsBudget(e.target.value)}
              placeholder={`${t("current")}: €${budgetAmount > 0 ? budgetAmount.toFixed(2) : t("notSet")}`}
              style={{ marginBottom: 14 }}
            />

            <label className="auth-label">{t("dailyLimit")}</label>
            <input
              className="bs-form-input"
              type="number"
              min="1"
              step="1"
              value={settingsDaily}
              onChange={(e) => setSettingsDaily(e.target.value)}
              placeholder={`${t("current")}: €${dailyLimitAmount.toFixed(2)}`}
              style={{ marginBottom: 20 }}
            />

            <button
              className="bs-language-link"
              onClick={() => {
                setShowSettings(false);
                setShowLanguagePicker(true);
              }}
              type="button"
            >
              {t("language")} <span>EN · ES · FR · PT</span>
            </button>

            <div style={{ marginBottom: 20 }}>
              <ThemeToggle />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                type="button"
                onClick={handleSaveSettings}
                className="btn-submit"
                style={{ flex: 1, padding: "12px 0" }}
              >
                💾 {t("save")}
              </button>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="secondary-btn"
                style={{ flex: 1, padding: "12px 0" }}
              >
                {t("cancel")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setMobileSidebarOpen(false)} />
      )}

      {/* ════════════════════════════════════════════════════════════════════════════
          ORANGE ANIMATED SIDEBAR (Left side with glowing logo & recent items)
          ════════════════════════════════════════════════════════════════════════════ */}
      <aside className={`sidebar ${mobileSidebarOpen ? "sidebar--mobile-open" : ""}`}>
        {/* Mobile Close Button */}
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close menu"
        >
          ✕
        </button>

        {/* Animated Brand Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">💰</div>
          <div style={{ fontWeight: 900, fontSize: 16, letterSpacing: 2, color: "#fff", fontFamily: "'Orbitron', sans-serif" }}>
            BUDGET PRO
          </div>
          <p style={{ fontSize: 10, color: "rgba(255,255,255,0.75)", letterSpacing: 1, marginTop: 4 }}>
            {t("brandSub")}
          </p>
        </div>

        {/* Recent Daily */}
        <div className="sidebar-section">
          <p className="sidebar-section-title">✦ {t("recentDaily") || "RECENT DAILY"}</p>
          {getRecentTransactions("daily").length === 0 ? (
            <p style={{ fontSize: 11, opacity: 0.75, fontStyle: "italic", margin: "4px 0" }}>
              {t("noTransactionsShort") || "No items today"}
            </p>
          ) : (
            getRecentTransactions("daily")
              .slice(0, 3)
              .map((tx) => (
                <div key={tx.id} className="sidebar-transaction">
                  <div>
                    <p className="sidebar-transaction-name">✦ {tx.name}</p>
                    <p className="sidebar-transaction-date">
                      {new Date(tx.dateTime).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <p className="sidebar-transaction-amount">
                    {tx.type === "EXPENSE" ? "-" : "+"}€{parseFloat(tx.amount).toFixed(2)}
                  </p>
                </div>
              ))
          )}
        </div>

        {/* Recent Weekly */}
        <div className="sidebar-section">
          <p className="sidebar-section-title">✦ {t("recentWeekly") || "RECENT WEEKLY"}</p>
          {getRecentTransactions("weekly").length === 0 ? (
            <p style={{ fontSize: 11, opacity: 0.75, fontStyle: "italic", margin: "4px 0" }}>
              {t("noTransactionsShort") || "No items this week"}
            </p>
          ) : (
            getRecentTransactions("weekly")
              .slice(0, 3)
              .map((tx) => (
                <div key={tx.id} className="sidebar-transaction">
                  <div>
                    <p className="sidebar-transaction-name">✦ {tx.name}</p>
                    <p className="sidebar-transaction-date">
                      {new Date(tx.dateTime).toLocaleDateString(locale, { month: "short", day: "numeric" })}
                    </p>
                  </div>
                  <p className="sidebar-transaction-amount">
                    {tx.type === "EXPENSE" ? "-" : "+"}€{parseFloat(tx.amount).toFixed(2)}
                  </p>
                </div>
              ))
          )}
        </div>

        {/* Recent Monthly */}
        <div className="sidebar-section grow">
          <p className="sidebar-section-title">✦ {t("recentMonthly") || "RECENT MONTHLY"}</p>
          {getRecentTransactions("monthly").length === 0 ? (
            <p style={{ fontSize: 11, opacity: 0.75, fontStyle: "italic", margin: "4px 0" }}>
              {t("noTransactionsShort") || "No items this month"}
            </p>
          ) : (
            getRecentTransactions("monthly")
              .slice(0, 3)
              .map((tx) => (
                <div key={tx.id} className="sidebar-transaction">
                  <div>
                    <p className="sidebar-transaction-name">✦ {tx.name}</p>
                    <p className="sidebar-transaction-date">
                      {new Date(tx.dateTime).toLocaleDateString(locale, { month: "short", day: "numeric" })}
                    </p>
                  </div>
                  <p className="sidebar-transaction-amount">
                    {tx.type === "EXPENSE" ? "-" : "+"}€{parseFloat(tx.amount).toFixed(2)}
                  </p>
                </div>
              ))
          )}
        </div>

        {/* Settings & Logout */}
        <div className="sidebar-footer">
          <button
            type="button"
            className="btn-sidebar btn-settings"
            onClick={() => {
              setSettingsName(displayName);
              setSettingsBudget("");
              setSettingsDaily("");
              setShowSettings(true);
              setMobileSidebarOpen(false);
            }}
          >
            ⚙️ {t("settings")}
          </button>
          <button type="button" className="btn-sidebar btn-logout" onClick={handleLogout}>
            🚪 {t("logout")}
          </button>
        </div>
      </aside>

      {/* ════════════════════════════════════════════════════════════════════════════
          MAIN CONTENT AREA (Right Side)
          ════════════════════════════════════════════════════════════════════════════ */}
      <main className="main">
        {/* Mobile Top Header */}
        <div className="mobile-top-bar">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <div className="mobile-brand-title">
            💰 BUDGET PRO
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              className="mobile-icon-btn"
              onClick={() => {
                setSettingsName(displayName);
                setSettingsBudget("");
                setSettingsDaily("");
                setShowSettings(true);
              }}
              title={t("settings")}
            >
              ⚙️
            </button>
          </div>
        </div>

        {/* Top Header Bar */}
        <div className="main-header-bar">
          <div>
            <h1 className="bs-main-title" style={{ fontSize: 26, fontWeight: 900, letterSpacing: 2, margin: 0 }}>
              STEVE BUDGET APPS
            </h1>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              👋 {t("welcomeBack")},{" "}
              {editingName ? (
                <input
                  ref={nameInputRef}
                  className="ba-name-input"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={commitNameEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitNameEdit();
                    if (e.key === "Escape") setEditingName(false);
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    borderBottom: "2px solid #f97316",
                    color: "#f97316",
                    fontWeight: 800,
                    fontSize: 14,
                    outline: "none",
                  }}
                />
              ) : (
                <strong
                  onClick={() => {
                    setTempName(displayName);
                    setEditingName(true);
                  }}
                  style={{ color: "#f97316", cursor: "pointer" }}
                  title={t("editName")}
                >
                  {displayName} ✏️
                </strong>
              )}
            </p>
          </div>

          {/* Live Clock & Top Controls */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <div className="ba-clock" style={{ padding: "8px 16px" }}>
              <div className="ba-clock-time" style={{ fontSize: 22 }}>
                {timeStr.split(":").map((seg, i) => (
                  <span key={i}>
                    {i > 0 && <span className="ba-colon-blink">:</span>}
                    <span>{seg}</span>
                  </span>
                ))}
              </div>
              <div className="ba-clock-date" style={{ fontSize: 9 }}>
                {dateStr}
              </div>
            </div>

            <div style={{ minWidth: 120 }}>
              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* ── GAUGE CARD ────────────────────────────────────────── */}
        <div className="card gauge-card">
          <div className="gauge-wrapper">
            <svg viewBox="0 0 200 200">
              {/* Background track */}
              <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="12" className="gauge-track" />

              {/* Dynamic progress arc */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke={gaugeColor}
                strokeWidth="12"
                strokeDasharray={`${(gaugePercentage / 100) * 502.65} 502.65`}
                strokeLinecap="round"
                style={{ transition: "stroke-dasharray 0.6s ease" }}
              />

              {/* Center dot */}
              <circle cx="100" cy="100" r="8" fill={gaugeColor} className="gauge-hub" />

              {/* Animated Needle */}
              <line
                x1="100"
                y1="100"
                x2={100 + 60 * Math.cos((gaugeAngle * Math.PI) / 180)}
                y2={100 + 60 * Math.sin((gaugeAngle * Math.PI) / 180)}
                stroke={gaugeColor}
                strokeWidth="4"
                strokeLinecap="round"
                className="gauge-needle"
                style={{ transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
              />
            </svg>
          </div>

          {/* Stats 4-column row */}
          <div className="gauge-stats" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            <div>
              <p className="gauge-stat-label">{t("total")}</p>
              <p className="gauge-stat-value total">€{budgetAmount.toFixed(2)}</p>
            </div>
            <div>
              <p className="gauge-stat-label">{t("spent")}</p>
              <p className="gauge-stat-value spent">€{totalSpent.toFixed(2)}</p>
            </div>
            <div>
              <p className="gauge-stat-label">{t("income")}</p>
              <p className="gauge-stat-value safe">€{totalIncome.toFixed(2)}</p>
            </div>
            <div>
              <p className="gauge-stat-label">{t("remaining")}</p>
              <p className={`gauge-stat-value ${remaining >= 0 ? "safe" : "danger"}`}>
                €{Math.max(0, remaining).toFixed(2)}
              </p>
            </div>
          </div>

          <h2 className="gauge-total-label bs-total-budget-title">
            {t("totalBudget")}: €{budgetAmount.toFixed(2)}
          </h2>
        </div>

        {/* ── TRANSACTION FORM CARD ─────────────────────────────── */}
        <div className="card">
          <h3 className="chart-title" style={{ marginBottom: 16 }}>
            ➕ {t("addTransaction")}
          </h3>
          <form onSubmit={handleAddTransaction}>
            <div className="form-grid-2">
              <input
                className="form-input"
                type="text"
                placeholder={t("namePlaceholder")}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <input
                className="form-input"
                type="number"
                placeholder={t("amountPlaceholder")}
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>

            <div className="form-grid-2">
              <select
                className="form-input"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="EXPENSE">💸 {t("expense")}</option>
                <option value="INCOME">💵 {t("incomeType")}</option>
              </select>
              <input
                className="form-input"
                type="datetime-local"
                value={formData.dateTime}
                onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
              />
            </div>

            <div className="form-grid-2">
              <input
                className="form-input"
                type="text"
                placeholder={t("categoryPlaceholder")}
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
              <input
                className="form-input"
                type="text"
                placeholder={t("reasonPlaceholder")}
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              />
            </div>

            <button type="submit" className="btn-submit">
              {t("submit")}
            </button>
          </form>
        </div>

        {/* ── DAILY BUDGET BAR CHART CARD ───────────────────────── */}
        <div className="card">
          <div className="chart-header">
            <h3 className="chart-title">{t("dailyBudget")}</h3>
            <p className="chart-subtitle">
              {t("today")}: €{dailySpent.toFixed(2)} / {t("limit")} €{dailyLimitAmount.toFixed(2)}
            </p>
          </div>

          <div className="bars-grid-7">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => {
              const dayDate = new Date();
              dayDate.setDate(dayDate.getDate() - (dayDate.getDay() - i));
              const daySpentVal = transactions
                .filter((t) => {
                  const txDate = new Date(t.dateTime);
                  return t.type === "EXPENSE" && txDate.toDateString() === dayDate.toDateString();
                })
                .reduce((sum, t) => sum + parseFloat(t.amount), 0);

              const isToday = new Date().toDateString() === dayDate.toDateString();
              const isOverLimit = daySpentVal > dailyLimitAmount;
              const fillPct = Math.min(dailyLimitAmount > 0 ? (daySpentVal / dailyLimitAmount) * 100 : 0, 100);

              return (
                <div key={day} className="bar-col">
                  <p className={`bar-day-label ${isToday ? "today" : ""}`}>{day}</p>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${isOverLimit ? "over" : isToday ? "today" : "normal"}`}
                      style={{ height: `${fillPct}%` }}
                    />
                  </div>
                  <p className="bar-amount">€{daySpentVal.toFixed(2)}</p>
                </div>
              );
            })}
          </div>

          <div className="chart-caption">
            ── {t("dailyLimit")} €{dailyLimitAmount.toFixed(2)}
          </div>
        </div>

        {/* ── MONTHLY BUDGET BAR CHART CARD ─────────────────────── */}
        <div className="card">
          <div className="chart-header">
            <h3 className="chart-title">{t("monthlyBudgetTitle")}</h3>
            <p className="chart-subtitle">
              {t("thisMonth")}: €{monthlySpent.toFixed(2)}
            </p>
          </div>

          <p className="monthly-caption">
            {t("budgetCap")} — €{monthlyLimitAmount.toFixed(2)}/{t("perMonth")}
          </p>

          <div className="bars-grid-12">
            {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month, i) => {
              const monthNum = i;
              const nowInstance = new Date();
              const isCurrentMonth = monthNum === nowInstance.getMonth();

              const monthSpentVal = transactions
                .filter((t) => {
                  const txDate = new Date(t.dateTime);
                  return (
                    t.type === "EXPENSE" &&
                    txDate.getMonth() === monthNum &&
                    txDate.getFullYear() === nowInstance.getFullYear()
                  );
                })
                .reduce((sum, t) => sum + parseFloat(t.amount), 0);

              const isOverLimit = monthSpentVal > monthlyLimitAmount;
              const fillPct = Math.min(monthlyLimitAmount > 0 ? (monthSpentVal / monthlyLimitAmount) * 100 : 0, 100);

              return (
                <div key={month} className="bar-col">
                  <p className={`bar-month-label ${isCurrentMonth ? "current" : ""}`}>{month}</p>
                  <div className="bar-track short">
                    <div
                      className={`bar-fill short ${isOverLimit ? "over" : isCurrentMonth ? "today" : "normal"}`}
                      style={{ height: `${fillPct}%` }}
                    />
                  </div>
                  <p className="bar-amount small">€{monthSpentVal.toFixed(0)}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── TRANSACTIONS LIST CARD ────────────────────────────── */}
        <div className="card">
          <div className="tx-header">
            <h3 className="chart-title">📊 {t("transactions")}</h3>
            <div className="tx-tabs">
              {[
                { id: "all", label: "All" },
                { id: "daily", label: t("daily") || "Daily" },
                { id: "weekly", label: t("weekly") || "Weekly" },
                { id: "monthly", label: t("monthly") || "Monthly" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTabMode(tab.id)}
                  className={`btn-tab ${tabMode === tab.id ? "active" : "inactive"}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Summary Row */}
          <div className="tx-summary">
            <div>
              <p className="tx-summary-label">{t("expense")}</p>
              <p className="tx-summary-value expense">
                €
                {filteredTransactions
                  .filter((t) => t.type === "EXPENSE")
                  .reduce((sum, t) => sum + parseFloat(t.amount), 0)
                  .toFixed(2)}
              </p>
            </div>
            <div>
              <p className="tx-summary-label">{t("income")}</p>
              <p className="tx-summary-value income">
                €
                {filteredTransactions
                  .filter((t) => t.type === "INCOME")
                  .reduce((sum, t) => sum + parseFloat(t.amount), 0)
                  .toFixed(2)}
              </p>
            </div>
            <div>
              <p className="tx-summary-label">{t("net")}</p>
              <p
                className={`tx-summary-value ${
                  filteredTransactions.filter((t) => t.type === "INCOME").reduce((s, t) => s + parseFloat(t.amount), 0) >=
                  filteredTransactions.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + parseFloat(t.amount), 0)
                    ? "net-neg"
                    : "net-pos"
                }`}
              >
                €
                {(
                  filteredTransactions
                    .filter((t) => t.type === "INCOME")
                    .reduce((sum, t) => sum + parseFloat(t.amount), 0) -
                  filteredTransactions
                    .filter((t) => t.type === "EXPENSE")
                    .reduce((sum, t) => sum + parseFloat(t.amount), 0)
                ).toFixed(2)}
              </p>
            </div>
          </div>

          {/* Transaction List with inline editing and delete */}
          <div className="tx-list">
            {filteredTransactions.length === 0 ? (
              <p className="tx-empty">{t("noTransactions")}</p>
            ) : (
              filteredTransactions.map((tx) => (
                <div key={tx.id} className={`tx-row ${tx.type === "EXPENSE" ? "expense" : "income"}`}>
                  {editingTx?.id === tx.id ? (
                    /* Inline Edit Mode */
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", width: "100%" }}>
                      <input
                        type="text"
                        value={editingTx.name}
                        onChange={(e) => setEditingTx({ ...editingTx, name: e.target.value })}
                        style={{
                          flex: 1,
                          padding: "6px 10px",
                          background: "rgba(0,0,0,0.3)",
                          border: "1.5px solid #f97316",
                          borderRadius: 8,
                          fontSize: 13,
                        }}
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={editingTx.amount}
                        onChange={(e) => setEditingTx({ ...editingTx, amount: e.target.value })}
                        style={{
                          width: 90,
                          padding: "6px 10px",
                          background: "rgba(0,0,0,0.3)",
                          border: "1.5px solid #f97316",
                          borderRadius: 8,
                          fontSize: 13,
                        }}
                      />
                      <select
                        value={editingTx.type}
                        onChange={(e) => setEditingTx({ ...editingTx, type: e.target.value })}
                        style={{
                          padding: "6px 10px",
                          background: "rgba(0,0,0,0.3)",
                          border: "1.5px solid #f97316",
                          borderRadius: 8,
                          fontSize: 13,
                        }}
                      >
                        <option value="EXPENSE">💸 {t("expense")}</option>
                        <option value="INCOME">💵 {t("incomeType")}</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleEditTransaction}
                        className="primary-btn"
                        style={{ width: "auto", margin: 0, padding: "6px 14px", fontSize: 12 }}
                      >
                        ✓ {t("save")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTx(null)}
                        className="secondary-btn"
                        style={{ width: "auto", padding: "6px 12px", fontSize: 12 }}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    /* Display Mode */
                    <>
                      <div>
                        <p className="tx-name">
                          {tx.type === "EXPENSE" ? "💸" : "💵"} {tx.name}
                        </p>
                        <p className="tx-date">
                          {new Date(tx.dateTime).toLocaleDateString(locale, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          · {tx.category || "General"}
                          {tx.description ? ` · ${tx.description}` : ""}
                        </p>
                      </div>
                      <div className="tx-right">
                        <p className={`tx-amount ${tx.type === "EXPENSE" ? "expense" : "income"}`}>
                          {tx.type === "EXPENSE" ? "-" : "+"}€{parseFloat(tx.amount).toFixed(2)}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingTx({
                              id: tx.id,
                              name: tx.name,
                              amount: tx.amount,
                              type: tx.type,
                              category: tx.category,
                              description: tx.description,
                            })
                          }
                          className="secondary-btn"
                          style={{ padding: "4px 8px", fontSize: 11 }}
                          title={t("edit")}
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTransaction(tx.id)}
                          className="btn-delete"
                        >
                          🗑
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="main-footer">
          STEVE BUDGET APPS · {new Date().getFullYear()}
        </footer>
      </main>
    </div>
  );
}

