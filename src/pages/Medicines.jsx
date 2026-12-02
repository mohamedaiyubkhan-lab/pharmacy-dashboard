
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  AlertTriangle,
  CalendarX,
  X,
  CheckCircle,
  Filter,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import "../styles/Medicines.css";

// INITIAL MEDICINE DATA
export const initialMedicines = [
  {
    id: 1,
    medicineId: "MED001",
    name: "Paracetamol 500mg",
    category: "Tablet",
    batch: "PAR001",
    manufacturer: "ABC Pharmaceuticals",
    expiry: "2027-08-15",
    stock: 250,
    purchasePrice: 15,
    sellingPrice: 25,
    price: 25,
    supplierName: "ABC Medical Suppliers",
    supplyDate: "2026-11-01",
  },
  {
    id: 2,
    medicineId: "MED002",
    name: "Amoxicillin 250mg",
    category: "Capsule",
    batch: "AMX002",
    manufacturer: "XYZ Pharma",
    expiry: "2027-06-20",
    stock: 15,
    purchasePrice: 60,
    sellingPrice: 85,
    price: 85,
    supplierName: "City Medical Distributors",
    supplyDate: "2026-11-05",
  },
  {
    id: 3,
    medicineId: "MED003",
    name: "Cetirizine 10mg",
    category: "Tablet",
    batch: "CET003",
    manufacturer: "Sun Pharma",
    expiry: "2027-12-10",
    stock: 120,
    purchasePrice: 20,
    sellingPrice: 35,
    price: 35,
    supplierName: "Sun Medical Suppliers",
    supplyDate: "2026-11-10",
  },
  {
    id: 4,
    medicineId: "MED004",
    name: "Cough Syrup",
    category: "Syrup",
    batch: "CS004",
    manufacturer: "Health Care Pharma",
    expiry: "2027-03-10",
    stock: 0,
    purchasePrice: 70,
    sellingPrice: 95,
    price: 95,
    supplierName: "Health Care Distributors",
    supplyDate: "2026-11-12",
  },
  {
    id: 5,
    medicineId: "MED005",
    name: "Vitamin C",
    category: "Tablet",
    batch: "VIT005",
    manufacturer: "Wellness Pharma",
    expiry: "2026-10-10",
    stock: 8,
    purchasePrice: 45,
    sellingPrice: 60,
    price: 60,
    supplierName: "Wellness Medical Suppliers",
    supplyDate: "2026-10-01",
  },
];

const emptyForm = {
  medicineId: "",
  name: "",
  category: "Tablet",
  batch: "",
  manufacturer: "",
  expiry: "",
  stock: "",
  purchasePrice: "",
  sellingPrice: "",
  supplierName: "",
  supplyDate: "",
};

/* -------------------- DATE HELPERS -------------------- */

function getLocalDate() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatDate(date) {
  if (!date) return "N/A";

  const value = String(date).trim();
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) return value;

  return `${match[3]}/${match[2]}/${match[1]}`;
}

function getMedicineStock(medicine) {
  const stock = Number(medicine?.stock);
  return Number.isFinite(stock) ? stock : 0;
}

function getMedicineStatus(medicine, today) {
  const stock = getMedicineStock(medicine);

  if (medicine.expiry && medicine.expiry < today) {
    return "Expired";
  }

  if (stock <= 0) {
    return "Out of Stock";
  }

  if (stock <= 20) {
    return "Low Stock";
  }

  return "In Stock";
}

/* -------------------- MEDICINES PAGE -------------------- */

