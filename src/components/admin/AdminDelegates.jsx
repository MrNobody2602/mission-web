import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Pencil,
  Trash2,
  Printer,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../ToastNotification";
import { DESIGNATIONS } from "../../constants/designations";
import Modal from "../Modal";
import PrintableIdCards from "./PrintableIdCards";
import PrintableTable from "./PrintableTable";

const PER_PAGE = 10;

function StatusBadge({ value }) {
  return (
    <span
      className={`inline-block text-xs font-medium px-2 py-0.5 rounded 
    ${value ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
    >
      {value ? "Yes" : "No"}
    </span>
  );
}

function AdminDelegates() {
  const [delegates, setDelegates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInputs, setSearchInput] = useState(["", "", "", "", "", ""]);
  const clearSearchInputs = () => {
    setSearchInput(["", "", "", "", "", ""]);
  };
  const [currentPage, setCurrentPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast;

  const filter = searchParams.get("filter") || "all";
  const designationFilter = searchParams.get("designation") || "";

  useEffect(() => {
    const fetchDelegates = () => {
      api.get("/delegates").then((response) => {
        setDelegates(response.data);
      });
    };

    fetchDelegates();
    setLoading(false);

    const intervalId = setInterval(fetchDelegates, 5000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, designationFilter, searchInputs]);

  const updateSearchInput = (index, value) => {
    const updated = searchInputs.map((s, i) => (i === index ? value : s));
    setSearchInput(updated);
  };

  const activeSearchTerms = searchInputs
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0);

  const filteredDelegates = delegates.filter((delegate) => {
    if (filter === "checkup" && !delegate.medical_provided) return false;
    if (filter === "accommodation" && !delegate.accommodation_provided)
      return false;
    if (filter === "transportation" && !delegate.transportation_provided)
      return false;
    if (
      filter === "mensraffle" &&
      !["Pastor", "Missionary"].includes(delegate.designation)
    )
      return false;
    if (
      filter === "ladiesraffle" &&
      !["Pwife", "Mwife"].includes(delegate.designation)
    )
      return false;
    if (designationFilter && delegate.designation !== designationFilter)
      return false;

    if (activeSearchTerms.length > 0) {
      const refCode = delegate.ref_code.toLowerCase();
      const otherFields =
        `${delegate.firstname} ${delegate.lastname}`.toLowerCase();
      const matchesAny = activeSearchTerms.some(
        (term) => refCode === term || otherFields.includes(term),
      );
      if (!matchesAny) return false;
    }

    return true;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDelegates.length / PER_PAGE),
  );

  const pageDelegates = filteredDelegates.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  const setDesignation = (code) => {
    const next = new URLSearchParams(searchParams);
    if (code) next.set("designation", code);
    else next.delete("designation");
    setSearchParams(next);
  };

  const handleDelete = async () => {
    setDelegates(true);

    try {
      await api.delete(`/delegates/${deleteTarget.id}`);
      setDelegates(delegates.filter((d) => d.id !== deleteTarget.id));
      showToast(`Deleted ${deleteTarget.firstname} ${deleteTarget.lastname}.`);
      setDeleteTarget(null);
    } catch (err) {
      showToast("Failed to delete delegate.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const pageTitle = {
    all: "All Delegates",
    checkup: "Needs Checkup",
    accommodation: "Needs Accommodation",
    transportation: "Needs Transportation",
    mensraffle: "Men's Raffle",
    ladiesraffle: "Ladies Raffle",
  }[filter];

  return (
    <>
      <div className="p-4 md:p-8 print:hidden">
        <h1 className="text-2xl font-bold text-blue-700 mb-6">{pageTitle}</h1>
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setDesignation("")}
            className={`px-4 py-2 rounded-md text-sm font-medium border transition-colors duration-150
          ${
            !designationFilter
              ? "bg-blue-600 text-white"
              : "border-gray-300 text-gray-600 hover:bg-gray-50"
          }`}
          >
            All
          </button>

          {Object.entries(DESIGNATIONS).map(([code, label]) => (
            <button
              key={code}
              onClick={() => setDesignation(code)}
              className={`px-4 py-2 rounded-md text-sm font-medium border transition-colors duration-150
            ${
              designationFilter === code
                ? "bg-blue-700 text-white"
                : "border-gray-300 text-gray-600 hover:bg-gray-50"
            }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
          {searchInputs.map((value, index) => (
            <div key={index} className="relative">
              <Search
                size={16}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder={`Search ...`}
                className="w-full border border-gray-300 rounded-md pl-8 pr-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
                value={value}
                onChange={(e) => updateSearchInput(index, e.target.value)}
              />
            </div>
          ))}
        </div>

        {activeSearchTerms.length > 0 && (
          <button
            onClick={clearSearchInputs}
            className="text-xs text-gray-500 hover:text-red-600 underline mb-4 "
          >
            Clear search
          </button>
        )}

        <div className="flex items-center justify-between bg-gray-100 rounded-md px-4 py-3 mb-4 text-sm">
          <span className="text-gray-600">
            Showing <strong>{filteredDelegates.length} </strong>filtered records
          </span>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-[#14213D] text-white px-4 py-2 
          rounded-md text-sm font-medium hover:bg-[#1e2f52] transition-colors"
          >
            <Printer size={15} />
            Print Filtered Delegates
          </button>
        </div>

        <div
          key={designationFilter + filter + currentPage}
          className="bg-white border border-gray-200 rounded-md overflow-x-auto animate-fade-in"
        >
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : pageDelegates.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No delegates found.
            </div>
          ) : (
            <table className="w-full text-sm min-w-[800px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">Delegate ID</th>
                  <th className="px-4 py-3 font-medium">Full Name</th>
                  <th className="pl-5 px-10 py-3 font-medium">Designation</th>
                  <th className="px-4 py-3 font-medium">Age</th>
                  <th className="px-4 py-3 font-medium">Contact Number</th>
                  <th className="px-4 py-3 font-medium">Accommodation</th>
                  <th className="px-4 py-3 font-medium">Transportation</th>
                  <th className="px-4 py-3 font-medium">Notes</th>
                  <th className="px-4 py-3 font-medium">Medical</th>
                  <th className="px-4 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageDelegates.map((delegate) => (
                  <tr
                    key={delegate.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-100"
                  >
                    <td className="px-4 py-3 font-semibold text-[#14213D] align-top">
                      {delegate.ref_code}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="text-sm text-gray-500">
                        {delegate.church?.name}
                      </div>
                      <div className="font-semibold text-gray-800">
                        {delegate.firstname} {delegate.lastname}
                      </div>
                      <div className="text-sm text-gray-500">
                        {delegate.email}
                      </div>
                      {(delegate.is_head && (
                        <span className="ml-2 text-[10px] bg-blue-200 text-blue-700 px-1.5 py-0.5 rounded align-middle">
                          Contact Person
                        </span>
                      )) ||
                        ""}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className="bg-gray-100 text-gray-600 text-xs p-1.5 rounded">
                        {DESIGNATIONS[delegate.designation] ||
                          delegate.designation}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">{delegate.age}</td>
                    <td className="px-4 py-3 align-top">
                      {delegate.contact_number}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <StatusBadge value={delegate.accommodation_provided} />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <StatusBadge value={delegate.transportation_provided} />
                    </td>
                    <td className="px-4 py-3 align-top italic text-gray-400">
                      <div
                        className="max-w-xs truncate"
                      >
                        {delegate.notes || "No left notes."}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <StatusBadge value={delegate.medical_provided} />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex justify-end gap-2">
                        <button className="flex items-center gap-1 border border-green-300 text-green-600 text-xs font-medium px-3 py-1 5 rounded-md hover:bg-green-600 hover:text-white transition-colors">
                          <Pencil size={13} />
                          Edit
                        </button>
                        <button className="flex items-center gap-1 border border-red-300 text-red-600 text-xs font-medium px-3 py-1 5 rounded-md hover:bg-red-600 hover:text-white transition-colors">
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </td>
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
                onClick={() => setCurrentPage((p) => Math.max(1, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 border border-gray-300 rounded-md px-3 py-1.5 text-gray-600 disabled:opacity-40"
              >
                <ChevronRight size={14} />
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {filter === "all" ? (
        <PrintableIdCards delegates={filteredDelegates} />
      ) : (
        <PrintableTable delegates={filteredDelegates} columnSet={filter} />
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <h2 className="text-lg font-bold text-yellow mb-2">Delete delegate?</h2>
        <p className="text-sm text-gray-600 mb-6">
          This will This will permanently remove ({deleteTarget?.ref_code})
          {deleteTarget?.firstname} {deleteTarget?.lastname}. This can't be
          undone. undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDeleteTarget(null)}
            className="border border-gray-300 rounded px-5 py-2 text-gray-600"
          >
            cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="bg-red-600 text-white rounded px-5 py-2 font-semibold"
          >
            {deleting ? "deleting..." : "delete"}
          </button>
        </div>
      </Modal>
    </>
  );
}

export default AdminDelegates;
