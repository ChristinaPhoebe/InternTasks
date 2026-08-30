import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm font-medium transition ${
    isActive ? "text-white bg-indigo-700" : "text-slate-300 hover:text-white hover:bg-slate-800"
  }`;

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { totalQuantity } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-10 bg-slate-900 text-white shadow">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
        <Link to="/" className="mr-4 text-lg font-bold tracking-tight">
          Shop<span className="text-indigo-400">Hub</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={linkClass} end>
            Products
          </NavLink>
          {user && (
            <>
              <NavLink to="/cart" className={linkClass}>
                Cart
                {totalQuantity > 0 && (
                  <span className="ml-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-xs font-bold text-slate-900">
                    {totalQuantity}
                  </span>
                )}
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                My Orders
              </NavLink>
              {user.role === "admin" && (
                <>
                  <NavLink to="/admin/products" className={linkClass}>
                    Admin
                  </NavLink>
                </>
              )}
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-slate-300 sm:block">
                Hi, <span className="font-semibold text-white">{user.name}</span>
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <NavLink
                to="/login"
                className="rounded-lg px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800 transition"
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 transition"
              >
                Sign up
              </NavLink>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};