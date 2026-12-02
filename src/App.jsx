
import { useState, useEffect } from "react";

import Dashboard from "./pages/Dashboard";
import Medicines, { initialMedicines } from "./pages/Medicines";
import Inventory from "./pages/Inventory";
import Sales from "./pages/Sales";
import Patients from "./pages/Customers";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

import "./styles/App.css";
import "./styles/Sidebar.css";
import "./styles/Dashboard.css";
import "./styles/Medicines.css";
import "./styles/Inventory.css";
import "./styles/Sales.css";
import "./styles/Customers.css";
import "./styles/Reports.css";
import "./styles/Settings.css";

function loadSavedData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [medicines, setMedicines] = useState(() =>
    loadSavedData("pharmacyMedicines", initialMedicines)
  );

  const [sales, setSales] = useState(() =>
    loadSavedData("pharmacySales", [])
  );

  useEffect(() => {
    localStorage.setItem(
      "pharmacyMedicines",
      JSON.stringify(medicines)
    );

    window.dispatchEvent(
      new Event("pharmacy-medicines-updated")
    );
  }, [medicines]);


  useEffect(() => {
    localStorage.setItem("pharmacySales", JSON.stringify(sales));
  }, [sales]);

  return (
    <>
      {activePage === "Dashboard" && (
        <Dashboard
          onNavigate={setActivePage}
          medicines={medicines}
          sales={sales}
        />
      )}

      {activePage === "Medicines" && (
        <Medicines
          onNavigate={setActivePage}
          medicines={medicines}
          setMedicines={setMedicines}
        />

      )}

      {activePage === "Inventory" && (
        <Inventory
          onNavigate={setActivePage}
          medicines={medicines}
          setMedicines={setMedicines}
        />
      )}

      {activePage === "Sales" && (
        <Sales
          onNavigate={setActivePage}
          medicines={medicines}
          setMedicines={setMedicines}
          sales={sales}
          setSales={setSales}
        />
      )}
      {activePage === "Patients" && (
        <Patients onNavigate={setActivePage} />
      )}
      {activePage === "Reports" && (
        <Reports
          onNavigate={setActivePage}
          medicines={medicines}
        />
      )}

      {activePage === "Settings" && (
        <Settings onNavigate={setActivePage} />
      )}
    </>
  );
}

export default App;
