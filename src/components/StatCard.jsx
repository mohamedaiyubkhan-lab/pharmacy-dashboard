
import {
  Pill,
  Package,
  AlertTriangle,
  CalendarX,
  TrendingUp,
  ShoppingCart,
  IndianRupee,
} from "lucide-react";

const icons = {
  pill: Pill,
  package: Package,
  alert: AlertTriangle,
  calendar: CalendarX,
  sales: IndianRupee,
  cart: ShoppingCart,
};

function StatCard({ title, value, change, icon, color = "blue" }) {
  const Icon = icons[icon] || Package;

  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={24} />
      </div>

      <div className="stat-info">
        <p>{title}</p>
        <h2>{value}</h2>

        {change && (
          <span className={color === "red" ? "negative" : "positive"}>
            {color === "green" || color === "blue" ? (
              <TrendingUp size={14} />
            ) : null}
            {change}
          </span>
        )}
      </div>
    </div>
  );
}

export default StatCard;
