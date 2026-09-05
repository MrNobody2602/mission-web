import { useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  LogOut,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function AdminLayout() {
  const { logout } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [delegatesOpen, setDelegatesOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const subLinks = [
    { filter: "all", label: "All Delegates" },
    { filter: "checkup", label: "Needs Checkup" },
    { filter: "accommodation", label: "Needs Accommodation" },
    { filter: "transportation", label: "Needs Transportation" },
    { filter: "mensraffle", label: "Mens Raffle" },
    { filter: "ladiesraffle", label: "Ladies Raffle" },
  ];

  const currentFilter = searchParams.get("filter") || "all";
  const onDelegatesPage = location.pathname === "/admin/delegates";

  const sidebarContent = (
    <>
      <nav className="flex-1 px-6 space-y-4 overflow-y-auto">
        <div>
          <p className="px-3 mt-2 text-xs font-semibold text-gray-400 uppercase tracking-wde mb-2">
            Home
          </p>
          <NavLink
            to="/admin/dashboard"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors 
            duration-200 ${
              isActive
                ? "bg-blue-700 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`
            }
          >
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
        </div>

        <div>
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Management
          </p>
          <button
            onClick={() => setDelegatesOpen(!delegatesOpen)}
            className={`flex items-center justify-between w-full px-3 py-2.5 rounded-md text-sm font-medium 
              transition-colors duration-200 ${
                onDelegatesPage
                  ? "bg-blue-700 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
          >
            <span className="flex items-center gap-3">
              <Users size={18} />
              Delegates
            </span>
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${delegatesOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div
            className={`overflow-hidden transition-all duration-200
            ${delegatesOpen ? "max-h-96 mt-1" : "max-h-0"}`}
          >
            <div className="pl-4 border-l border-gray-200 ml-6 space-y-1">
              {subLinks.map((link) => (
                <NavLink
                  key={link.filter}
                  to={`/admin/delegates?filter=${link.filter}`}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2 rounded-md text-sm transition-colors duration-200 ${
                    onDelegatesPage && currentFilter === link.filter
                      ? "text-blue-700 font-semibold"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-red-600 text-sm font-medium hover:text-red-700"
        >
          <LogOut size={16} />
          Logout
        </button>
      </nav>
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="hidden md:flex w-64 flex-shrink-0 bg-white border-r border-gray-200 flex-col print:hidden">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 bg-white flex flex-col animate-fade-in">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-gray-400"
            >
              <X size={20} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 md:px-8 py-4 flex items-center justify-between print:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden text-gray-500"
          >
            <Menu size={22} />
          </button>
          <div className="flex flex-items gap-2">
            <img src="../../winbc.png" alt="Church Logo" className="w-7 h-7" />
            <span className="font-semibold text-slate-800 tracking-tight text-lg">
              World In Need Baptist Church{" "}
              <span className="font-normal text-slate-500">Admin</span>
            </span>
          </div>
          
        </header>

        <main className="flex-1 overflow-y-auto">
          <div
            // + location.search Kung ganahan ka e animate everytime mo load ang delegates page
            key={location.pathname}
            className="animate-fade-in"
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
