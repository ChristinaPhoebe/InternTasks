import { NavLink } from "react-router-dom";

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `px-4 py-2 rounded-lg text-sm font-medium transition ${
    isActive
      ? "bg-slate-900 text-white"
      : "text-slate-600 hover:bg-slate-100"
  }`;

export const AdminNav = () => (
  <nav className="mb-6 flex gap-2 border-b border-slate-200 pb-3">
    <NavLink to="/admin/products" className={tabClass} end>
      Products
    </NavLink>
    <NavLink to="/admin/orders" className={tabClass}>
      Orders
    </NavLink>
    <NavLink to="/" className="ml-auto text-sm text-slate-500 hover:text-indigo-600">
      ← Back to store
    </NavLink>
  </nav>
);