import { useState, useEffect } from "react";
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
  UserPlus,
  Utensils,
  Church,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { COMMITTEES } from "../../constants/committees";
import api from "../../api/axios";

function AdminLayout() {
  const { logout } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [delegatesOpen, setDelegatesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [volunteersOpen, setVolunteersOpen] = useState(false);
  const [volunteerCounts, setVolunteerCounts] = useState({
    total: 0,
    byCommittee: {},
  });
  const [delegateCounts, setDelegateCounts] = useState({});

  const subLinks = [
    { filter: "all", label: "All Delegates", countKey: "total" },
    { filter: "checkup", label: "Needs Checkup", countKey: "checkup" },
    {
      filter: "accommodation",
      label: "Needs Accommodation",
      countKey: "accommodation",
    },
    {
      filter: "transportation",
      label: "Needs Transportation",
      countKey: "transportation",
    },
    { filter: "mensraffle", label: "Mens Raffle", countKey: "mensraffle" },
    {
      filter: "ladiesraffle",
      label: "Ladies Raffle",
      countKey: "ladiesraffle",
    },
    { filter: "notes", label: "Delegates Special Requests", countKey: "notes" },
  ];

  const currentFilter = searchParams.get("filter") || "all";
  const onDelegatesPage = location.pathname === "/admin/delegates";

  const volunteerSublinks = [
    { type: "register" },
    { committee: "", label: "All Volunteers" },
    ...Object.entries(COMMITTEES).map(([key, label]) => ({
      committee: key,
      label,
    })),
  ];

  // VOLUNTEERS
  useEffect(() => {
    const fetchVolunteerCounts = () => {
      api
        .get("/volunteers/counts")
        .then((res) => setVolunteerCounts(res.data))
        .catch(() => {});
    };

    fetchVolunteerCounts();
    const intervalId = setInterval(fetchVolunteerCounts, 3000);

    return () => clearInterval(intervalId);
  }, []);

  // DELEGATES
  useEffect(() => {
    const fetchDelegateCounts = () => {
      api
        .get("/delegates/counts")
        .then((res) => setDelegateCounts(res.data))
        .catch(() => {});
    };

    fetchDelegateCounts();
    const intervalId = setInterval(fetchDelegateCounts, 3000);

    return () => clearInterval(intervalId);
  }, []);

  const sidebarContent = (
    <>
      <nav className="flex-1 px-6 space-y-4 overflow-y-auto">
        <div>
          <p className="px-3 mt-6 text-xs font-semibold text-gray-400 uppercase tracking-wde mb-2">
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

        {/* DELEGATES */}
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
            ${delegatesOpen ? "max-h-[28rem] mt-1 overflow-y-auto" : "max-h-0"}`}
          >
            <div className="pl-4 border-l border-gray-200 ml-6 space-y-1">
              {subLinks.map((link) => (
                <NavLink
                  key={link.filter}
                  to={`/admin/delegates?filter=${link.filter}`}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors duration-200 ${
                    onDelegatesPage && currentFilter === link.filter
                      ? "text-blue-700 font-semibold"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="text-xs text-blue-700 font-semibold">
                    ({delegateCounts[link.countKey] ?? 0})
                  </span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        {/* Delegates Meal Tracker */}
        <NavLink
          to="/admin/meals"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-200 ${
              isActive
                ? "bg-blue-700 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          <Utensils size={18} />
          Delegates Meal Tracker
        </NavLink>

        {/* VOLUNTEERS  */}
        <div className="mt-4">
          <button
            onClick={() => setVolunteersOpen(!volunteersOpen)}
            className={`flex items-center justify-between w-full px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-200
              ${
                location.pathname.startsWith("/admin/volunteers")
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }
              `}
          >
            <span className="flex items-center gap-3">
              <UserPlus size={18} />
              Volunteers
            </span>
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${volunteersOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div
            className={`overflow-hidden transition-all duration-200 ${
              volunteersOpen ? "max-h-[28rem] mt-1 overflow-y-auto" : "max-h-0"
            }`}
          >
            <div className="pl-4 border-l border-gray-200 ml-6 space-y-1">
              <NavLink
                to="/admin/volunteers/register"
                onClick={() => setMobileOpen(false)}
                className={({
                  isActive,
                }) => `block px-3 py-2 rounded-md text-sm transition-colors duration-200
                 ${
                   isActive
                     ? "text-blue-700 font-semibold"
                     : "text-gray-500 hover:text-gray-800"
                 }
                `}
              >
                Add New Volunteer
              </NavLink>
              {volunteerSublinks.slice(1).map((link) => {
                const count = link.committee
                  ? volunteerCounts.byCommittee?.[link.committee] || 0
                  : volunteerCounts.total;

                return (
                  <NavLink
                    key={link.committee}
                    to={
                      link.committee
                        ? `/admin/volunteers?committee=${link.committee}`
                        : "/admin/volunteers"
                    }
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors duration-200
                 ${
                   location.pathname === "/admin/volunteers" &&
                   (searchParams.get("committee") || "") === link.committee
                     ? "text-blue-700 font-semibold"
                     : "text-gray-500 hover:text-gray-800"
                 }`}
                  >
                    <span>{link.label}</span>
                    <span className="text-xs text-blue-700 font-semibold">
                      ({count})
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>

        {/* Edit Church Information */}
        <NavLink
          to="/admin/churches"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium
          transition-colors duration-200 ${
            isActive
              ? "bg-blue-700 text-white"
              : " text-gray-600 hover:bg-gray-100"
          }`
          }
        >
          <Church size={18} />
          Churches
        </NavLink>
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
              className="absolute top-2 right-4 text-gray-400"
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
          <div className="flex items-center gap-2 min-w-0">
            <img src="../../winbc.png" alt="Church Logo" className="w-7 h-7" />
            <span className="font-semibold text-slate-800 tracking-tight text-lg">
              World In Need Baptist Church{" "}
              <span className="font-normal text-slate-500">Admin</span>
            </span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-red-600 text-sm font-medium hover:text-red-700"
          >
            <LogOut size={16} />
          </button>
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
