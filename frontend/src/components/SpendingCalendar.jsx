import { useState } from "react";
import { useLanguage } from "../LanguageContext";

export default function SpendingCalendar({
  transactions = [],
  dailyLimit = 40,
}) {
  const { language, t } = useLanguage();
  const [selectedDay, setSelectedDay] = useState(null);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun

  // Aggregate daily expenses
  const dailySpendingMap = {};
  const dailyTxMap = {};

  transactions.forEach((tx) => {
    const d = new Date(tx.dateTime || tx.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const dayNum = d.getDate();
      if (tx.type === "EXPENSE") {
        dailySpendingMap[dayNum] = (dailySpendingMap[dayNum] || 0) + parseFloat(tx.amount || 0);
      }
      if (!dailyTxMap[dayNum]) dailyTxMap[dayNum] = [];
      dailyTxMap[dayNum].push(tx);
    }
  });

  const monthName = now.toLocaleString(language || "en", { month: "long" });

  const getDayStatus = (day) => {
    const spent = dailySpendingMap[day] || 0;
    if (spent === 0) return "status-none";
    if (spent > dailyLimit) return "status-over";
    if (spent >= dailyLimit * 0.75) return "status-near";
    return "status-under";
  };

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blankDays = Array.from({ length: firstDayIndex }, (_, i) => i);

  return (
    <div className="card calendar-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h3 className="chart-title" style={{ margin: 0 }}>
            📅 {t("spendingCalendarTitle")}
          </h3>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: "4px 0 0" }}>
            {monthName} {year} · Daily limit: €{(Number(dailyLimit) || 0).toFixed(2)}
          </p>
        </div>

        {/* Legend */}
        <div className="calendar-legend">
          <span className="legend-item"><span className="legend-dot status-under"></span> {t("underLimit")}</span>
          <span className="legend-item"><span className="legend-dot status-near"></span> {t("nearLimit")}</span>
          <span className="legend-item"><span className="legend-dot status-over"></span> {t("overLimit")}</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="calendar-weekday-header">
            {d}
          </div>
        ))}

        {blankDays.map((b) => (
          <div key={`blank-${b}`} className="calendar-day-cell blank" />
        ))}

        {daysArray.map((day) => {
          const spent = dailySpendingMap[day] || 0;
          const status = getDayStatus(day);
          const isToday = day === now.getDate();
          const isSelected = selectedDay === day;

          return (
            <button
              key={day}
              type="button"
              className={`calendar-day-cell ${status} ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
              onClick={() => setSelectedDay(selectedDay === day ? null : day)}
            >
              <span className="day-number">{day}</span>
              {spent > 0 && <span className="day-spend">€{spent.toFixed(0)}</span>}
            </button>
          );
        })}
      </div>

      {/* Selected Day Transaction Breakdown Drawer */}
      {selectedDay && (
        <div className="calendar-day-details">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <h4 style={{ margin: 0, fontSize: 14, color: "#f97316" }}>
              Transactions for {monthName} {selectedDay}, {year}
            </h4>
            <span style={{ fontSize: 13, fontWeight: 900 }}>
              Total: €{(dailySpendingMap[selectedDay] || 0).toFixed(2)}
            </span>
          </div>

          {(dailyTxMap[selectedDay] || []).length === 0 ? (
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0 }}>
              {t("noSpend")}
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {dailyTxMap[selectedDay].map((tx) => (
                <div key={tx.id} className="calendar-tx-row">
                  <div>
                    <span style={{ fontWeight: 700, fontSize: 12 }}>{tx.name}</span>
                    <span style={{ fontSize: 10, opacity: 0.65, marginLeft: 8 }}>{tx.category || "General"}</span>
                  </div>
                  <span className={`tx-amount ${tx.type === "INCOME" ? "income" : "expense"}`}>
                    {tx.type === "INCOME" ? "+" : "-"}€{parseFloat(tx.amount).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

