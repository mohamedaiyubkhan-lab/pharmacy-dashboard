
import {
  LayoutDashboard,
  Pill,
  ShoppingCart,
  Package,
  Users,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";

import "../styles/Sidebar.css";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Patients", icon: Users },
  { name: "Sales", icon: ShoppingCart },
  { name: "Medicines", icon: Pill },

  { name: "Inventory", icon: Package },

  { name: "Reports", icon: FileText },
  { name: "Settings", icon: Settings },
];

function Sidebar({ activePage = "Dashboard", onNavigate }) {
  const handleNavigation = (page) => {
    if (onNavigate) {
      onNavigate(page);
    }
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (confirmLogout) {
      alert("Logout functionality will be connected later.");
    }
  };

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <Pill size={25} />
        </div>

        <div>
          <h2>Medicare</h2>
          <span>Pharmacy System</span>
        </div>
      </div>

      {/* Main Menu */}
      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.name;

          return (
            <button
              key={item.name}
              type="button"
              className={`nav-item ${isActive ? "active" : ""}`}
              onClick={() => handleNavigation(item.name)}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Menu */}
      <div className="sidebar-bottom">
        <button
          type="button"
          className="nav-item logout-item"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
