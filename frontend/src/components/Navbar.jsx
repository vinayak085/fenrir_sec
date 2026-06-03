import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/auth");
  }

  return (
    <nav className="bg-slate-900 border-b border-slate-700 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-white tracking-tight">
          <span className="text-indigo-400">AI</span> Research
        </Link>

        {user ? (
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="text-slate-300 hover:text-white transition-colors text-sm font-medium"
            >
              New Research
            </Link>
            <Link
              to="/sessions"
              className="text-slate-300 hover:text-white transition-colors text-sm font-medium"
            >
              Sessions
            </Link>
            <div className="h-5 w-px bg-slate-600" />
            <span className="text-slate-400 text-sm">
              {user.name || user.email}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-lg transition-colors"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}
