
import { useEffect, useMemo, useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
  Users,
  Search,
  X,
  Pill,
  ChevronDown,
  ClipboardList,
  Phone,
  Mail,
  MapPin,
  CalendarDays,
  ArrowRight,
  Eye,
  Edit,
  Save
} from "lucide-react";

import "../styles/Customers.css";

const PRESCRIPTION_KEY = "doctorPrescriptions";
const PATIENT_KEY = "pharmacyPatients";
const HANDOFF_KEY = "pharmacySalesHandoff";

const readStorage = (key) => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Unable to read ${key}:`, error);
    return [];
  }
};

const getValue = (source, keys) => {
  for (const key of keys) {
    const value = source?.[key];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      return String(value).trim();
    }
  }

  return "";
};

const getDetails = (patient) =>
  patient?.patientDetails ||
  patient?.patientInfo ||
  patient?.personalDetails ||
  {};

const normalizePatient = (patient = {}) => {
  const details = getDetails(patient);

  return {
    patientId: getValue(patient, [
      "patientId", "patientID", "patient_id", "id", "uhid"
    ]) || getValue(details, ["patientId", "patientID", "id"]),

    name: getValue(patient, [
      "name", "patientName", "patient_name", "fullName"
    ]) || getValue(details, ["name", "patientName", "fullName"]),

    phone: getValue(patient, [
      "phone", "phoneNumber", "mobile", "mobileNumber",
      "patientPhone", "contactNumber"
    ]) || getValue(details, [
      "phone", "phoneNumber", "mobile", "mobileNumber"
    ]),

    email: getValue(patient, [
      "email", "patientEmail", "emailAddress"
    ]) || getValue(details, [
      "email", "patientEmail", "emailAddress"
    ]),

    address: getValue(patient, [
      "address", "patientAddress", "fullAddress"
    ]) || getValue(details, [
      "address", "patientAddress", "fullAddress"
    ])
  };
};

const emptyPatientForm = {
  patientId: "",
  name: "",
  phone: "",
  email: "",
  address: ""
};

function Patients({ onNavigate }) {
  const [prescriptions, setPrescriptions] = useState(() =>
    readStorage(PRESCRIPTION_KEY)
  );

  const [patientRecords, setPatientRecords] = useState(() =>
    readStorage(PATIENT_KEY)
  );

  const [search, setSearch] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState("all");

  const [patientSearch, setPatientSearch] = useState("");
  const [showPatientOptions, setShowPatientOptions] = useState(false);

  const [selectedPrescription, setSelectedPrescription] = useState(null);

  const [editingPatient, setEditingPatient] = useState(null);
  const [patientForm, setPatientForm] = useState(emptyPatientForm);

  const [message, setMessage] = useState("");

  const loadData = () => {
    setPrescriptions(readStorage(PRESCRIPTION_KEY));
    setPatientRecords(readStorage(PATIENT_KEY));
  };

  useEffect(() => {
    loadData();

    const refresh = () => {
      loadData();
    };

    window.addEventListener("storage", refresh);
    window.addEventListener("doctor-data-updated", refresh);
    window.addEventListener("prescriptions-updated", refresh);
    window.addEventListener("patients-updated", refresh);
    window.addEventListener("pharmacy-sales-updated", refresh);
    window.addEventListener("hospital-data-updated", refresh);
    window.addEventListener("focus", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("doctor-data-updated", refresh);
      window.removeEventListener("prescriptions-updated", refresh);
      window.removeEventListener("patients-updated", refresh);
      window.removeEventListener("pharmacy-sales-updated", refresh);
      window.removeEventListener("hospital-data-updated", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  // Match prescriptions with registered Pharmacy patients.
  const prescriptionList = useMemo(() => {
    return prescriptions.map((prescription, index) => {
      const prescriptionId = getValue(prescription, [
        "patientId", "patientID", "patient_id"
      ]).toLowerCase();

      const prescriptionName = getValue(prescription, [
        "patientName", "patient_name", "patient"
      ]).toLowerCase();

      const patient = patientRecords.find((item) => {
        const normalized = normalizePatient(item);

        return (
          (prescriptionId &&
            normalized.patientId.toLowerCase() === prescriptionId) ||
          (prescriptionName &&
            normalized.name.toLowerCase() === prescriptionName)
        );
      });

      const registered = normalizePatient(patient || {});
      const prescriptionStatus = (
        prescription.pharmacyStatus ||
        prescription.dispensingStatus ||
        prescription.prescriptionStatus ||
        prescription.status ||
        "Updated"
      ).toString();

      return {
        ...prescription,

        id: prescription.id || prescription.prescriptionId || `PRES-${index}`,

        patientId:
          getValue(prescription, [
            "patientId", "patientID", "patient_id"
          ]) ||
          registered.patientId ||
          "Not available",

        patientName:
          getValue(prescription, [
            "patientName", "patient_name", "patient"
          ]) ||
          registered.name ||
          "Unknown Patient",

        // Registered patient information takes priority.
        phone: registered.phone ||
          getValue(prescription, [
            "phone", "phoneNumber", "mobile",
            "patientPhone", "patientNumber"
          ]),

        email: registered.email ||
          getValue(prescription, [
            "email", "patientEmail", "emailAddress"
          ]),

        address: registered.address ||
          getValue(prescription, [
            "address", "patientAddress", "fullAddress"
          ]),

        doctorName:
          getValue(prescription, [
            "doctorName", "doctor", "doctor_name"
          ]) || "Doctor not specified",

        prescriptionDate:
          prescription.prescriptionDate ||
          prescription.createdAt ||
          prescription.date ||
          "",

        diagnosis: prescription.diagnosis || "",

        medicines: Array.isArray(prescription.medicines)
          ? prescription.medicines
          : [],

        notes: prescription.notes || "",

        status: prescriptionStatus
      };
    });
  }, [prescriptions, patientRecords]);

  // Unique patients.
  const uniquePatients = useMemo(() => {
    const map = new Map();

    prescriptionList.forEach((prescription) => {
      const key = String(prescription.patientId);

      if (!map.has(key)) {
        map.set(key, {
          patientId: prescription.patientId,
          patientName: prescription.patientName
        });
      }
    });

    return Array.from(map.values());
  }, [prescriptionList]);

  const filteredPatientOptions = uniquePatients.filter((patient) => {
    const value = patientSearch.toLowerCase().trim();

    return (
      String(patient.patientName).toLowerCase().includes(value) ||
      String(patient.patientId).toLowerCase().includes(value)
    );
  });

  const selectedPatient = uniquePatients.find(
    (patient) =>
      String(patient.patientId) === String(selectedPatientId)
  );

  const filteredPrescriptions = prescriptionList.filter((prescription) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      String(prescription.patientName).toLowerCase().includes(searchText) ||
      String(prescription.patientId).toLowerCase().includes(searchText) ||
      String(prescription.doctorName).toLowerCase().includes(searchText) ||
      prescription.medicines.some((medicine) =>
        String(medicine.name || medicine.medicineName || "")
          .toLowerCase()
          .includes(searchText)
      );

    const matchesPatient =
      selectedPatientId === "all" ||
      String(prescription.patientId) === String(selectedPatientId);

    return matchesSearch && matchesPatient;
  });

  const totalMedicines = prescriptionList.reduce(
    (total, item) => total + item.medicines.length,
    0
  );

  const formatDate = (dateValue) => {
    if (!dateValue) return "—";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return dateValue;

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatientId(patient.patientId);
    setPatientSearch(patient.patientName);
    setShowPatientOptions(false);
  };

  const clearPatientFilter = () => {
    setSelectedPatientId("all");
    setPatientSearch("");
    setShowPatientOptions(false);
  };

  // Find registered patient record.
  const findPatientRecord = (prescription) => {
    return patientRecords.find((record) => {
      const patient = normalizePatient(record);

      return (
        String(patient.patientId) === String(prescription.patientId) ||
        (
          patient.name.toLowerCase() ===
          String(prescription.patientName).toLowerCase()
        )
      );
    });
  };

  // Open patient edit form.
  const openEditPatient = (prescription) => {
    const record = findPatientRecord(prescription);
    const normalized = normalizePatient(record || {});

    setEditingPatient({
      patientId: prescription.patientId,
      name: prescription.patientName,
      recordId: record?.id
    });

    setPatientForm({
      patientId: prescription.patientId,
      name: prescription.patientName,
      phone: normalized.phone || prescription.phone || "",
      email: normalized.email || prescription.email || "",
      address: normalized.address || prescription.address || ""
    });
  };

  // Save patient contact information.
  const savePatientDetails = (event) => {
    event.preventDefault();

    if (!patientForm.phone.trim()) {
      alert("Please enter patient phone number.");
      return;
    }

    if (!patientForm.email.trim()) {
      alert("Please enter patient email.");
      return;
    }

    if (!patientForm.address.trim()) {
      alert("Please enter patient address.");
      return;
    }

    try {
      const updatedPatients = [...patientRecords];

      const index = updatedPatients.findIndex((record) => {
        const patient = normalizePatient(record);

        return (
          String(patient.patientId) ===
          String(editingPatient.patientId)
        );
      });

      const updatedDetails = {
        phone: patientForm.phone.trim(),
        phoneNumber: patientForm.phone.trim(),
        mobile: patientForm.phone.trim(),
        email: patientForm.email.trim(),
        patientEmail: patientForm.email.trim(),
        address: patientForm.address.trim(),
        patientAddress: patientForm.address.trim()
      };

      if (index >= 0) {
        const oldRecord = updatedPatients[index];
        const oldDetails = getDetails(oldRecord);

        updatedPatients[index] = {
          ...oldRecord,
          ...updatedDetails,
          patientId: patientForm.patientId,
          name: patientForm.name,
          patientName: patientForm.name,
          patientDetails: {
            ...oldDetails,
            ...updatedDetails
          }
        };
      } else {
        updatedPatients.push({
          patientId: patientForm.patientId,
          id: patientForm.patientId,
          name: patientForm.name,
          patientName: patientForm.name,
          ...updatedDetails,
          patientDetails: { ...updatedDetails }
        });
      }

      localStorage.setItem(
        PATIENT_KEY,
        JSON.stringify(updatedPatients)
      );

      setPatientRecords(updatedPatients);
      setEditingPatient(null);
      setPatientForm(emptyPatientForm);

      window.dispatchEvent(new Event("patients-updated"));
      window.dispatchEvent(new Event("patient-data-updated"));

      setMessage("Patient details updated successfully.");

      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Patient update failed:", error);
      alert("Unable to update patient details.");
    }
  };

  // Transfer prescription to Pharmacy Sales.
  const sendPrescriptionToSales = (prescription) => {
    if (!prescription) return;

    if (
      !prescription.patientId ||
      prescription.patientId === "Not available"
    ) {
      alert("Patient ID is missing.");
      return;
    }

    if (!prescription.medicines.length) {
      alert("No prescribed medicines are available.");
      return;
    }

    const handoffData = {
      prescriptionId: prescription.id,
      patientId: String(prescription.patientId),
      patientName: prescription.patientName,
      phone: prescription.phone || "",
      email: prescription.email || "",
      address: prescription.address || "",
      doctorName: prescription.doctorName,
      diagnosis: prescription.diagnosis,
      prescriptionDate: prescription.prescriptionDate,
      notes: prescription.notes,

      medicines: prescription.medicines.map((medicine) => ({
        name: medicine.name || medicine.medicineName || "",
        medicineName: medicine.medicineName || medicine.name || "",
        dosage: medicine.dosage || "",
        frequency: medicine.frequency || "",
        duration: medicine.duration || "",
        quantity: medicine.quantity || "",
        instructions: medicine.instructions || ""
      }))
    };

    try {
      sessionStorage.setItem(
        HANDOFF_KEY,
        JSON.stringify(handoffData)
      );

      setSelectedPrescription(null);

      if (typeof onNavigate === "function") {
        onNavigate("Sales");
      } else {
        alert("Sales navigation is not connected. Check App.jsx.");
      }
    } catch (error) {
      console.error("Sales handoff failed:", error);
      alert("Unable to transfer prescription.");
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="Patients" onNavigate={onNavigate} />

      <main className="main-content">
        <Header />

        <section className="customers-page">

          <div className="customers-heading">
            <div>
              <h1>Patient Prescriptions</h1>
              <p>
                View patients and medicines prescribed by doctors.
              </p>
            </div>
          </div>

          {message && (
            <div className="patient-success-message">
              {message}
            </div>
          )}

          {/* STATISTICS */}
          <div className="customer-stats">
            <div className="customer-stat-card">
              <div className="customer-stat-icon purple">
                <Users />
              </div>
              <div>
                <p>Total Patients</p>
                <h2>{uniquePatients.length}</h2>
              </div>
            </div>

            <div className="customer-stat-card">
              <div className="customer-stat-icon blue">
                <ClipboardList />
              </div>
              <div>
                <p>Total Prescriptions</p>
                <h2>{prescriptionList.length}</h2>
              </div>
            </div>

            <div className="customer-stat-card">
              <div className="customer-stat-icon green">
                <Pill />
              </div>
              <div>
                <p>Total Medicines</p>
                <h2>{totalMedicines}</h2>
              </div>
            </div>
          </div>

          {/* PATIENT FILTER */}
          <div className="patient-filter-card">
            <div className="patient-filter-heading">
              <div>
                <h3>Select Patient</h3>
                <p>
                  Search and select a patient to view prescriptions.
                </p>
              </div>
            </div>

            <div className="patient-selector-wrapper">
              <div className="patient-selector-input">
                <Users size={19} />

                <input
                  type="text"
                  placeholder="Search patient name or Patient ID..."
                  value={patientSearch}
                  onFocus={() => setShowPatientOptions(true)}
                  onChange={(event) => {
                    setPatientSearch(event.target.value);
                    setSelectedPatientId("all");
                    setShowPatientOptions(true);
                  }}
                />

                <ChevronDown
                  size={18}
                  onClick={() =>
                    setShowPatientOptions((previous) => !previous)
                  }
                />
              </div>

              {showPatientOptions && (
                <div className="patient-selector-options">
                  <button
                    type="button"
                    onClick={clearPatientFilter}
                  >
                    All Patients
                  </button>

                  {filteredPatientOptions.map((patient, index) => (
                    <button
                      type="button"
                      key={`${patient.patientId}-${index}`}
                      onClick={() => handlePatientSelect(patient)}
                    >
                      <span>
                        <strong>{patient.patientName}</strong>
                        <small>{patient.patientId}</small>
                      </span>
                    </button>
                  ))}

                  {filteredPatientOptions.length === 0 && (
                    <p className="patient-no-options">
                      No matching patients found.
                    </p>
                  )}
                </div>
              )}
            </div>

            {selectedPatient && (
              <div className="selected-patient-info">
                <div>
                  <span>Selected Patient</span>
                  <strong>{selectedPatient.patientName}</strong>
                </div>

                <div>
                  <span>Patient ID</span>
                  <strong>{selectedPatient.patientId}</strong>
                </div>

                <button
                  type="button"
                  onClick={clearPatientFilter}
                  title="Clear patient selection"
                >
                  <X size={17} />
                </button>
              </div>
            )}
          </div>

          {/* PRESCRIPTION TABLE */}
          <div className="customers-table-card">
            <div className="customers-list-heading">
              <div>
                <h3>Patient List</h3>
                <p>
                  Medicines received from the Doctor Dashboard.
                </p>
              </div>

              <div className="customers-search">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search patient, doctor or medicine..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>


            <div className="table-wrapper">
              <table className="patient-prescription-table">
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Patient Name</th>
                    <th>Medicines</th>
                    <th>Prescription Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPrescriptions.map((prescription) => (
                    <tr key={prescription.id}>
                      <td>
                        <strong className="patient-id-text">
                          {prescription.patientId}
                        </strong>
                      </td>

                      <td>
                        <div className="customer-name-cell">
                          <div className="customer-avatar">
                            {prescription.patientName
                              ?.charAt(0)
                              .toUpperCase()}
                          </div>
                          <strong>{prescription.patientName}</strong>
                        </div>
                      </td>

                      <td>
                        <div className="medicine-list-cell">
                          {prescription.medicines?.length > 0
                            ? prescription.medicines
                              .slice(0, 2)
                              .map((medicine, index) => (
                                <span key={index}>
                                  {medicine.name ||
                                    medicine.medicineName ||
                                    "Medicine"}
                                </span>
                              ))
                            : <span>No medicines</span>}

                          {prescription.medicines?.length > 2 && (
                            <small>
                              +{prescription.medicines.length - 2} more
                            </small>
                          )}
                        </div>
                      </td>

                      <td>
                        {formatDate(prescription.prescriptionDate)}
                      </td>

                      <td>
                        <span
                          className={`prescription-status ${String(prescription.status)
                            .toLowerCase()
                            .includes("updated")
                            ? "updated"
                            : "updated"
                            }`}
                        >
                          {prescription.status}
                        </span>
                      </td>

                      <td>
                        <div className="patient-action-buttons">
                          <button
                            type="button"
                            className="patient-action-btn patient-view-action"
                            title="View prescription"
                            onClick={() =>
                              setSelectedPrescription(prescription)
                            }
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            className="patient-action-btn patient-edit-action"
                            title="Edit patient details"
                            onClick={() =>
                              openEditPatient(prescription)
                            }
                          >
                            <Edit size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredPrescriptions.length === 0 && (
                    <tr>
                      <td colSpan="5" className="customers-empty">
                        No doctor prescriptions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* EDIT PATIENT MODAL */}
          {editingPatient && (
            <div
              className="customer-modal-overlay"
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  setEditingPatient(null);
                }
              }}
            >
              <div className="customer-modal patient-edit-modal">
                <div className="customer-modal-header">
                  <div>
                    <h2>Edit Patient Details</h2>
                    <p>Update patient contact information.</p>
                  </div>

                  <button
                    type="button"
                    className="customer-close-btn"
                    onClick={() => setEditingPatient(null)}
                  >
                    <X />
                  </button>
                </div>

                <form onSubmit={savePatientDetails}>
                  <div className="patient-edit-form">
                    <div className="patient-edit-field">
                      <label>Patient ID</label>
                      <input
                        value={patientForm.patientId}
                        readOnly
                      />
                    </div>

                    <div className="patient-edit-field">
                      <label>Patient Name</label>
                      <input
                        value={patientForm.name}
                        readOnly
                      />
                    </div>

                    <div className="patient-edit-field">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        value={patientForm.phone}
                        onChange={(event) =>
                          setPatientForm({
                            ...patientForm,
                            phone: event.target.value
                          })
                        }
                        placeholder="Enter phone number"
                        required
                      />
                    </div>

                    <div className="patient-edit-field">
                      <label>Email Address</label>
                      <input
                        type="email"
                        value={patientForm.email}
                        onChange={(event) =>
                          setPatientForm({
                            ...patientForm,
                            email: event.target.value
                          })
                        }
                        placeholder="Enter email address"
                        required
                      />
                    </div>

                    <div className="patient-edit-field full">
                      <label>Address</label>
                      <textarea
                        value={patientForm.address}
                        onChange={(event) =>
                          setPatientForm({
                            ...patientForm,
                            address: event.target.value
                          })
                        }
                        placeholder="Enter patient address"
                        rows={3}
                        required
                      />
                    </div>
                  </div>

                  <div className="patient-edit-actions">
                    <button
                      type="button"
                      className="patient-cancel-btn"
                      onClick={() => setEditingPatient(null)}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="patient-save-btn"
                    >
                      <Save size={17} />
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* VIEW PRESCRIPTION MODAL */}
          {selectedPrescription && (
            <div
              className="customer-modal-overlay"
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  setSelectedPrescription(null);
                }
              }}
            >
              <div className="customer-modal prescription-modal">
                <div className="customer-modal-header">
                  <div>
                    <h2>Prescription Details</h2>
                    <p>Doctor prescribed medicines.</p>
                  </div>

                  <button
                    type="button"
                    className="customer-close-btn"
                    onClick={() => setSelectedPrescription(null)}
                  >
                    <X />
                  </button>
                </div>

                <div className="prescription-patient-header">
                  <div className="customer-profile-avatar">
                    {selectedPrescription.patientName
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h3>{selectedPrescription.patientName}</h3>
                    <p>{selectedPrescription.patientId}</p>
                  </div>
                </div>

                <div className="prescription-info-grid">
                  <div>
                    <span>Doctor</span>
                    <strong>{selectedPrescription.doctorName}</strong>
                  </div>

                  <div>
                    <span>Prescription Date</span>
                    <strong>{formatDate(selectedPrescription.prescriptionDate)}</strong>
                  </div>

                  <div>
                    <span>Diagnosis</span>
                    <strong>{selectedPrescription.diagnosis || "Not provided"}</strong>
                  </div>

                  <div>
                    <span>Patient Phone</span>
                    <strong>{selectedPrescription.phone || "—"}</strong>
                  </div>

                  <div>
                    <span>Patient Email</span>
                    <strong>{selectedPrescription.email || "—"}</strong>
                  </div>

                  <div>
                    <span>Address</span>
                    <strong>{selectedPrescription.address || "—"}</strong>
                  </div>

                  <div>
                    <span>Prescription Status</span>
                    <strong>{selectedPrescription.status}</strong>
                  </div>
                </div>

                <div className="prescription-medicines-section">
                  <h3>
                    <Pill size={19} />
                    Prescribed Medicines
                  </h3>

                  {selectedPrescription.medicines.length > 0 ? (
                    <div className="prescription-medicine-list">
                      {selectedPrescription.medicines.map((medicine, index) => (
                        <div
                          className="prescription-medicine-card"
                          key={index}
                        >
                          <div className="medicine-card-title">
                            <span>{index + 1}</span>
                            <strong>
                              {medicine.name ||
                                medicine.medicineName ||
                                "Medicine"}
                            </strong>
                          </div>

                          <div className="medicine-card-details">
                            <div>
                              <span>Dosage</span>
                              <strong>{medicine.dosage || "—"}</strong>
                            </div>

                            <div>
                              <span>Frequency</span>
                              <strong>{medicine.frequency || "—"}</strong>
                            </div>

                            <div>
                              <span>Duration</span>
                              <strong>{medicine.duration || "—"}</strong>
                            </div>

                            <div>
                              <span>Quantity</span>
                              <strong>{medicine.quantity ?? "—"}</strong>
                            </div>
                          </div>

                          {medicine.instructions && (
                            <div className="prescription-medicine-instructions">
                              <span>Instructions</span>
                              <strong>{medicine.instructions}</strong>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No medicine details available.</p>
                  )}
                </div>

                {selectedPrescription.notes && (
                  <div className="prescription-notes">
                    <strong>Doctor Notes</strong>
                    <p>{selectedPrescription.notes}</p>
                  </div>
                )}

                <div className="prescription-modal-actions">
                  <button
                    type="button"
                    className="patient-cancel-btn"
                    onClick={() => setSelectedPrescription(null)}
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    className="send-to-sales-btn"
                    onClick={() =>
                      sendPrescriptionToSales(selectedPrescription)
                    }
                  >
                    <ArrowRight size={17} />
                    Send to Sales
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

export default Patients;
