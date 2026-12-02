
import { useMemo, useState } from "react";
import {
  Plus,
  ShoppingCart,
  PackagePlus,
  FileBarChart,
  AlertTriangle,
  CalendarDays,
  X,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import StatCard from "../components/StatCard";
import SalesChart from "../components/SalesChart";

// GET LOCAL DATE
const getToday = () => {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

// NORMALIZE DATE TO YYYY-MM-DD
const normalizeDate = (value) => {
  if (!value) return "";

  const text = String(value).trim();

  // ISO date or ISO datetime
  const isoMatch = text.match(/^(\d{4}-\d{2}-\d{2})/);

  if (isoMatch) {
    return isoMatch[1];
  }

  // DD/MM/YYYY
  const slashMatch = text.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
  );

  if (slashMatch) {
    const [, day, month, year] = slashMatch;

    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  // DD-MM-YYYY
  const dashMatch = text.match(
    /^(\d{1,2})-(\d{1,2})-(\d{4})$/
  );

  if (dashMatch) {
    const [, day, month, year] = dashMatch;

    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  const parsed = new Date(text);

  if (Number.isNaN(parsed.getTime())) return "";

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
};

// GET SALES DATE
const getSaleDate = (sale) => {
  return normalizeDate(
    sale.createdAt || sale.date || sale.saleDate || sale.createdDate
  );
};

// GET WEEKDAY
const getWeekday = (dateValue) => {
  if (!dateValue) return "";

  const date = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-US", {
    weekday: "long",
  });
};

function Dashboard({
  onNavigate,
  medicines = [],
  sales = [],
}) {
  const [search, setSearch] = useState("");

  // DATE AND DAY FILTER STATES
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [dayFilter, setDayFilter] = useState("All");

  const medicineList = Array.isArray(medicines)
    ? medicines
    : [];

  const salesList = Array.isArray(sales)
    ? sales
    : [];

  const today = getToday();

  // CLEAR FILTERS
  const clearDateFilters = () => {
    setDateFrom("");
    setDateTo("");
    setDayFilter("All");
  };

  // FILTER SALES BY DATE RANGE AND WEEKDAY
  const filteredSales = useMemo(() => {
    const hasDateFilter =
      Boolean(dateFrom) ||
      Boolean(dateTo) ||
      dayFilter !== "All";

    return salesList.filter((sale) => {
      const saleDate = getSaleDate(sale);

      // Keep all records when no date/day filter is selected
      if (!hasDateFilter) return true;

      // Exclude records without a valid date when filtering
      if (!saleDate) return false;

      if (dateFrom && saleDate < dateFrom) {
        return false;
      }

      if (dateTo && saleDate > dateTo) {
        return false;
      }

      if (
        dayFilter !== "All" &&
        getWeekday(saleDate) !== dayFilter
      ) {
        return false;
      }

      return true;
    });
  }, [salesList, dateFrom, dateTo, dayFilter]);

  // MEDICINE HELPERS
  const getStock = (medicine) =>
    Number(medicine.stock) || 0;

  const getPrice = (medicine) =>
    Number(
      medicine.sellingPrice ??
      medicine.price ??
      0
    );

  // MEDICINE STATUS
  const getStatus = (medicine) => {
    const stock = getStock(medicine);

    if (stock <= 0) return "Out of Stock";
    if (stock <= 10) return "Low Stock";

    return "In Stock";
  };

  // SEARCH MEDICINES
  const filteredMedicines = medicineList.filter(
    (medicine) =>
      String(medicine.name || "")
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  // STOCK STATISTICS
  const lowStockCount = medicineList.filter(
    (medicine) =>
      getStock(medicine) > 0 &&
      getStock(medicine) <= 10
  ).length;

  const outOfStockCount = medicineList.filter(
    (medicine) => getStock(medicine) <= 0
  ).length;

  // TODAY'S SALES
  const todaySales = filteredSales.reduce(
    (total, sale) => {
      const saleDate = getSaleDate(sale);

      return saleDate === today
        ? total + Number(sale.total || 0)
        : total;
    },
    0
  );

  // DASHBOARD STATISTICS
  const dynamicStats = [
    {
      title: "Total Medicines",
      value: medicineList.length,
      icon: "package",
    },
    {
      title: "Today's Sales",
      value: `₹${todaySales.toFixed(2)}`,
      icon: "sales",
    },
    {
      title: "Low Stock",
      value: lowStockCount,
      icon: "alert",
    },
    {
      title: "Total Transactions",
      value: filteredSales.length,
      icon: "cart",
    },
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar
        activePage="Dashboard"
        onNavigate={onNavigate}
      />

      <main className="main-content">
        <Header />

        <section className="dashboard-body">

          {/* PAGE HEADING */}
          <div className="welcome-section">
            <div>
              <h1>Pharmacy Overview</h1>
              <p>
                Monitor your pharmacy operations and inventory.
              </p>
            </div>

            <button
              className="primary-button"
              type="button"
              onClick={() => onNavigate("Medicines")}
            >
              <Plus size={18} />
              Add New Medicine
            </button>
          </div>

          {/* DATE AND DAY FILTER */}
          <div className="pharmacy-date-filter-card">

            <div className="pharmacy-filter-heading">
              <div className="pharmacy-filter-title">
                <CalendarDays size={21} />

                <div>
                  <h3>Sales Date & Day Filter</h3>
                  <p>
                    Filter sales transactions by date range and weekday.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="pharmacy-clear-filter"
                onClick={clearDateFilters}
              >
                <X size={15} />
                Clear Filters
              </button>
            </div>

            <div className="pharmacy-date-filter-controls">

              <div className="pharmacy-filter-field">
                <label htmlFor="sales-date-from">
                  From Date
                </label>

                <input
                  id="sales-date-from"
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={(e) =>
                    setDateFrom(e.target.value)
                  }
                />
              </div>

              <div className="pharmacy-filter-field">
                <label htmlFor="sales-date-to">
                  To Date
                </label>

                <input
                  id="sales-date-to"
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(e) =>
                    setDateTo(e.target.value)
                  }
                />
              </div>

              <div className="pharmacy-filter-field">
                <label htmlFor="sales-day">
                  Day
                </label>

                <select
                  id="sales-day"
                  value={dayFilter}
                  onChange={(e) =>
                    setDayFilter(e.target.value)
                  }
                >
                  <option value="All">All Days</option>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                  <option value="Sunday">Sunday</option>
                </select>
              </div>

            </div>

            <div className="pharmacy-filter-result">
              Showing {filteredSales.length} of{" "}
              {salesList.length} sales transactions
            </div>

          </div>

          {/* STATISTICS */}
          <div className="stats-grid">
            {dynamicStats.map((item) => (
              <StatCard
                key={item.title}
                {...item}
              />
            ))}
          </div>

          {/* CHART AND QUICK ACTIONS */}
          <div className="middle-grid">

            <SalesChart sales={filteredSales} />

            <div className="quick-card">
              <h3>Quick Actions</h3>
              <p>Manage pharmacy activities</p>

              <button
                className="quick-action"
                type="button"
                onClick={() => onNavigate("Sales")}
              >
                <ShoppingCart size={20} />
                <span>New Sale</span>
                <Plus size={17} />
              </button>

              <button
                className="quick-action"
                type="button"
                onClick={() => onNavigate("Medicines")}
              >
                <PackagePlus size={20} />
                <span>Add Medicine</span>
                <Plus size={17} />
              </button>

              <button
                className="quick-action"
                type="button"
                onClick={() => onNavigate("Reports")}
              >
                <FileBarChart size={20} />
                <span>Generate Report</span>
                <Plus size={17} />
              </button>

              <div className="alert-box">
                <AlertTriangle size={20} />

                <div>
                  <strong>Stock Alert</strong>
                  <p>
                    {lowStockCount} medicines are running low.
                    {outOfStockCount > 0 &&
                      ` ${outOfStockCount} are out of stock.`}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* MEDICINE INVENTORY */}
          <div className="table-card inventory-card">

            <div className="section-heading">
              <div>
                <h3>Medicine Inventory</h3>
                <p>
                  Current medicine stock availability
                </p>
              </div>

              <input
                className="inventory-search"
                placeholder="Search medicine..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Medicine Name</th>
                    <th>Category</th>
                    <th>Stock Quantity</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMedicines.map((medicine) => {
                    const status = getStatus(medicine);

                    return (
                      <tr key={medicine.id}>
                        <td>{medicine.name}</td>

                        <td>
                          {medicine.category || "-"}
                        </td>

                        <td>{getStock(medicine)}</td>

                        <td>
                          ₹{getPrice(medicine).toFixed(2)}
                        </td>

                        <td>
                          <span
                            className={`status ${status === "In Stock"
                                ? "completed"
                                : status === "Low Stock"
                                  ? "pending"
                                  : "expired"
                              }`}
                          >
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredMedicines.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="empty-message"
                      >
                        No medicines found.
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>
          </div>

          {/* RECENT SALES */}
          <div className="recent-sales-card">

            <div className="section-heading">
              <div>
                <h3>Recent Sales</h3>
                <p>
                  Sales transactions matching the selected date and day filters
                </p>
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Payment</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSales.slice(0, 5).map((sale) => (
                    <tr key={sale.id}>
                      <td>{sale.id}</td>

                      <td>{sale.customer || "-"}</td>

                      <td>
                        {sale.date || getSaleDate(sale) || "-"}
                      </td>

                      <td>
                        {sale.paymentMethod || "-"}
                      </td>

                      <td>
                        ₹{Number(sale.total || 0).toFixed(2)}
                      </td>

                      <td>
                        <span className="status completed">
                          Completed
                        </span>
                      </td>
                    </tr>
                  ))}

                  {filteredSales.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="empty-message"
                      >
                        No sales transactions found for the selected filters.
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>

          </div>

        </section>
      </main>
    </div>
  );
}

export default Dashboard;
