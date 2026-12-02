
import { useState, useEffect, useMemo } from "react";
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  Receipt,
  IndianRupee,
  X,
  Printer,
  CheckCircle,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import "../styles/Sales.css";

const PATIENT_STORAGE_KEY = "hospital_appointments";
const HANDOFF_KEY = "pharmacySalesHandoff";
const SALES_KEY = "pharmacySales";
const MEDICINES_KEY = "pharmacyMedicines";
const PRESCRIPTION_KEY = "doctorPrescriptions";
const BILLING_KEY = "hospitalBillingData";

function readStorage(key, fallback = []) {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallback;

    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch (error) {
    console.error(`Storage read error (${key}):`, error);
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));

    window.dispatchEvent(
      new CustomEvent("hospital-data-updated", {
        detail: { key },
      })
    );

    return true;
  } catch (error) {
    console.error(`Storage save error (${key}):`, error);
    return false;
  }
}

function getText(...values) {
  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      return String(value).trim();
    }
  }

  return "";
}

function Sales({
  onNavigate,
  medicines = [],
  setMedicines,
  sales = [],
  setSales,
}) {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");

  const [patientId, setPatientId] = useState("");
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [patientStatus, setPatientStatus] = useState("");

  const [registeredPatients, setRegisteredPatients] = useState([]);
  const [handoffPatient, setHandoffPatient] = useState(null);
  const [pendingPrescription, setPendingPrescription] = useState(null);
  const [activePrescriptionId, setActivePrescriptionId] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [invoice, setInvoice] = useState(null);

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------

  const getMedicineName = (medicine) =>
    getText(
      medicine?.name,
      medicine?.medicineName,
      medicine?.medicationName,
      medicine?.title
    );

  const getStock = (medicine) =>
    Number(medicine?.stock) || 0;

  const getPrice = (medicine) =>
    Number(medicine?.price) || 0;

  const formatMoney = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });

  const getPatientId = (patient) =>
    getText(
      patient?.patientId,
      patient?.id,
      patient?.uhid
    );

  const getPatientName = (patient) =>
    getText(
      patient?.patientName,
      patient?.name,
      patient?.fullName
    );

  const getPrescriptionId = (prescription) =>
    getText(
      prescription?.prescriptionId,
      prescription?.id,
      prescription?._id,
      prescription?.recordId
    );

  // --------------------------------------------------
  // LOAD REGISTERED PATIENTS
  // --------------------------------------------------

  const loadPatients = () => {
    const stored = readStorage(PATIENT_STORAGE_KEY, []);

    setRegisteredPatients(
      Array.isArray(stored) ? stored : []
    );
  };

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(HANDOFF_KEY);

      if (!saved) return;

      const prescription = JSON.parse(saved);

      if (!prescription?.patientId) {
        alert("Prescription is missing the Patient ID.");
        sessionStorage.removeItem(HANDOFF_KEY);
        return;
      }

      const prescriptionId = getPrescriptionId(prescription);

      if (!prescriptionId) {
        alert("Prescription ID is missing. Unable to update its status.");
        sessionStorage.removeItem(HANDOFF_KEY);
        return;
      }

      const patient = {
        patientId: String(prescription.patientId),
        patientName: getText(
          prescription.patientName,
          prescription.name
        ),
        phone: getText(
          prescription.phone,
          prescription.patientPhone
        ),
      };

      // Keep the original prescription ID until sale completion.
      setActivePrescriptionId(prescriptionId);

      setHandoffPatient(patient);
      setPatientId(patient.patientId);
      setCustomer(patient.patientName);
      setPhone(patient.phone);
      setPatientStatus("found");
      setPendingPrescription(prescription);

    } catch (error) {
      console.error("Unable to receive prescription:", error);
      sessionStorage.removeItem(HANDOFF_KEY);
    }
  }, []);

  // --------------------------------------------------
  // RECEIVE DOCTOR PRESCRIPTION
  // --------------------------------------------------

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(HANDOFF_KEY);

      if (!saved) return;

      const prescription = JSON.parse(saved);

      if (!prescription?.patientId) {
        alert("Prescription is missing the Patient ID.");
        sessionStorage.removeItem(HANDOFF_KEY);
        return;
      }

      const patient = {
        patientId: String(prescription.patientId),
        patientName: getText(
          prescription.patientName,
          prescription.name
        ),
        phone: getText(
          prescription.phone,
          prescription.patientPhone
        ),
      };

      setHandoffPatient(patient);
      setPatientId(patient.patientId);
      setCustomer(patient.patientName);
      setPhone(patient.phone);
      setPatientStatus("found");
      setPendingPrescription(prescription);
    } catch (error) {
      console.error("Unable to receive prescription:", error);
      sessionStorage.removeItem(HANDOFF_KEY);
    }
  }, []);

  // --------------------------------------------------
  // SELECTED PATIENT
  // --------------------------------------------------

  const selectedPatient = useMemo(() => {
    const enteredId = String(patientId).trim().toLowerCase();

    if (!enteredId) return null;

    const registeredPatient = registeredPatients.find(
      (patient) =>
        getPatientId(patient).toLowerCase() === enteredId
    );

    if (registeredPatient) return registeredPatient;

    if (
      handoffPatient &&
      String(handoffPatient.patientId).trim().toLowerCase() === enteredId
    ) {
      return {
        patientId: handoffPatient.patientId,
        patientName: handoffPatient.patientName,
        phone: handoffPatient.phone,
      };
    }

    return null;
  }, [patientId, registeredPatients, handoffPatient]);

  useEffect(() => {
    if (!patientId.trim()) return;

    if (selectedPatient) {
      setCustomer(
        getPatientName(selectedPatient) ||
        handoffPatient?.patientName ||
        ""
      );

      setPhone(
        getText(
          selectedPatient.phone,
          selectedPatient.patientPhone,
          handoffPatient?.phone
        )
      );

      setPatientStatus("found");
    } else {
      setCustomer("");
      setPhone("");
      setPatientStatus("not-found");
    }
  }, [selectedPatient, patientId, handoffPatient]);

  // --------------------------------------------------
  // AUTOMATICALLY ADD PRESCRIBED MEDICINES
  // --------------------------------------------------

  useEffect(() => {
    if (!pendingPrescription) return;

    if (!Array.isArray(medicines) || medicines.length === 0) {
      return;
    }

    const prescribedMedicines = Array.isArray(
      pendingPrescription.medicines
    )
      ? pendingPrescription.medicines
      : [];

    const newCart = [];
    const unavailableMedicines = [];

    prescribedMedicines.forEach((prescribed) => {
      const prescribedName = getText(
        prescribed.name,
        prescribed.medicineName,
        prescribed.drugName
      ).toLowerCase();

      if (!prescribedName) return;

      const inventoryMedicine = medicines.find(
        (item) =>
          getMedicineName(item).toLowerCase() === prescribedName
      );

      if (!inventoryMedicine) {
        unavailableMedicines.push(prescribedName);
        return;
      }

      const requestedQuantity = Math.max(
        1,
        Number(
          prescribed.quantity ??
          prescribed.qty ??
          prescribed.prescribedQuantity
        ) || 1
      );

      const availableStock = getStock(inventoryMedicine);

      if (availableStock < requestedQuantity) {
        unavailableMedicines.push(
          `${getMedicineName(inventoryMedicine)} - Required: ${requestedQuantity}, Available: ${availableStock}`
        );
        return;
      }

      const existingItem = newCart.find(
        (item) =>
          String(item.id) === String(inventoryMedicine.id)
      );

      if (existingItem) {
        const combinedQuantity =
          existingItem.quantity + requestedQuantity;

        if (combinedQuantity > availableStock) {
          unavailableMedicines.push(
            `${getMedicineName(inventoryMedicine)} - Insufficient stock`
          );
          return;
        }

        existingItem.quantity = combinedQuantity;
      } else {
        newCart.push({
          ...inventoryMedicine,
          price: getPrice(inventoryMedicine),
          quantity: requestedQuantity,
          dosage: prescribed.dosage || "",
          frequency: prescribed.frequency || "",
          duration: prescribed.duration || "",
        });
      }
    });

    setCart(newCart);

    setPendingPrescription(null);
    setActivePrescriptionId("");

    sessionStorage.removeItem(HANDOFF_KEY);

    if (unavailableMedicines.length > 0) {
      alert(
        "Some prescribed medicines could not be added:\n\n" +
        unavailableMedicines.join("\n") +
        "\n\nPlease check inventory and available stock."
      );
    }
  }, [pendingPrescription, medicines]);

  // --------------------------------------------------
  // PATIENT ID INPUT
  // --------------------------------------------------

  const handlePatientIdChange = (value) => {
    setHandoffPatient(null);
    setPatientId(value);

    const enteredId = String(value).trim().toLowerCase();

    if (!enteredId) {
      setCustomer("");
      setPhone("");
      setPatientStatus("");
      return;
    }

    const patient = registeredPatients.find(
      (item) =>
        getPatientId(item).toLowerCase() === enteredId
    );

    if (patient) {
      setCustomer(getPatientName(patient));
      setPhone(
        getText(patient.phone, patient.patientPhone)
      );
      setPatientStatus("found");
    } else {
      setCustomer("");
      setPhone("");
      setPatientStatus("not-found");
    }
  };

  // --------------------------------------------------
  // MEDICINE SEARCH
  // --------------------------------------------------

  const filteredMedicines = medicines.filter((medicine) =>
    getMedicineName(medicine)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // --------------------------------------------------
  // CART HANDLERS
  // --------------------------------------------------

  const addToCart = (medicine) => {
    const availableStock = getStock(medicine);

    if (availableStock <= 0) {
      alert("Medicine is out of stock.");
      return;
    }

    setCart((previous) => {
      const existing = previous.find(
        (item) => String(item.id) === String(medicine.id)
      );

      if (existing) {
        if (existing.quantity >= availableStock) {
          alert("Available stock limit reached.");
          return previous;
        }

        return previous.map((item) =>
          String(item.id) === String(medicine.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previous,
        {
          ...medicine,
          price: getPrice(medicine),
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (id, amount) => {
    setCart((previous) =>
      previous
        .map((item) => {
          if (String(item.id) !== String(id)) return item;

          const currentMedicine = medicines.find(
            (medicine) => String(medicine.id) === String(id)
          );

          if (!currentMedicine) return item;

          const newQuantity = item.quantity + amount;

          if (newQuantity > getStock(currentMedicine)) {
            alert("Available stock limit reached.");
            return item;
          }

          return {
            ...item,
            quantity: newQuantity,
          };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((previous) =>
      previous.filter(
        (item) => String(item.id) !== String(id)
      )
    );
  };

  // --------------------------------------------------
  // BILL CALCULATION
  // --------------------------------------------------

  const subtotal = cart.reduce(
    (total, item) =>
      total + getPrice(item) * item.quantity,
    0
  );

  const gst = subtotal * 0.05;
  const grandTotal = subtotal + gst;

  const todaySales = sales.reduce((total, sale) => {
    const saleDate = sale.createdAt
      ? new Date(sale.createdAt)
      : null;

    const isToday =
      saleDate &&
      !Number.isNaN(saleDate.getTime()) &&
      saleDate.toDateString() === new Date().toDateString();

    return isToday
      ? total + Number(sale.total || 0)
      : total;
  }, 0);

  // --------------------------------------------------
  // RESET PATIENT
  // --------------------------------------------------

  const resetPatient = () => {
    setPatientId("");
    setCustomer("");
    setPhone("");
    setPatientStatus("");
    setHandoffPatient(null);
  };

  // --------------------------------------------------
  // UPDATE PRESCRIPTION STATUS
  // --------------------------------------------------

  const updatePrescriptionStatus = (prescriptionId, sale) => {
    if (!prescriptionId) {
      console.error("Prescription ID is missing.");
      return false;
    }

    try {
      const storedPrescriptions = readStorage(
        PRESCRIPTION_KEY,
        []
      );

      if (!Array.isArray(storedPrescriptions)) {
        return false;
      }

      let prescriptionFound = false;

      const updatedPrescriptions = storedPrescriptions.map(
        (prescription) => {
          const currentId = getPrescriptionId(prescription);

          if (String(currentId) !== String(prescriptionId)) {
            return prescription;
          }

          prescriptionFound = true;

          return {
            ...prescription,

            // Pharmacy prescription status
            pharmacyStatus: "Completed",
            dispensingStatus: "Completed",
            prescriptionStatus: "Completed",

            // Payment details
            pharmacyPaymentStatus: "Paid",
            pharmacyInvoiceId: sale.id,
            pharmacyPaidAmount: sale.total,
            pharmacyPaymentMethod: sale.paymentMethod,
            pharmacyPaymentDate: sale.createdAt,

            // Additional sale details
            pharmacySaleId: sale.id,
            pharmacySaleStatus: "Completed",
          };
        }
      );

      if (!prescriptionFound) {
        console.error(
          "Matching prescription not found:",
          prescriptionId
        );
        return false;
      }

      const saved = saveStorage(
        PRESCRIPTION_KEY,
        updatedPrescriptions
      );

      if (!saved) return false;

      window.dispatchEvent(
        new Event("prescriptions-updated")
      );

      window.dispatchEvent(
        new Event("doctor-data-updated")
      );

      window.dispatchEvent(
        new Event("patients-updated")
      );

      return true;

    } catch (error) {
      console.error("Prescription status update failed:", error);
      return false;
    }
  };
  // --------------------------------------------------
  // CREATE PAID BILL IN BILLING DASHBOARD
  // --------------------------------------------------

  const createPharmacyBillingRecord = (sale) => {
    const existingBills = readStorage(BILLING_KEY, []);

    const bills = Array.isArray(existingBills)
      ? existingBills
      : [];

    // Prevent duplicate billing records for the same invoice.
    const alreadyExists = bills.some(
      (bill) =>
        getText(
          bill.sourceSaleId,
          bill.saleId,
          bill.invoiceId
        ) === sale.id
    );

    if (alreadyExists) return;

    const now = new Date();

    const bill = {
      id: `PHB-${sale.id}`,
      billNumber: sale.id,

      sourceSaleId: sale.id,
      saleId: sale.id,
      invoiceId: sale.id,

      patientId: sale.patientId,
      patientName: sale.customer,
      age: "",
      email: "",
      phone: sale.phone || "",
      gender: "",
      address: "",

      department: "Pharmacy",
      serviceName: "Pharmacy Medicine Sale",

      amount: sale.total,
      totalAmount: sale.total,
      paidAmount: sale.total,
      pendingAmount: 0,

      paymentMethod: sale.paymentMethod,
      paymentStatus: "Paid",
      status: "Paid",

      paymentHistory: [
        {
          id: `PAY-${sale.id}`,
          amount: sale.total,
          paymentMethod: sale.paymentMethod,
          date: sale.createdAt,
          status: "Completed",
          referenceId: sale.id,
        },
      ],

      items: sale.items,

      date: now.toLocaleString("en-IN"),
      createdAt: sale.createdAt,
      updatedAt: sale.createdAt,
    };

    const updatedBills = [bill, ...bills];

    saveStorage(BILLING_KEY, updatedBills);

    window.dispatchEvent(
      new Event("billing-data-updated")
    );
  };

  // --------------------------------------------------
  // COMPLETE SALE
  // --------------------------------------------------

  const completeSale = (event) => {
    event.preventDefault();

    if (!patientId.trim()) {
      alert("Please enter Patient ID.");
      return;
    }

    if (!selectedPatient) {
      alert("Patient not found. Please enter a valid Patient ID.");
      return;
    }

    const patientName =
      getPatientName(selectedPatient) || customer;

    if (!patientName) {
      alert("Patient name is missing.");
      return;
    }

    if (cart.length === 0) {
      alert("Please add medicines to cart.");
      return;
    }

    if (typeof setSales !== "function") {
      alert("Sales data is not connected. Please check App.jsx.");
      return;
    }

    if (typeof setMedicines !== "function") {
      alert("Medicine inventory is not connected. Please check App.jsx.");
      return;
    }

    if (grandTotal <= 0) {
      alert("Invalid bill amount.");
      return;
    }

    // Validate latest inventory from LocalStorage.
    const latestMedicines = readStorage(
      MEDICINES_KEY,
      medicines
    );

    const inventory = Array.isArray(latestMedicines)
      ? latestMedicines
      : medicines;

    for (const item of cart) {
      const currentMedicine = inventory.find(
        (medicine) =>
          String(medicine.id) === String(item.id)
      );

      if (!currentMedicine) {
        alert(`${getMedicineName(item)} is no longer available.`);
        return;
      }

      if (getStock(currentMedicine) < item.quantity) {
        alert(
          `Not enough stock for ${getMedicineName(currentMedicine)}. Available: ${getStock(currentMedicine)}`
        );
        return;
      }
    }

    const now = new Date();

    const currentItems = cart.map((item) => {
      const currentMedicine = inventory.find(
        (medicine) =>
          String(medicine.id) === String(item.id)
      );

      return {
        ...currentMedicine,
        price: getPrice(currentMedicine),
        quantity: item.quantity,
      };
    });

    const currentSubtotal = currentItems.reduce(
      (total, item) =>
        total + item.price * item.quantity,
      0
    );

    const currentGst = currentSubtotal * 0.05;
    const currentGrandTotal =
      currentSubtotal + currentGst;

    const prescriptionId =
      activePrescriptionId ||
      getPrescriptionId(pendingPrescription || {}) ||
      getPrescriptionId(readStorage(HANDOFF_KEY, {}));
    // The prescription ID is saved in the sale.
    const sale = {
      id: "INV" + now.getTime().toString().slice(-7),

      prescriptionId: prescriptionId || "",

      patientId:
        getPatientId(selectedPatient) || patientId.trim(),

      customer: patientName,

      phone: getText(
        selectedPatient.phone,
        selectedPatient.patientPhone,
        phone
      ),

      items: currentItems,

      subtotal: currentSubtotal,
      gst: currentGst,
      total: currentGrandTotal,

      paymentMethod,

      paymentStatus: "Paid",
      status: "Completed",

      date: now.toLocaleString("en-IN"),
      createdAt: now.toISOString(),
    };

    // Save latest medicine stock.
    const updatedMedicines = inventory.map((medicine) => {
      const soldItem = cart.find(
        (item) =>
          String(item.id) === String(medicine.id)
      );

      if (!soldItem) return medicine;

      return {
        ...medicine,
        stock: Math.max(
          0,
          getStock(medicine) - soldItem.quantity
        ),
      };
    });

    // Save sale to LocalStorage and React state.
    const latestSales = readStorage(SALES_KEY, sales);

    const existingSales = Array.isArray(latestSales)
      ? latestSales
      : [];

    const updatedSales = [
      sale,
      ...existingSales.filter(
        (item) => item.id !== sale.id
      ),
    ];

    const stockSaved = saveStorage(
      MEDICINES_KEY,
      updatedMedicines
    );

    const salesSaved = saveStorage(
      SALES_KEY,
      updatedSales
    );

    if (!stockSaved || !salesSaved) {
      alert(
        "Unable to save the sale or inventory. Please check browser storage and try again."
      );
      return;
    }

    setMedicines(updatedMedicines);
    setSales(updatedSales);

    // Notify same-browser dashboards immediately.
    window.dispatchEvent(
      new Event("pharmacy-sales-updated")
    );

    window.dispatchEvent(
      new Event("pharmacy-data-updated")
    );

    // Update Doctor prescription status.
    const prescriptionUpdated = updatePrescriptionStatus(
      prescriptionId,
      sale
    );

    if (!prescriptionUpdated && prescriptionId) {
      console.error(
        "Sale completed, but prescription status could not be updated."
      );

      alert(
        "Sale completed successfully, but the prescription status could not be updated. Please refresh the Patients page and check again."
      );
    }

    // Create the matching Paid Pharmacy bill.
    createPharmacyBillingRecord(sale);

    // Show invoice only after saving succeeds.
    setInvoice(sale);

    setCart([]);
    resetPatient();
    setPaymentMethod("Cash");
    setSearch("");
    setPendingPrescription(null);

    sessionStorage.removeItem(HANDOFF_KEY);
  };

  const closeInvoice = () => setInvoice(null);

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="Sales" onNavigate={onNavigate} />

      <main className="main-content">
        <Header />

        <section className="sales-page">
          <div className="sales-heading">
            <div>
              <h1>Sales Management</h1>
              <p>
                Manage pharmacy billing and customer transactions.
              </p>
            </div>
          </div>

          <div className="sales-stats">
            <div className="sales-stat-card">
              <div className="sales-stat-icon purple">
                <IndianRupee />
              </div>
              <div>
                <p>Today's Sales</p>
                <h2>{formatMoney(todaySales)}</h2>
              </div>
            </div>

            <div className="sales-stat-card">
              <div className="sales-stat-icon blue">
                <Receipt />
              </div>
              <div>
                <p>Total Transactions</p>
                <h2>{sales.length}</h2>
              </div>
            </div>

            <div className="sales-stat-card">
              <div className="sales-stat-icon green">
                <ShoppingCart />
              </div>
              <div>
                <p>Medicines in Cart</p>
                <h2>
                  {cart.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  )}
                </h2>
              </div>
            </div>

            <div className="sales-stat-card">
              <div className="sales-stat-icon orange">
                <IndianRupee />
              </div>
              <div>
                <p>Current Bill</p>
                <h2>{formatMoney(grandTotal)}</h2>
              </div>
            </div>
          </div>

          <div className="sales-layout">
            {/* MEDICINE SELECTION */}

            <div className="sales-products">
              <div className="sales-section-heading">
                <div>
                  <h3>Select Medicines</h3>
                  <p>Search and add medicines to the bill.</p>
                </div>
              </div>

              <div className="sales-search">
                <Search size={18} />
                <input
                  placeholder="Search medicine name..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />
              </div>

              <div className="medicine-product-list">
                {filteredMedicines.map((medicine) => (
                  <div
                    className="medicine-product"
                    key={medicine.id}
                  >
                    <div className="product-icon">
                      <ShoppingCart size={22} />
                    </div>

                    <div className="product-details">
                      <h4>{getMedicineName(medicine)}</h4>
                      <p>{medicine.category || "Medicine"}</p>
                      <strong>
                        {formatMoney(getPrice(medicine))}
                      </strong>
                      <small>Stock: {getStock(medicine)}</small>
                    </div>

                    <button
                      type="button"
                      className="product-add-btn"
                      onClick={() => addToCart(medicine)}
                      disabled={getStock(medicine) <= 0}
                      title="Add to cart"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                ))}

                {filteredMedicines.length === 0 && (
                  <p className="sales-empty">
                    No medicines found.
                  </p>
                )}
              </div>
            </div>

            {/* CURRENT BILL */}

            <div className="sales-cart">
              <div className="sales-section-heading">
                <div>
                  <h3>
                    <ShoppingCart size={19} />
                    Current Bill
                  </h3>
                  <p>{cart.length} different medicines</p>
                </div>

                <span className="cart-count">{cart.length}</span>
              </div>

              {/* PATIENT DETAILS */}

              <div className="customer-details">
                <div className="patient-form-heading">
                  <h4>Patient Details</h4>
                  <span>Registered Patient</span>
                </div>

                <label htmlFor="patientId">Patient ID *</label>
                <input
                  id="patientId"
                  type="text"
                  placeholder="Enter Patient ID"
                  value={patientId}
                  onChange={(event) =>
                    handlePatientIdChange(event.target.value)
                  }
                  autoComplete="off"
                />

                {patientStatus === "found" && (
                  <small className="patient-found">
                    <CheckCircle size={14} />
                    Patient found successfully
                  </small>
                )}

                {patientStatus === "not-found" && (
                  <small className="patient-not-found">
                    Patient ID not found. Check the ID and try again.
                  </small>
                )}

                <label htmlFor="patientName">Patient Name</label>
                <input
                  id="patientName"
                  type="text"
                  placeholder="Automatically filled"
                  value={customer}
                  readOnly
                />

                <label htmlFor="patientPhone">Patient Number</label>
                <input
                  id="patientPhone"
                  type="tel"
                  placeholder="Automatically filled"
                  value={phone}
                  readOnly
                />

                {handoffPatient && (
                  <small className="patient-found">
                    <CheckCircle size={14} />
                    Doctor prescription patient loaded
                  </small>
                )}
              </div>

              {/* CART ITEMS */}

              <div className="cart-items">
                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-item-info">
                      <h4>{getMedicineName(item)}</h4>
                      <p>
                        {formatMoney(getPrice(item))} × {item.quantity}
                      </p>

                      {item.dosage && (
                        <small>
                          {item.dosage} | {item.frequency} | {item.duration}
                        </small>
                      )}
                    </div>

                    <div className="quantity-controls">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, -1)
                        }
                      >
                        <Minus size={13} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, 1)
                        }
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <strong>
                      {formatMoney(
                        getPrice(item) * item.quantity
                      )}
                    </strong>

                    <button
                      type="button"
                      className="remove-item"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}

                {cart.length === 0 && (
                  <div className="empty-cart">
                    <ShoppingCart size={35} />
                    <p>Your cart is empty</p>
                    <small>
                      Add medicines to start billing.
                    </small>
                  </div>
                )}
              </div>

              {/* PAYMENT */}

              <div className="payment-section">
                <label>Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value)
                  }
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                </select>
              </div>

              {/* BILL SUMMARY */}

              <div className="bill-summary">
                <div>
                  <span>Subtotal</span>
                  <strong>{formatMoney(subtotal)}</strong>
                </div>

                <div>
                  <span>GST (5%)</span>
                  <strong>{formatMoney(gst)}</strong>
                </div>

                <div className="bill-total">
                  <span>Grand Total</span>
                  <strong>{formatMoney(grandTotal)}</strong>
                </div>
              </div>

              <button
                type="button"
                className="checkout-btn"
                onClick={completeSale}
                disabled={cart.length === 0}
              >
                <Receipt size={18} />
                Complete Sale
              </button>
            </div>
          </div>

          {/* RECENT TRANSACTIONS */}

          <div className="recent-sales-card">
            <div className="sales-section-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Latest completed pharmacy bills.</p>
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Patient ID</th>
                    <th>Patient Name</th>
                    <th>Patient Number</th>
                    <th>Date</th>
                    <th>Payment</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id}>
                      <td>{sale.id}</td>
                      <td>{sale.patientId || "-"}</td>
                      <td>{sale.customer || "-"}</td>
                      <td>{sale.phone || "-"}</td>
                      <td>{sale.date || "-"}</td>
                      <td>{sale.paymentMethod || "-"}</td>
                      <td>{formatMoney(sale.total)}</td>
                      <td>
                        <span className="sale-completed">
                          {sale.paymentStatus === "Paid"
                            ? "Paid"
                            : "Completed"}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {sales.length === 0 && (
                    <tr>
                      <td colSpan="8" className="sales-empty">
                        No transactions yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* INVOICE MODAL */}

          {invoice && (
            <div className="invoice-overlay">
              <div className="invoice-modal">
                <div className="invoice-header">
                  <div className="invoice-success">
                    <CheckCircle size={35} />
                  </div>

                  <button
                    type="button"
                    className="invoice-close"
                    onClick={closeInvoice}
                  >
                    <X />
                  </button>
                </div>

                <div className="invoice-title">
                  <h2>Sale Completed!</h2>
                  <p>Your pharmacy invoice is ready.</p>
                </div>

                <div
                  className="invoice-content"
                  id="print-invoice"
                >
                  <h2>Medicare Pharmacy</h2>
                  <p>Sales Invoice</p>
                  <hr />

                  <div className="invoice-info">
                    <span>Invoice: {invoice.id}</span>
                    <span>{invoice.date}</span>
                    <span>Patient ID: {invoice.patientId}</span>
                    <span>Patient Name: {invoice.customer}</span>
                    <span>
                      Patient Number: {invoice.phone || "Not provided"}
                    </span>
                    <span>Payment Status: Paid</span>
                  </div>

                  <table>
                    <thead>
                      <tr>
                        <th>Medicine</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>

                    <tbody>
                      {invoice.items.map((item) => (
                        <tr key={item.id}>
                          <td>{getMedicineName(item)}</td>
                          <td>{item.quantity}</td>
                          <td>{formatMoney(item.price)}</td>
                          <td>
                            {formatMoney(
                              item.price * item.quantity
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="invoice-total">
                    <p>
                      Subtotal: {formatMoney(invoice.subtotal)}
                    </p>
                    <p>GST: {formatMoney(invoice.gst)}</p>
                    <h3>Total: {formatMoney(invoice.total)}</h3>
                    <p>Payment: {invoice.paymentMethod}</p>
                    <p>
                      Payment Status: <strong>Paid</strong>
                    </p>
                  </div>

                  <p className="invoice-thanks">
                    Thank you for visiting Medicare Pharmacy!
                  </p>
                </div>

                <div className="invoice-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={closeInvoice}
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    className="save-btn"
                    onClick={() => window.print()}
                  >
                    <Printer size={17} />
                    Print Invoice
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Sales;
