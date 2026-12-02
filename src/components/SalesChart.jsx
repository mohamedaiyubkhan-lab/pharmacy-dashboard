
import React, { useMemo } from "react";
import {
  TrendingUp,
  IndianRupee,
  ShoppingCart,
  CalendarDays,
  Award,
} from "lucide-react";
import "../styles/SalesChart.css";

function SalesChart({ sales = [] }) {
  const weeklyData = useMemo(() => {
    const safeSales = Array.isArray(sales) ? sales : [];
    const today = new Date();
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      date.setHours(0, 0, 0, 0);

      days.push({
        date,
        label: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        amount: 0,
        transactions: 0,
      });
    }

    safeSales.forEach((sale) => {
      if (!sale || typeof sale !== "object") return;

      const rawDate = sale.createdAt || sale.date;
      if (!rawDate) return;

      const saleDate = new Date(rawDate);
      if (Number.isNaN(saleDate.getTime())) return;

      saleDate.setHours(0, 0, 0, 0);

      const day = days.find(
        (item) => item.date.getTime() === saleDate.getTime()
      );

      if (day) {
        day.amount += Number(sale.total) || 0;
        day.transactions += 1;
      }
    });

    return days;
  }, [sales]);

  const totalSales = weeklyData.reduce(
    (sum, day) => sum + day.amount,
    0
  );

  const totalTransactions = weeklyData.reduce(
    (sum, day) => sum + day.transactions,
    0
  );

  const maxSales = Math.max(
    ...weeklyData.map((day) => day.amount),
    0
  );

  const highestDay = weeklyData.reduce(
    (best, day) => day.amount > best.amount ? day : best,
    weeklyData[0]
  );

  const averageSales = totalSales / 7;

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="weekly-sales-module">

      {/* Header */}
      <div className="weekly-module-header">
        <div className="weekly-heading-left">
          <div className="weekly-heading-icon">
            <TrendingUp size={21} />
          </div>

          <div>
            <h3>Weekly Sales Overview</h3>
            <p>Track your pharmacy revenue performance</p>
          </div>
        </div>

        <div className="weekly-period">
          <CalendarDays size={15} />
          Last 7 Days
        </div>
      </div>

      {/* Main revenue */}
      <div className="weekly-revenue-section">
        <div>
          <span className="weekly-small-label">Total Revenue</span>

          <h2>{formatMoney(totalSales)}</h2>

          <div className="weekly-revenue-caption">
            <span className="weekly-live-dot"></span>
            Actual recorded sales
          </div>
        </div>

        <div className="weekly-revenue-decoration">
          <TrendingUp size={34} />
        </div>
      </div>

      {/* KPI cards */}
      <div className="weekly-kpi-grid">

        <div className="weekly-kpi-card">
          <div className="weekly-kpi-icon blue">
            <ShoppingCart size={18} />
          </div>
          <div>
            <span>Total Transactions</span>
            <strong>{totalTransactions}</strong>
          </div>
        </div>

        <div className="weekly-kpi-card">
          <div className="weekly-kpi-icon green">
            <IndianRupee size={18} />
          </div>
          <div>
            <span>Average Daily Sales</span>
            <strong>{formatMoney(averageSales)}</strong>
          </div>
        </div>

      </div>

      {/* Chart heading */}
      <div className="weekly-chart-heading">
        <div>
          <h4>Daily Revenue</h4>
          <p>Sales breakdown by day</p>
        </div>

        {maxSales > 0 && (
          <div className="weekly-highest-badge">
            <Award size={15} />
            Best: {highestDay.label}
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="weekly-chart-container">
        <div className="weekly-y-axis">
          <span>{formatMoney(maxSales)}</span>
          <span>{formatMoney(maxSales * 0.75)}</span>
          <span>{formatMoney(maxSales * 0.5)}</span>
          <span>{formatMoney(maxSales * 0.25)}</span>
          <span>₹0</span>
        </div>

        <div className="weekly-chart-area">

          <div className="weekly-grid-lines">
            {[0, 1, 2, 3, 4].map((line) => (
              <div key={line}></div>
            ))}
          </div>

          <div className="weekly-bars">
            {weeklyData.map((day) => {
              const height =
                maxSales > 0
                  ? Math.max((day.amount / maxSales) * 100, day.amount > 0 ? 4 : 0)
                  : 0;

              const isHighest =
                maxSales > 0 && day.amount === maxSales;

              return (
                <div
                  className="weekly-bar-column"
                  key={day.date.toISOString()}
                >
                  <div className="weekly-bar-wrapper">

                    <div className="weekly-bar-tooltip">
                      <strong>{formatMoney(day.amount)}</strong>
                      <span>{day.transactions} transactions</span>
                    </div>

                    <div
                      className={`weekly-bar ${isHighest ? "highest" : ""
                        }`}
                      style={{ height: `${height}%` }}
                    ></div>
                  </div>

                  <span className="weekly-day-label">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* Bottom insight */}
      <div className="weekly-insight">
        <div className="weekly-insight-icon">
          <Award size={19} />
        </div>

        <div>
          <strong>
            {totalSales > 0
              ? `${highestDay.label} recorded the highest sales`
              : "Waiting for sales transactions"}
          </strong>

          <p>
            {totalSales > 0
              ? `${formatMoney(highestDay.amount)} revenue recorded on this day.`
              : "Completed pharmacy sales will appear in this chart."}
          </p>
        </div>
      </div>

    </div>
  );
}

export default SalesChart;
