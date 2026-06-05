import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Package, LogOut, ClipboardList, TrendingDown, TrendingUp, LayoutDashboard } from 'lucide-react';
import api from '../api';

function Layout({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
    }`;

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-5 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-blue-400" />
            <div>
              <h1 className="text-lg font-bold">SMS</h1>
              <p className="text-xs text-gray-400">Stock Management</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavLink to="/" end className={linkClass}>
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </NavLink>
          <NavLink to="/stockin" className={linkClass}>
            <TrendingUp className="w-5 h-5" />
            Stock In
          </NavLink>
          <NavLink to="/stockout" className={linkClass}>
            <TrendingDown className="w-5 h-5" />
            Stock Out
          </NavLink>
          <NavLink to="/report" className={linkClass}>
            <ClipboardList className="w-5 h-5" />
            Report
          </NavLink>
        </nav>
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm">
              <p className="font-medium">{user?.userName}</p>
              <p className="text-xs text-gray-400">Logged in</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-red-600 hover:text-white rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
