
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
  Building2,
  User,
  Settings as SettingsIcon,
  Bell,
  Save,
  RotateCcw,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
} from "lucide-react";

import "../styles/Settings.css";

const STORAGE_KEY = "pharmacySettings";

const defaultSettings = {
  pharmacyName: "Medicare Pharmacy",
  phone: "",
  email: "",
  address: "",
  adminName: "Admin",
  adminEmail: "",
  currency: "INR",
  lowStockLimit: 10,
  stockNotifications: true,
  salesNotifications: true,
  emailNotifications: false,
};

function Settings({ onNavigate }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);

        if (parsed && typeof parsed === "object") {
          setSettings({
            ...defaultSettings,
            ...parsed,
          });
        }
      }
    } catch (error) {
      console.error("Unable to load settings:", error);
    }
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setSettings((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSaved(false);
  };

  const handleSave = (event) => {
    event.preventDefault();

    const lowStockLimit = Number(settings.lowStockLimit);

    if (!Number.isInteger(lowStockLimit) || lowStockLimit < 0) {
      alert("Please enter a valid low-stock alert limit.");
      return;
    }

    try {
      const updatedSettings = {
        ...settings,
        lowStockLimit,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedSettings)
      );

      setSettings(updatedSettings);
      setSaved(true);
      alert("Settings saved successfully!");
    } catch (error) {
      console.error("Unable to save settings:", error);
      alert("Unable to save settings. Please try again.");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings to default?"
    );

    if (!confirmed) return;

    setSettings(defaultSettings);
    localStorage.removeItem(STORAGE_KEY);
    setSaved(false);
    alert("Settings restored to default.");
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="Settings" onNavigate={onNavigate} />

      <main className="main-content">
        <Header />

        <section className="settings-page">
          <div className="settings-heading">
            <div>
              <h1>Settings</h1>
              <p>
                Manage your pharmacy information and system preferences.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            {/* PHARMACY INFORMATION */}

            <div className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-heading-icon purple">
                  <Building2 />
                </div>

                <div>
                  <h3>Pharmacy Information</h3>
                  <p>Update your pharmacy details.</p>
                </div>
              </div>

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label>Pharmacy Name *</label>
                  <input
                    type="text"
                    name="pharmacyName"
                    value={settings.pharmacyName}
                    onChange={handleChange}
                    placeholder="Enter pharmacy name"
                    required
                  />
                </div>

                <div className="settings-field">
                  <label>Phone Number</label>
                  <div className="settings-input-icon">
                    <Phone size={17} />
                    <input
                      type="tel"
                      name="phone"
                      value={settings.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                <div className="settings-field">
                  <label>Email Address</label>
                  <div className="settings-input-icon">
                    <Mail size={17} />
                    <input
                      type="email"
                      name="email"
                      value={settings.email}
                      onChange={handleChange}
                      placeholder="Enter pharmacy email"
                    />
                  </div>
                </div>

                <div className="settings-field full-width">
                  <label>Pharmacy Address</label>
                  <div className="settings-input-icon textarea-icon">
                    <MapPin size={17} />
                    <textarea
                      name="address"
                      value={settings.address}
                      onChange={handleChange}
                      placeholder="Enter pharmacy address"
                      rows="3"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ADMIN PROFILE */}

            <div className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-heading-icon blue">
                  <User />
                </div>

                <div>
                  <h3>Administrator Profile</h3>
                  <p>Manage administrator information.</p>
                </div>
              </div>

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label>Admin Name</label>
                  <input
                    type="text"
                    name="adminName"
                    value={settings.adminName}
                    onChange={handleChange}
                    placeholder="Enter admin name"
                  />
                </div>

                <div className="settings-field">
                  <label>Admin Email</label>
                  <input
                    type="email"
                    name="adminEmail"
                    value={settings.adminEmail}
                    onChange={handleChange}
                    placeholder="Enter admin email"
                  />
                </div>
              </div>
            </div>

            {/* SYSTEM PREFERENCES */}

            <div className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-heading-icon green">
                  <SettingsIcon />
                </div>

                <div>
                  <h3>System Preferences</h3>
                  <p>Configure your pharmacy system.</p>
                </div>
              </div>

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label>Currency</label>
                  <select
                    name="currency"
                    value={settings.currency}
                    onChange={handleChange}
                  >
                    <option value="INR">Indian Rupee (₹)</option>
                    <option value="USD">US Dollar ($)</option>
                    <option value="EUR">Euro (€)</option>
                    <option value="GBP">British Pound (£)</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label>Low Stock Alert Limit</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="lowStockLimit"
                    value={settings.lowStockLimit}
                    onChange={handleChange}
                  />
                  <small>
                    Alert when medicine stock reaches this quantity or below.
                  </small>
                </div>
              </div>
            </div>

            {/* NOTIFICATION SETTINGS */}

            <div className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-heading-icon orange">
                  <Bell />
                </div>

                <div>
                  <h3>Notification Settings</h3>
                  <p>Choose which alerts you want to enable.</p>
                </div>
              </div>

              <div className="settings-notification-list">
                <label className="settings-toggle-row">
                  <div>
                    <strong>Low Stock Notifications</strong>
                    <p>Get alerts when medicine stock is low.</p>
                  </div>

                  <input
                    type="checkbox"
                    name="stockNotifications"
                    checked={settings.stockNotifications}
                    onChange={handleChange}
                  />
                  <span className="settings-toggle"></span>
                </label>

                <label className="settings-toggle-row">
                  <div>
                    <strong>Sales Notifications</strong>
                    <p>Enable alerts for new sales.</p>
                  </div>

                  <input
                    type="checkbox"
                    name="salesNotifications"
                    checked={settings.salesNotifications}
                    onChange={handleChange}
                  />
                  <span className="settings-toggle"></span>
                </label>

                <label className="settings-toggle-row">
                  <div>
                    <strong>Email Notifications</strong>
                    <p>Enable email notification preference.</p>
                  </div>

                  <input
                    type="checkbox"
                    name="emailNotifications"
                    checked={settings.emailNotifications}
                    onChange={handleChange}
                  />
                  <span className="settings-toggle"></span>
                </label>
              </div>
            </div>

            {/* ACTION BUTTONS */}

            <div className="settings-footer">
              <div className="settings-save-message">
                {saved && (
                  <span>
                    <CheckCircle size={17} />
                    Settings saved
                  </span>
                )}
              </div>

              <div className="settings-buttons">
                <button
                  type="button"
                  className="settings-reset-btn"
                  onClick={handleReset}
                >
                  <RotateCcw size={17} />
                  Reset
                </button>

                <button
                  type="submit"
                  className="settings-save-btn"
                >
                  <Save size={17} />
                  Save Settings
                </button>
              </div>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default Settings;
