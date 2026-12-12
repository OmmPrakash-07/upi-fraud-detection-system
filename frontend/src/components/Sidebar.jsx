import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  ReceiptText,
  ChartNoAxesCombined,
  ShieldCheck,
} from "lucide-react";

const menuItems = [
  { title: "Dashboard", path: "/", icon: LayoutDashboard },
  { title: "Fraud Analyzer", path: "/analyzer", icon: Search },
  { title: "Transactions", path: "/transactions", icon: ReceiptText },
  { title: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={25} />
        </div>
        <div>
          <h2>FraudGuard</h2>
          <span>UPI FRAUD DETECTION</span>
        </div>
      </div>

      <div className="sidebar-menu">
        <p className="menu-label">MAIN MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <p>Machine Learning Based</p>
        <span>Fraud Detection System</span>
      </div>
    </aside>
  );
}