function Medicines({
  onNavigate,
  medicines = [],
  setMedicines,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [activeFilter, setActiveFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  const today = getLocalDate();

  const medicineList = Array.isArray(medicines)
    ? medicines
    : [];

  /* -------------------- FORM FIELD UPDATE -------------------- */

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  /* -------------------- MEDICINE STATUS -------------------- */

  const getStatus = (medicine) =>
    getMedicineStatus(medicine, today);

  /* -------------------- STATISTICS -------------------- */

  const total = medicineList.length;

  const available = medicineList.filter((medicine) => {
    const stock = getMedicineStock(medicine);

    return (
      stock > 0 &&
      (!medicine.expiry || medicine.expiry >= today)
    );
  }).length;

  const lowStock = medicineList.filter((medicine) => {
    const stock = getMedicineStock(medicine);

    return (
      stock > 0 &&
      stock <= 20 &&
      (!medicine.expiry || medicine.expiry >= today)
    );
  }).length;

  const expired = medicineList.filter(
    (medicine) =>
      Boolean(medicine.expiry) &&
      medicine.expiry < today
  ).length;

  /* -------------------- FILTER HANDLER -------------------- */

  const handleStatFilter = (filter) => {
    setActiveFilter(filter);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setActiveFilter("All");
  };

  /* -------------------- SEARCH AND FILTER -------------------- */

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
        String(value ?? "")
          .toLowerCase()
          .includes(searchText)
      );

      const matchesCategory =
        category === "All" ||
        medicine.category === category;

      const stock = getMedicineStock(medicine);

      const isExpired =
        Boolean(medicine.expiry) &&
        medicine.expiry < today;

      const isAvailable =
        stock > 0 && !isExpired;

      const isLowStock =
        stock > 0 &&
        stock <= 20 &&
        !isExpired;

      let matchesStatFilter = true;

      switch (activeFilter) {
        case "Available":
          matchesStatFilter = isAvailable;
          break;

        case "Low Stock":
          matchesStatFilter = isLowStock;
          break;

        case "Expired":
          matchesStatFilter = isExpired;
          break;

        case "All":
        default:
          matchesStatFilter = true;
          break;
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatFilter
      );
    });
  }, [
    medicineList,
    search,
    category,
    activeFilter,
    today,
  ]);

  /* -------------------- OPEN ADD FORM -------------------- */

  const openAddForm = () => {
    setEditingId(null);

    setForm({
      ...emptyForm,
      supplyDate: today,
    });

    setShowForm(true);
  };

  /* -------------------- OPEN EDIT FORM -------------------- */

  const openEditForm = (medicine) => {
    setEditingId(medicine.id);

    setForm({
      ...emptyForm,
      ...medicine,

      medicineId: medicine.medicineId || "",
      manufacturer: medicine.manufacturer || "",
      supplierName: medicine.supplierName || "",
      supplyDate: medicine.supplyDate || "",

      purchasePrice: String(
        medicine.purchasePrice ?? ""
      ),

      sellingPrice: String(
        medicine.sellingPrice ?? medicine.price ?? ""
      ),

      stock: String(medicine.stock ?? ""),
    });

    setShowForm(true);
  };

  /* -------------------- SAVE / UPDATE -------------------- */

  const handleSubmit = (e) => {
    e.preventDefault();

    if (typeof setMedicines !== "function") {
      window.alert(
        "Medicine state is not connected. Please check App.jsx."
      );
      return;
    }

    const medicineId = form.medicineId.trim();
    const name = form.name.trim();
    const batch = form.batch.trim();
    const manufacturer = form.manufacturer.trim();
    const supplierName = form.supplierName.trim();

    const stock = Number(form.stock);
    const purchasePrice = Number(form.purchasePrice);
    const sellingPrice = Number(form.sellingPrice);

    if (
      !medicineId ||
      !name ||
      !batch ||
      !manufacturer ||
      !form.expiry ||
      !form.supplyDate ||
      !supplierName
    ) {
      window.alert(
        "Please fill in all required medicine details."
      );
      return;
    }

    if (
      form.stock === "" ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      form.purchasePrice === "" ||
      !Number.isFinite(purchasePrice) ||
      purchasePrice < 0 ||
      form.sellingPrice === "" ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0
    ) {
      window.alert(
        "Please enter valid stock quantity, purchase price and selling price."
      );
      return;
    }

    if (form.supplyDate > today) {
      window.alert("Supply date cannot be in the future.");
      return;
    }

    const duplicateMedicine = medicineList.some(
      (medicine) =>
        String(medicine.medicineId || "").toLowerCase() ===
        medicineId.toLowerCase() &&
        String(medicine.id) !== String(editingId)
    );

    if (duplicateMedicine) {
      window.alert("This Medicine ID already exists.");
      return;
    }

    const medicineData = {
      medicineId,
      name,
      category: form.category,
      batch,
      manufacturer,
      expiry: form.expiry,
      stock,
      purchasePrice,
      sellingPrice,
      price: sellingPrice,
      supplierName,
      supplyDate: form.supplyDate,
    };

    if (editingId !== null) {
      setMedicines((previous) =>
        previous.map((medicine) =>
          String(medicine.id) === String(editingId)
            ? {
              ...medicine,
              ...medicineData,
            }
            : medicine
        )
      );
    } else {
      setMedicines((previous) => [
        ...previous,
        {
          ...medicineData,
          id: Date.now(),
        },
      ]);
    }

    closeForm();
  };

  /* -------------------- DELETE MEDICINE -------------------- */

  const deleteMedicine = (id) => {
    if (typeof setMedicines !== "function") {
      window.alert(
        "Medicine state is not connected. Check App.jsx."
      );
      return;
    }

    const medicine = medicineList.find(
      (item) => String(item.id) === String(id)
    );

    if (!medicine) {
      window.alert("Medicine not found. Please refresh the page.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${medicine.name}?`
    );

    if (!confirmed) return;

    setMedicines((previous) =>
      previous.filter(
        (item) => String(item.id) !== String(id)
      )
    );

    if (String(editingId) === String(id)) {
      closeForm();
    }
  };

  /* -------------------- CLOSE FORM -------------------- */

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  /* -------------------- UI -------------------- */

  return (
    <div className="dashboard-layout">
      <Sidebar
        activePage="Medicines"
        onNavigate={onNavigate}
      />

      <main className="main-content">
        <Header />

        <section className="medicine-page">

          {/* PAGE HEADING */}

          <div className="medicine-heading">
            <div>
              <h1>Medicines Management</h1>
              <p>
                Manage your pharmacy medicine inventory.
              </p>
            </div>

            <button
              type="button"
              className="medicine-add-btn"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add New Medicine
            </button>
          </div>

          {/* SUMMARY FILTER CARDS */}

          <div className="medicine-stats">

            <div
              className={`medicine-stat-card ${activeFilter === "All" ? "active-filter" : ""
                }`}
              role="button"
              tabIndex={0}
              aria-pressed={activeFilter === "All"}
              onClick={() => handleStatFilter("All")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleStatFilter("All");
                }
              }}
            >
              <div className="medicine-stat-icon purple">
                <Package />
              </div>

              <div>
                <p>Total Medicines</p>
                <h2>{total}</h2>
              </div>
            </div>

            <div
              className={`medicine-stat-card ${activeFilter === "Available" ? "active-filter" : ""
                }`}
              role="button"
              tabIndex={0}
              aria-pressed={activeFilter === "Available"}
              onClick={() => handleStatFilter("Available")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleStatFilter("Available");
                }
              }}
            >
              <div className="medicine-stat-icon blue">
                <CheckCircle />
              </div>

              <div>
                <p>Available Medicines</p>
                <h2>{available}</h2>
              </div>
            </div>

            <div
              className={`medicine-stat-card ${activeFilter === "Low Stock" ? "active-filter" : ""
                }`}
              role="button"
              tabIndex={0}
              aria-pressed={activeFilter === "Low Stock"}
              onClick={() => handleStatFilter("Low Stock")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleStatFilter("Low Stock");
                }
              }}
            >
              <div className="medicine-stat-icon orange">
                <AlertTriangle />
              </div>

              <div>
                <p>Low Stock</p>
                <h2>{lowStock}</h2>
              </div>
            </div>

            <div
              className={`medicine-stat-card ${activeFilter === "Expired" ? "active-filter" : ""
                }`}
              role="button"
              tabIndex={0}
              aria-pressed={activeFilter === "Expired"}
              onClick={() => handleStatFilter("Expired")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleStatFilter("Expired");
                }
              }}
            >
              <div className="medicine-stat-icon red">
                <CalendarX />
              </div>

              <div>
                <p>Expired Medicines</p>
                <h2>{expired}</h2>
              </div>
            </div>

          </div>

          {/* MEDICINE INVENTORY TABLE */}

          <div className="medicine-table-card">

            <div className="medicine-table-heading">
              <div>
                <h3>Medicine Inventory</h3>

                <p>
                  View and manage all medicine records.
                </p>

                {activeFilter !== "All" && (
                  <button
                    type="button"
                    className="clear-medicine-filter"
                    onClick={() => setActiveFilter("All")}
                  >
                    <X size={14} />
                    Clear {activeFilter} Filter
                  </button>
                )}
              </div>

              {/* SEARCH AND CATEGORY */}

              <div className="medicine-filters">

                <div className="medicine-search">
                  <Search size={18} />

                  <input
                    type="text"
                    placeholder="Search medicine, ID, batch, supplier..."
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

                {(search || category !== "All" || activeFilter !== "All") && (
                  <button
                    type="button"
                    className="medicine-reset-filter"
                    onClick={clearFilters}
                    title="Reset all filters"
                  >
                    <Filter size={15} />
                    Reset
                  </button>
                )}

              </div>
            </div>

            {/* ACTIVE FILTER INFORMATION */}

            <div className="medicine-filter-info">
              <span>
                {activeFilter === "All"
                  ? "Showing all medicines"
                  : `Showing ${activeFilter} medicines`}
              </span>

              <span>
                {filteredMedicines.length} of {total} medicines
              </span>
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
                    <th>Stock</th>
                    <th>Supplier Name</th>
                    <th>Supply Date</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMedicines.map((medicine) => {
                    const status = getStatus(medicine);

                    return (
                      <tr key={medicine.id}>
                        <td>
                          {medicine.medicineId || "N/A"}
                        </td>

                        <td className="medicine-name">
                          {medicine.name}
                        </td>

                        <td>{medicine.category}</td>

                        <td>{medicine.batch}</td>

                        <td>
                          {medicine.manufacturer || "N/A"}
                        </td>

                        <td>
                          ₹
                          {Number(
                            medicine.purchasePrice || 0
                          ).toFixed(2)}
                        </td>

                        <td>
                          ₹
                          {Number(
                            medicine.sellingPrice ??
                            medicine.price ??
                            0
                          ).toFixed(2)}
                        </td>

                        <td>{getMedicineStock(medicine)}</td>

                        <td>
                          {medicine.supplierName || "N/A"}
                        </td>

                        <td>
                          {formatDate(medicine.supplyDate)}
                        </td>

                        <td>
                          {formatDate(medicine.expiry)}
                        </td>

                        <td>
                          <span
                            className={`medicine-status ${status
                              .toLowerCase()
                              .replace(/\s+/g, "-")}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          <div className="medicine-actions">

                            <button
                              type="button"
                              className="edit-btn"
                              title="Edit Medicine"
                              onClick={() =>
                                openEditForm(medicine)
                              }
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              className="delete-btn"
                              title="Delete Medicine"
                              aria-label={`Delete ${medicine.name}`}
                              onClick={() =>
                                deleteMedicine(medicine.id)
                              }
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredMedicines.length === 0 && (
                    <tr>
                      <td colSpan="13" className="no-medicines">
                        No medicines found matching your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="medicine-table-footer">
              Showing {filteredMedicines.length} of {total} medicines
            </div>

          </div>

          {/* ADD / EDIT MEDICINE MODAL */}

          {showForm && (
            <div className="medicine-modal-overlay">
              <div className="medicine-modal">

                <div className="modal-heading">
                  <div>
                    <h2>
                      {editingId !== null
                        ? "Edit Medicine"
                        : "Add New Medicine"}
                    </h2>

                    <p>
                      Enter medicine details below.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="modal-close"
                    onClick={closeForm}
                  >
                    <X />
                  </button>
                </div>

                <form onSubmit={handleSubmit}>

                  <label>Medicine ID</label>
                  <input
                    required
                    type="text"
                    value={form.medicineId}
                    onChange={(e) =>
                      updateForm("medicineId", e.target.value)
                    }
                    placeholder="Enter medicine ID"
                  />

                  <label>Medicine Name</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      updateForm("name", e.target.value)
                    }
                    placeholder="Enter medicine name"
                  />

                  <label>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      updateForm("category", e.target.value)
                    }
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Injection">Injection</option>
                    <option value="Other">Other</option>
                  </select>

                  <label>Batch Number</label>
                  <input
                    required
                    type="text"
                    value={form.batch}
                    onChange={(e) =>
                      updateForm("batch", e.target.value)
                    }
                    placeholder="Enter batch number"
                  />

                  <label>Manufacturer</label>
                  <input
                    required
                    type="text"
                    value={form.manufacturer}
                    onChange={(e) =>
                      updateForm("manufacturer", e.target.value)
                    }
                    placeholder="Enter manufacturer name"
                  />

                  <label>Expiry Date</label>
                  <input
                    required
                    type="date"
                    value={form.expiry}
                    onChange={(e) =>
                      updateForm("expiry", e.target.value)
                    }
                  />

                  <label>Stock Quantity</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) =>
                      updateForm("stock", e.target.value)
                    }
                    placeholder="Enter stock quantity"
                  />

                  <div className="modal-form-grid">
                    <div>
                      <label>Purchase Price (₹)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.purchasePrice}
                        onChange={(e) =>
                          updateForm(
                            "purchasePrice",
                            e.target.value
                          )
                        }
                        placeholder="Purchase price"
                      />
                    </div>

                    <div>
                      <label>Selling Price (₹)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.sellingPrice}
                        onChange={(e) =>
                          updateForm(
                            "sellingPrice",
                            e.target.value
                          )
                        }
                        placeholder="Selling price"
                      />
                    </div>
                  </div>

                  <label>Supplier Name</label>
                  <input
                    required
                    type="text"
                    value={form.supplierName}
                    onChange={(e) =>
                      updateForm("supplierName", e.target.value)
                    }
                    placeholder="Enter supplier name"
                  />

                  <label>Supply Date</label>
                  <input
                    required
                    type="date"
                    max={today}
                    value={form.supplyDate}
                    onChange={(e) =>
                      updateForm("supplyDate", e.target.value)
                    }
                  />

                  <div className="modal-buttons">
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={closeForm}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="save-btn"
                    >
                      {editingId !== null
                        ? "Update Medicine"
                        : "Save Medicine"}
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

export default Medicines;
