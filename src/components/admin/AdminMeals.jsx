import { useState, useEffect } from "react";
import {
  Search,
  Printer,
  ChevronLeft,
  ChevronRight,
  Check,
  ClipboardList,
} from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../ToastNotification";
import { DESIGNATIONS } from "../../constants/designations";
import { MEALS } from "../../constants/meals";
import Modal from "../Modal";
import PrintPortal from "../../constants/PrintPortal";

const PER_PAGE = 15;

const byRefCode = (a, b) =>
  a.ref_code.localeCompare(b.ref_code, undefined, {
    numeric: true,
    sensitivity: "base",
  });

// For a list of delegates, count how many have eaten each meal
function summarize(list) {
  return MEALS.map((meal) => ({
    ...meal,
    done: list.filter((d) => d[meal.key]).length,
    total: list.length,
  }));
}

function MealCell({ checked, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={checked}
      className={`w-9 h-9 rounded-md border flex items-center justify-center transition-colors duration-150 ${
        checked
          ? "bg-green-600 border-green-600 text-white"
          : "border-gray-300 text-transparent hover:border-green-500"
      }`}
    >
      <Check size={18} />
    </button>
  );
}

function AdminMeals() {
  const [delegates, setDelegates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [summaryCode, setSummaryCode] = useState(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [allSummaryOpen, setAllSummaryOpen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchDelegates = () => {
      api
        .get("/delegates")
        .then((response) => setDelegates(response.data))
        .finally(() => setLoading(false));
    };

    fetchDelegates();
    const intervalId = setInterval(fetchDelegates, 5000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText]);

  const term = searchText.trim().toLowerCase();

  const filteredDelegates = delegates
    .filter((d) => {
      if (!term) return true;
      const name = `${d.firstname} ${d.lastname}`.toLowerCase();
      return d.ref_code.toLowerCase() === term || name.includes(term);
    })
    .sort(byRefCode);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDelegates.length / PER_PAGE),
  );
  const pageDelegates = filteredDelegates.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  const toggleMeal = async (delegate, mealKey) => {
    const newValue = !delegate[mealKey];

    // Update the screen immediately so the tap feels instant
    setDelegates((prev) =>
      prev.map((d) =>
        d.id === delegate.id ? { ...d, [mealKey]: newValue } : d,
      ),
    );

    try {
      await api.patch(`/delegates/${delegate.id}/meal`, {
        meal: mealKey,
        value: newValue,
      });
    } catch {
      // Server said no, so put it back
      setDelegates((prev) =>
        prev.map((d) =>
          d.id === delegate.id ? { ...d, [mealKey]: !newValue } : d,
        ),
      );
      showToast("Failed to update meal.", "error");
    }
  };

  const openSummary = (code) => {
    setSummaryCode(code);
    setSummaryOpen(true);
  };

  const summaryList = delegates.filter((d) => d.designation === summaryCode);

  return (
    <>
      <div className="p-4 md:p-8 print:hidden">
        <h1 className="text-2xl font-bold text-blue-700 mb-6">Meal Tracker</h1>

        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(DESIGNATIONS).map(([code, label]) => (
            <button
              key={code}
              onClick={() => openSummary(code)}
              className="px-4 py-2 rounded-md text-sm font-medium border border-gray-300 text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors duration-150"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <button
            onClick={() => setAllSummaryOpen(true)}
            className="flex items-center gap-2 border border-blue-700 text-blue-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-50 transition-colors"
          >
            <ClipboardList size={15} />
            Summary (all designations)
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-800 transition-colors"
          >
            <Printer size={15} />
            Print Meal Stub
          </button>
        </div>

        <div className="relative mb-4 max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by name or Del code..."
            className="w-full border border-gray-300 rounded-md pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        <div className="bg-white border border-gray-200 rounded-md overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : pageDelegates.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No delegates found.
            </div>
          ) : (
            <table className="w-full text-sm min-w-[900px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">Sys Id</th>
                  <th className="px-4 py-3 font-medium">Del Code</th>
                  <th className="px-4 py-3 font-medium">Full Name</th>
                  {MEALS.map((meal) => (
                    <th
                      key={meal.key}
                      className="px-4 py-3 font-medium text-center"
                    >
                      {meal.day}
                      <div className="text-xs font-normal">{meal.label}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageDelegates.map((delegate) => (
                  <tr
                    key={delegate.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-100"
                  >
                    <td className="px-4 py-3 text-gray-500">{delegate.id}</td>
                    <td className="px-4 py-3 font-semibold text-blue-700">
                      {delegate.ref_code}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-800">
                        {delegate.firstname} {delegate.lastname}
                      </div>
                      <div className="text-xs text-gray-500">
                        {DESIGNATIONS[delegate.designation] ||
                          delegate.designation}
                      </div>
                    </td>
                    {MEALS.map((meal) => (
                      <td key={meal.key} className="px-4 py-3">
                        <div className="flex justify-center">
                          <MealCell
                            checked={!!delegate[meal.key]}
                            onToggle={() => toggleMeal(delegate, meal.key)}
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 text-sm">
            <span className="text-gray-500">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 border border-gray-300 rounded-md px-3 py-1.5 text-gray-600 disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 border border-gray-300 rounded-md px-3 py-1.5 text-gray-600 disabled:opacity-40"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Summary for one designation */}
        <Modal isOpen={summaryOpen} onClose={() => setSummaryOpen(false)}>
          <h2 className="text-lg font-bold text-blue-700 mb-1">
            {DESIGNATIONS[summaryCode]} Meal Tracker
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            {summaryList.length} delegates
          </p>
          <div className="space-y-3">
            {summarize(summaryList).map((row) => {
              const pct = row.total ? (row.done / row.total) * 100 : 0;
              return (
                <div key={row.key}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">
                      {row.day} {row.label}
                    </span>
                    <span className="font-semibold text-gray-800">
                      {row.done}/{row.total}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-end mt-6">
            <button
              onClick={() => setSummaryOpen(false)}
              className="border border-gray-300 rounded px-5 py-2 text-gray-600"
            >
              close
            </button>
          </div>
        </Modal>

        {/* Summary for every designation */}
        <Modal
          isOpen={allSummaryOpen}
          onClose={() => setAllSummaryOpen(false)}
          className="max-w-4xl"
        >
          <h2 className="text-lg font-bold text-blue-700 mb-4">
            Meal Summary by Designation
          </h2>
          <div className="overflow-auto max-h-[70vh]">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left text-gray-500">
                  <th className="px-3 py-2 font-medium">Designation</th>
                  {MEALS.map((meal) => (
                    <th
                      key={meal.key}
                      className="px-3 py-2 font-medium text-center"
                    >
                      {meal.day.slice(0, 3)}
                      <div className="text-xs font-normal">{meal.label}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(DESIGNATIONS).map(([code, label]) => {
                  const list = delegates.filter((d) => d.designation === code);
                  return (
                    <tr key={code} className="border-b border-gray-100">
                      <td className="px-3 py-2 font-medium text-gray-800">
                        {label}{" "}
                        <span className="text-xs text-gray-400">
                          ({list.length})
                        </span>
                      </td>
                      {summarize(list).map((row) => (
                        <td key={row.key} className="px-3 py-2 text-center">
                          {row.done}/{row.total}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                <tr className="bg-gray-50 font-semibold">
                  <td className="px-3 py-2">All delegates</td>
                  {summarize(delegates).map((row) => (
                    <td key={row.key} className="px-3 py-2 text-center">
                      {row.done}/{row.total}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex justify-end mt-6">
            <button
              onClick={() => setAllSummaryOpen(false)}
              className="border border-gray-300 rounded px-5 py-2 text-gray-600"
            >
              close
            </button>
          </div>
        </Modal>
      </div>

      {/* Print sheet: hidden on screen, shown only when printing */}
      <PrintPortal className="hidden print:block">
        <h1 className="text-lg font-bold mb-1">Meal Stub Checklist</h1>
        <p className="text-xs mb-3">{filteredDelegates.length} delegates</p>
        <table className="w-full text-[11px] border-collapse">
          <thead>
            <tr>
              <th className="border border-black px-1 py-1">Sys Id</th>
              <th className="border border-black px-1 py-1">Del Code</th>
              <th className="border border-black px-1 py-1 text-left">
                Full Name
              </th>
              {MEALS.map((meal) => (
                <th key={meal.key} className="border border-black px-1 py-1">
                  {meal.day}
                  <br />
                  {meal.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredDelegates.map((d) => (
              <tr key={d.id} className="break-inside-avoid">
                <td className="px-1 py-1 text-center">{d.id}</td>
                <td className="px-1 py-1 text-center">{d.ref_code}</td>
                <td className="px-1 py-1">
                  {d.firstname} {d.lastname}
                  <div className="text-[9px]">
                    ({DESIGNATIONS[d.designation] || d.designation})
                  </div>
                </td>
                {MEALS.map((meal) => (
                  <td key={meal.key} className="px-1 py-1 text-center">
                    <span className="inline-block w-10 h-10 border border-black align-middle leading-none text-[12px]">
                      {d[meal.key] ? "✔️" : ""}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </PrintPortal>
    </>
  );
}

export default AdminMeals;
