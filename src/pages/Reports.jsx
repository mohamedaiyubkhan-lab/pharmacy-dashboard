
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
  Package,
  TrendingUp,
  AlertTriangle,
  Ban,
  DollarSign,
  ShoppingCart,
  Download,
  FileText,
} from "lucide-react";

import "../styles/Reports.css";

function Reports({ onNavigate, medicines = [] }) {
  const [sales, setSales] = useState([]);

  useEffect(() => {
    try {
      const savedSales = JSON.parse(
        localStorage.getItem("pharmacySales") || "[]"
      );

      setSales(Array.isArray(savedSales) ? savedSales : []);
    } catch (error) {
      console.error("Unable to load sales reports:", error);
      setSales([]);
    }
  }, []);

  // Read stock and price safely from medicine records.
  const getStock = (medicine) =>
    Number(medicine.stock ?? medicine.quantity ?? 0) || 0;

  const getPrice = (medicine) =>
    Number(medicine.price ?? medicine.sellingPrice ?? 0) || 0;

  const getSaleAmount = (sale) =>
    Number(
      sale.totalAmount ??
      sale.grandTotal ??
      sale.total ??
      sale.amount ??
      0
    ) || 0;

  const getSaleDate = (sale) =>
    sale.date ?? sale.createdAt ?? sale.saleDate ?? "";

  const totalMedicines = medicines.length;

  const lowStockMedicines = medicines.filter((medicine) => {
    const stock = getStock(medicine);
    return stock > 0 && stock <= 10;
  });

  const outOfStockMedicines = medicines.filter(
    (medicine) => getStock(medicine) <= 0
  );

  const inventoryValue = medicines.reduce(
    (total, medicine) => total + getStock(medicine) * getPrice(medicine),
    0
  );

  const totalSales = sales.reduce(
    (total, sale) => total + getSaleAmount(sale),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  const exportCSV = (filename, rows) => {
    if (!rows.length) {
      alert("No data available to export.");
      return;
    }

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = rows
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  };

  const exportMedicineReport = () => {
    const rows = [
      ["Medicine Name", "Category", "Stock", "Price", "Stock Value", "Status"],
      ...medicines.map((medicine) => {
        const stock = getStock(medicine);
        const price = getPrice(medicine);

        return [
          medicine.name ?? medicine.medicineName ?? "Unnamed",
          medicine.category ?? "—",
          stock,
          price,
          stock * price,
          stock <= 0 ? "Out of Stock" : stock <= 10 ? "Low Stock" : "Available",
        ];
      }),
    ];

    exportCSV("pharmacy-medicine-report.csv", rows);
  };

  const exportSalesReport = () => {
    const rows = [
      ["Sale ID", "Date", "Customer", "Amount"],
      ...sales.map((sale, index) => [
        sale.id ?? sale.invoiceNumber ?? index + 1,
        getSaleDate(sale)
          ? new Date(getSaleDate(sale)).toLocaleDateString("en-IN")
          : "—",
        sale.customerName ?? sale.customer ?? "Walk-in Customer",
        getSaleAmount(sale),
      ]),
    ];

    exportCSV("pharmacy-sales-report.csv", rows);
  };

  const recentSales = [...sales]
    .sort((a, b) => {
      const dateA = new Date(getSaleDate(a)).getTime() || 0;
      const dateB = new Date(getSaleDate(b)).getTime() || 0;
      return dateB - dateA;
    })
    .slice(0, 5);

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="Reports" onNavigate={onNavigate} />

      <main className="main-content">
        <Header />

        <section className="reports-page">
          <div className="reports-heading">
            <div>
              <h1>Reports & Analytics</h1>
              <p>
                Monitor pharmacy sales, medicine stock and business performance.
              </p>
            </div>
          </div>

          {/* Summary Cards */}

          <div className="reports-stats">
            <div className="report-stat-card">
              <div className="report-stat-icon purple">
                <Package />
              </div>
              <div>
                <p>Total Medicines</p>
                <h2>{totalMedicines}</h2>
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-stat-icon green">
                <TrendingUp />
              </div>
              <div>
                <p>Total Recorded Sales</p>
                <h2>{formatCurrency(totalSales)}</h2>
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-stat-icon orange">
                <AlertTriangle />
              </div>
              <div>
                <p>Low Stock</p>
                <h2>{lowStockMedicines.length}</h2>
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-stat-icon red">
                <Ban />
              </div>
              <div>
                <p>Out of Stock</p>
                <h2>{outOfStockMedicines.length}</h2>
              </div>
            </div>
          </div>

          {/* Inventory Overview */}

          <div className="report-section-card">
            <div className="report-section-heading">
              <div>
                <h3>Inventory Overview</h3>
                <p>Current medicine stock information.</p>
              </div>

              <button
                className="report-download-btn"
                onClick={exportMedicineReport}
              >
                <Download size={17} />
                Export Medicines
              </button>
            </div>

            <div className="inventory-value-box">
              <div className="inventory-value-icon">
                <DollarSign />
              </div>
              <div>
                <p>Total Inventory Value</p>
                <h2>{formatCurrency(inventoryValue)}</h2>
                <span>Based on current stock × medicine price</span>
              </div>
            </div>

            <div className="report-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Unit Price</th>
                    <th>Stock Value</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {medicines.map((medicine, index) => {
                    const stock = getStock(medicine);
                    const price = getPrice(medicine);

                    return (
                      <tr key={medicine.id ?? index}>
                        <td>
                          <strong>
                            {medicine.name ?? medicine.medicineName ?? "Unnamed"}
                          </strong>
                        </td>
                        <td>{medicine.category ?? "—"}</td>
                        <td>{stock}</td>
                        <td>{formatCurrency(price)}</td>
                        <td>{formatCurrency(stock * price)}</td>
                        <td>
                          <span
                            className={`stock-status ${
                              stock <= 0
                                ? "status-out"
                                : stock <= 10
                                ? "status-low"
                                : "status-available"
                            }`}
                          >
                            {stock <= 0
                              ? "Out of Stock"
                              : stock <= 10
                              ? "Low Stock"
                              : "Available"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {medicines.length === 0 && (
                    <tr>
                      <td colSpan="6" className="report-empty">
                        No medicine records available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sales Overview */}

          <div className="report-section-card">
            <div className="report-section-heading">
              <div>
                <h3>Recent Sales</h3>
                <p>Your latest recorded pharmacy transactions.</p>
              </div>

              <button
                className="report-download-btn"
                onClick={exportSalesReport}
              >
                <Download size={17} />
                Export Sales
              </button>
            </div>

            <div className="report-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Sale ID</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {recentSales.map((sale, index) => (
                    <tr key={sale.id ?? index}>
                      <td>
                        {sale.id ?? sale.invoiceNumber ?? `SALE-${index + 1}`}
                      </td>
                      <td>
                        {getSaleDate(sale)
                          ? new Date(getSaleDate(sale)).toLocaleDateString("en-IN")
                          : "—"}
                      </td>
                      <td>
                        {sale.customerName ?? sale.customer ?? "Walk-in Customer"}
                      </td>
                      <td>
                        <strong>{formatCurrency(getSaleAmount(sale))}</strong>
                      </td>
                    </tr>
                  ))}

                  {recentSales.length === 0 && (
                    <tr>
                      <td colSpan="4" className="report-empty">
                        No sales records available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Report Actions */}

          <div className="report-actions-card">
            <div className="report-action-icon">
              <FileText />
            </div>

            <div className="report-action-content">
              <h3>Download Pharmacy Reports</h3>
              <p>
                Export your current medicine and sales records as CSV files.
                You can open them in Microsoft Excel.
              </p>
            </div>

            <button
              className="report-download-btn"
              onClick={() => {
                exportMedicineReport();
                exportSalesReport();
              }}
            >
              <Download size={17} />
              Export All
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Reports;
