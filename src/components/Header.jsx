
import { useState } from "react";
import { Search, Bell, ChevronDown } from "lucide-react";
import "./Header.css";

function Header() {
  const [search, setSearch] = useState("");

  return (
    <header className="app-header">
      <div className="header-search">
        <Search size={19} />
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="header-right">
        <button
          type="button"
          className="header-notification"
          aria-label="Notifications"
        >
          <Bell size={21} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-profile">
          <div className="profile-avatar">A</div>

          <div className="profile-info">
            <h4>Admin</h4>
            <p>Administrator</p>
          </div>

          <ChevronDown size={17} className="profile-arrow" />
        </div>
      </div>
    </header>
  );
}

export default Header;
