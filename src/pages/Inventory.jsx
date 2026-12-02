
import { useMemo, useState } from "react";
import {
  Search,
  Package,
  TrendingUp,
  AlertTriangle,
  Pencil,
  X,
  Boxes,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import "../styles/Inventory.css";

function formatDate(date) {
  if (!date) return "N/A";

  const parts = String(date).split("-");

  if (parts.length !== 3) return date;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function Inventory({
  onNavigate,
  medicines = [],
  setMedicines,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("all");
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [newStock, setNewStock] = useState("");

  const medicineList = Array.isArray(medicines)
    ? medicines
    : [];

  // INVENTORY STATISTICS
  const totalMedicines = medicineList.length;

  const totalStock = medicineList.reduce(
    (sum, medicine) =>
      sum + Math.max(0, Number(medicine.stock) || 0),
    0
  );

  // Inventory value based on purchase price
  const totalValue = medicineList.reduce(
    (sum, medicine) => {
      const stock = Math.max(0, Number(medicine.stock) || 0);

      const purchasePrice = Number(
        medicine.purchasePrice ??
        medicine.sellingPrice ??
        medicine.price ??
        0
      );

      return sum + stock * purchasePrice;
    },
    0
  );

  // LOW STOCK: STOCK BETWEEN 1 AND 20
  const lowStock = medicineList.filter((medicine) => {
    const stock = Number(medicine.stock) || 0;
    return stock > 0 && stock <= 20;
  }).length;

  // SEARCH, CATEGORY AND STOCK FILTER
  const filteredMedicines = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return medicineList.filter((medicine) => {
      const matchesSearch = [
        medicine.medicineId,
        medicine.name,
        medicine.batch,
        medicine.manufacturer,
        medicine.supplierName,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchText)
      );

      const matchesCategory =
        category === "All" ||
        medicine.category === category;

      const stock = Number(medicine.stock) || 0;

      const matchesStock =
        stockFilter === "all" ||
        (
          stockFilter === "low-stock" &&
          stock > 0 &&
          stock <= 20
        );

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStock
      );
    });
  }, [medicineList, search, category, stockFilter]);

  // STOCK STATUS
  const getStockStatus = (stock) => {
    const quantity = Number(stock) || 0;

    if (quantity <= 0) return "Out of Stock";
    if (quantity <= 20) return "Low Stock";

    return "In Stock";
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setStockFilter("all");
  };

  // OPEN STOCK UPDATE
  const openStockUpdate = (medicine) => {
    setSelectedMedicine(medicine);
    setNewStock(String(medicine.stock ?? 0));
  };

  // CLOSE STOCK MODAL
  const closeStockModal = () => {
    setSelectedMedicine(null);
    setNewStock("");
  };

  // UPDATE STOCK
  const handleStockUpdate = (e) => {
    e.preventDefault();

    if (typeof setMedicines !== "function") {
      window.alert(
        "Medicine state is not connected. Please check App.jsx."
      );
      return;
    }

    if (!selectedMedicine) return;

    const quantity = Number(newStock);

    if (
      newStock === "" ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      window.alert("Please enter a valid stock quantity.");
      return;
    }

    setMedicines((previous) =>
      previous.map((medicine) =>
        String(medicine.id) === String(selectedMedicine.id)
          ? {
            ...medicine,
            stock: quantity,
          }
          : medicine
      )
    );

    closeStockModal();
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        activePage="Inventory"
        onNavigate={onNavigate}
      />

      <main className="main-content">
        <Header />

        <section className="inventory-page">

          {/* PAGE HEADING */}
          <div className="inventory-heading">
            <div>
              <h1>Inventory Management</h1>
              <p>
                Monitor stock levels and manage pharmacy inventory.
              </p>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="inventory-stats">

            {/* TOTAL MEDICINES - CLICK TO SHOW ALL */}
            <button
              type="button"
              className={`inventory-stat-card inventory-stat-clickable ${stockFilter === "all" ? "active" : ""
                }`}
              onClick={() => setStockFilter("all")}
              aria-pressed={stockFilter === "all"}
              title="Show all medicines"
            >
              <div className="inventory-stat-icon purple">
                <Package />
              </div>

              <div>
                <p>Total Medicines</p>
                <h2>{totalMedicines}</h2>
              </div>
            </button>

            {/* TOTAL STOCK UNITS */}
            <div className="inventory-stat-card">
              <div className="inventory-stat-icon blue">
                <Boxes />
              </div>

              <div>
                <p>Total Stock Units</p>
                <h2>
                  {totalStock.toLocaleString("en-IN")}
                </h2>
              </div>
            </div>

            {/* LOW STOCK - CLICK TO FILTER */}
            <button
              type="button"
              className={`inventory-stat-card inventory-stat-clickable ${stockFilter === "low-stock" ? "active" : ""
                }`}
              onClick={() => setStockFilter("low-stock")}
              aria-pressed={stockFilter === "low-stock"}
              title="Show low stock medicines"
            >
              <div className="inventory-stat-icon orange">
                <AlertTriangle />
              </div>

              <div>
                <p>Low Stock Items</p>
                <h2>{lowStock}</h2>
              </div>
            </button>

          </div>

          {/* INVENTORY VALUE */}
          <div className="inventory-value-card">
            <div className="inventory-value-icon">
              <TrendingUp size={24} />
            </div>

            <div>
              <p>Total Inventory Value</p>
              <h2>{formatCurrency(totalValue)}</h2>
              <span>
                Calculated using current stock × purchase price
              </span>
            </div>
          </div>

          {/* INVENTORY TABLE */}
          <div className="inventory-table-card">

            <div className="inventory-table-heading">
              <div>
                <h3>Stock Overview</h3>
                <p>
                  View medicine details and update stock quantities.
                </p>

                {stockFilter === "low-stock" && (
                  <span className="inventory-filter-label">
                    <AlertTriangle size={14} />
                    Showing Low Stock Items (1–20 units)
                  </span>
                )}
              </div>

              {/* SEARCH AND FILTER */}
              <div className="inventory-filters">

                <div className="inventory-search">
                  <Search size={18} />

                  <input
                    type="text"
                    placeholder="Search ID, medicine, batch, supplier..."
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
                  />
                </div>

                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value)
                  }
                >
                  <option value="All">All Categories</option>
                  <option value="Tablet">Tablet</option>
                  <option value="Capsule">Capsule</option>
                  <option value="Syrup">Syrup</option>
                  <option value="Injection">Injection</option>
                  <option value="Other">Other</option>
                </select>

                {(search || category !== "All" || stockFilter !== "all") && (
                  <button
                    type="button"
                    className="inventory-clear-filter-btn"
                    onClick={clearFilters}
                  >
                    <X size={15} />
                    Clear Filters
                  </button>
                )}

              </div>
            </div>

            {/* TABLE */}
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Medicine ID</th>
                    <th>Medicine Name</th>
                    <th>Category</th>
                    <th>Batch Number</th>
                    <th>Manufacturer</th>
                    <th>Purchase Price</th>
                    <th>Selling Price</th>
                    <th>Current Stock</th>
                    <th>Stock Status</th>
                    <th>Stock Value</th>
                    <th>Supplier Name</th>
                    <th>Supply Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMedicines.map((medicine) => {
                    const status = getStockStatus(medicine.stock);

                    const purchasePrice = Number(
                      medicine.purchasePrice ??
                      medicine.sellingPrice ??
                      medicine.price ??
                      0
                    );

                    const sellingPrice = Number(
                      medicine.sellingPrice ??
                      medicine.price ??
                      0
                    );

                    const stock = Number(medicine.stock) || 0;

                    const stockValue = stock * purchasePrice;

                    return (
                      <tr key={medicine.id}>

                        <td>
                          {medicine.medicineId || "N/A"}
                        </td>

                        <td className="inventory-medicine-name">
                          {medicine.name || "N/A"}
                        </td>

                        <td>{medicine.category || "N/A"}</td>

                        <td>{medicine.batch || "N/A"}</td>

                        <td>
                          {medicine.manufacturer || "N/A"}
                        </td>

                        <td>
                          {formatCurrency(purchasePrice)}
                        </td>

                        <td>
                          {formatCurrency(sellingPrice)}
                        </td>

                        <td>
                          <strong>{stock}</strong>
                        </td>

                        <td>
                          <span
                            className={`inventory-status ${status
                              .toLowerCase()
                              .replaceAll(" ", "-")}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          {formatCurrency(stockValue)}
                        </td>

                        <td>
                          {medicine.supplierName || "N/A"}
                        </td>

                        <td>
                          {formatDate(medicine.supplyDate)}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="inventory-update-btn"
                            title="Update Stock"
                            onClick={() =>
                              openStockUpdate(medicine)
                            }
                          >
                            <Pencil size={15} />
                            Update
                          </button>
                        </td>

                      </tr>
                    );
                  })}

                  {filteredMedicines.length === 0 && (
                    <tr>
                      <td
                        colSpan="13"
                        className="inventory-empty"
                      >
                        {stockFilter === "low-stock"
                          ? "No low stock medicines found."
                          : "No inventory records found."}
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>

            <div className="inventory-table-footer">
              Showing {filteredMedicines.length} of{" "}
              {totalMedicines} medicines
            </div>

          </div>

          {/* UPDATE STOCK MODAL */}
          {selectedMedicine && (
            <div className="inventory-modal-overlay">
              <div className="inventory-modal">

                <div className="inventory-modal-heading">
                  <div>
                    <h2>Update Stock</h2>
                    <p>{selectedMedicine.name}</p>
                  </div>

                  <button
                    type="button"
                    onClick={closeStockModal}
                    className="inventory-close-btn"
                  >
                    <X />
                  </button>
                </div>

                <form onSubmit={handleStockUpdate}>

                  <label>Medicine ID</label>
                  <input
                    type="text"
                    value={
                      selectedMedicine.medicineId || "N/A"
                    }
                    disabled
                  />

                  <label>Current Stock</label>
                  <input
                    type="number"
                    value={selectedMedicine.stock ?? 0}
                    disabled
                  />

                  <label>New Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    autoFocus
                    value={newStock}
                    onChange={(e) =>
                      setNewStock(e.target.value)
                    }
                    placeholder="Enter new stock quantity"
                  />

                  <div className="inventory-modal-buttons">

                    <button
                      type="button"
                      className="inventory-cancel-btn"
                      onClick={closeStockModal}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="inventory-save-btn"
                    >
                      Save Stock
                    </button>

                  </div>
                </form>

              </div>
            </div>
          )}

        </section>
      </main>
    </div>
  );
}

export default Inventory;
