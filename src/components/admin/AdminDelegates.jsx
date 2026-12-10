import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { flushSync } from "react-dom";
import {
  Search,
  Pencil,
  Trash2,
  Printer,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  IdCardLanyard,
} from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../ToastNotification";
import { DESIGNATIONS } from "../../constants/designations";
import { ID_TEMPLATE } from "../../constants/idTemplate";
import Modal from "../Modal";
import PrintableIdCards from "./PrintableIdCards";
import PrintableTable from "./PrintableTable";
import DelegateDetailModal from "./DelegateDetailModal";
import SortableHeader from "./SortableHeader";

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
  const { showToast } = useToast();
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [printBatch, setPrintBatch] = useState([]);
  const [showPrintConfirm, setShowPrintConfirm] = useState(false);
  const [confirmingPrint, setConfirmingPrint] = useState(false);

  const filter = searchParams.get("filter") || "all";
  const designationFilter = searchParams.get("designation") || "";

  const [selectedDelegate, setSelectedDelegate] = useState(null);
  const [detailMode, setDetailMode] = useState("view");

  const handleDelegateUpdated = (updated) => {
    setDelegates((prev) =>
      prev.map((d) => (d.id === updated.id ? { ...d, ...updated } : d)),
    );
  };

  useEffect(() => {
    let cancelled = false;

    const fetchDelegates = () =>
      api
        .get("/delegates")
        .then((response) => {
          if (!cancelled) setDelegates(response.data);
        })
        .catch((err) => {
          console.error("Failed to fetch delegates:", err);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });

    fetchDelegates();
    const intervalId = setInterval(fetchDelegates, 5000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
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
    if (filter === "notes" && !delegate.notes) return false;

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

  // Sortable Header
  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  };

  const sortedDelegates = [...filteredDelegates].sort((a, b) => {
    if (!sortConfig.key) return 0;

    let valA = a[sortConfig.key];
    let valB = b[sortConfig.key];

    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();

    if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
    if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sortedDelegates.length / PER_PAGE));
  const pageDelegates = sortedDelegates.slice(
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
    setDeleting(true);

    try {
      await api.delete(`/delegates/${deleteTarget.id}`);
      setDelegates((prev) => prev.filter((d) => d.id !== deleteTarget.id));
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
    notes: "Delegates Special Requests",
  }[filter];

  const COLUMN_CONFIG = {
    all: [
      "id",
      "name",
      "designation",
      "age",
      "contact",
      "accommodation",
      "transportation",
      "notes",
      "medical",
    ],
    checkup: ["id", "name", "designation", "age", "medical"],
    accommodation: [
      "id",
      "name",
      "designation",
      "contact",
      "accommodation",
      // "transportation",
    ],
    transportation: [
      "id",
      "name",
      "designation",
      "contact",
      "accommodation",
      "transportation",
    ],
    mensraffle: ["id", "name", "designation"],
    ladiesraffle: ["id", "name", "designation"],
    notes: ["id", "name", "designation", "notes"],
  };

  const activeColumns = COLUMN_CONFIG[filter] || COLUMN_CONFIG.all;
  const showCol = (key) => activeColumns.includes(key);

  // Toggle ID printed to mark the record if the delegate's ID is already printed
  const handleTogglePrinted = async (delegate) => {
    try {
      const response = await api.patch(
        `/delegates/${delegate.id}/toggle-printed`,
      );
      setDelegates((prev) =>
        prev.map((d) => (d.id === delegate.id ? response.data : d)),
      );
    } catch {
      showToast("Failed to update print status.", "error");
    }
  };

  // Confirmation Banner and Handler to confirm is the Id's will be marked as printed
  const handleConfirmBatchPrinted = async () => {
    if (confirmingPrint) return;
    setConfirmingPrint(true);

    try {
      // Only toggle delegates not yet marked, so reprints don't get un-marked
      const toMark = printBatch.filter((d) => !d.id_printed);

      if (toMark.length > 0) {
        await Promise.all(
          toMark.map((d) => api.patch(`/delegates/${d.id}/toggle-printed`)),
        );
        const response = await api.get("/delegates");
        setDelegates(response.data);
        showToast(`Marked ${toMark.length} delegate(s) as printed.`);
      } else {
        showToast("Reprint complete. No status changes needed.");
      }

      setPrintBatch([]);
      setShowPrintConfirm(false);
    } catch {
      showToast("Failed to update print status.", "error");
    } finally {
      setConfirmingPrint(false);
    }
  };

  const byRefCode = (a, b) =>
    a.ref_code.localeCompare(b.ref_code, undefined, {
      numeric: true,
      sensitivity: "base",
    });

  // ID DELEGATES PRINT HANDLER
  const handlePrintClick = () => {
    if (filter !== "all") {
      window.print();
      return;
    }

    // When searching or filtering by designation, print exactly those delegates
    const isNarrowed = activeSearchTerms.length > 0 || designationFilter !== "";

    const batch = isNarrowed
      ? [...filteredDelegates].sort(byRefCode)
      : delegates
          .filter((d) => !d.id_printed)
          .sort(byRefCode)
          .slice(0, ID_TEMPLATE.cardsPerPage);

    if (batch.length === 0) {
      showToast(
        isNarrowed
          ? "No delegates match your search."
          : "All IDs are already printed.",
      );
      return;
    }

    const doPrint = () => {
      flushSync(() => setPrintBatch(batch));
      window.print();
    };

    const img = new Image();
    img.onload = doPrint;
    img.onerror = doPrint;
    img.src = ID_TEMPLATE.image;
  };

  // Listen for the print dialog closing, then reveal the confirm step
  useEffect(() => {
    const handleAfterPrint = () => {
      if (printBatch.length > 0) {
        setShowPrintConfirm(true);
      }
    };
    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, [printBatch]);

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

        {showPrintConfirm && printBatch.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-amber-800 min-w-0">
              Did these {printBatch.length} ID cards print successfully?
              <div className="text-xs text-amber-600 mt-1 break-words">
                {printBatch.map((d) => d.ref_code).join(", ")}
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-auto sm:flex-row sm:flex-shrink-0">
              <button
                onClick={() => setShowPrintConfirm(false)}
                className="w-full sm:w-auto border border-gray-300 rounded px-4 py-2 text-sm text-gray-600"
              >
                Not yet
              </button>
              <button
                onClick={handleConfirmBatchPrinted}
                disabled={confirmingPrint}
                className="w-full sm:w-auto bg-green-600 text-white rounded px-4 py-2 text-sm font-semibold disabled:opacity-60"
              >
                {confirmingPrint ? "Marking...." : "Yes, mark as printed"}
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between bg-gray-100 rounded-md px-4 py-3 mb-4 text-sm">
          <span className="text-gray-600">
            Showing <strong>{filteredDelegates.length} </strong>filtered records{" "}
            <br />
            Printed IDs:{" "}
            <strong>{delegates.filter((d) => d.id_printed).length}</strong> out
            of <strong>{delegates.length}</strong>
            <br />
          </span>
          <button
            onClick={handlePrintClick}
            className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 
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
                  {filter === "all" && (
                    <th className="px-4 py-3 font-medium print:hidden">
                      Printed
                    </th>
                  )}
                  {showCol("id") && (
                    <SortableHeader
                      label="Sys ID"
                      sortKey="id"
                      sortConfig={sortConfig}
                      onSort={handleSort}
                    />
                  )}
                  {showCol("id") && (
                    <SortableHeader
                      label="Del ID"
                      sortKey="ref_code"
                      sortConfig={sortConfig}
                      onSort={handleSort}
                    />
                  )}
                  {showCol("name") && (
                    <SortableHeader
                      label="Full Name"
                      sortKey="firstname"
                      sortConfig={sortConfig}
                      onSort={handleSort}
                    />
                  )}
                  {showCol("designation") && (
                    <SortableHeader
                      label="Designation"
                      sortKey="designation"
                      sortConfig={sortConfig}
                      onSort={handleSort}
                      className="pl-5 px-10"
                    />
                  )}
                  {showCol("age") && (
                    <SortableHeader
                      label="Age"
                      sortKey="age"
                      sortConfig={sortConfig}
                      onSort={handleSort}
                    />
                  )}
                  {showCol("contact") && (
                    <th className="px-4 py-3 font-medium">Contact Number</th>
                  )}
                  {showCol("accommodation") && (
                    <th className="px-4 py-3 font-medium">Accommodation</th>
                  )}
                  {showCol("transportation") && (
                    <th className="px-4 py-3 font-medium">Transportation</th>
                  )}
                  {showCol("notes") && (
                    <th className="px-4 py-3 font-medium">Notes</th>
                  )}
                  {showCol("medical") && (
                    <th className="px-4 py-3 font-medium">Medical</th>
                  )}
                  <th className="px-4 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageDelegates.map((delegate) => (
                  <tr
                    key={delegate.id}
                    onClick={() => {
                      setDetailMode("view");
                      setSelectedDelegate(delegate);
                    }}
                    className={`border-b border-gray-100 hover:bg-gray-50 transition-colors duration-100
                      ${delegate.id_printed ? "print:hidden" : ""}
                      `}
                  >
                    {filter === "all" && (
                      <td
                        className="print:hidden text-center align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePrinted(delegate)}
                            className={`text-xs font-bold transition-colors
                            ${
                              delegate.id_printed
                                ? "text-green-700 bg-green-100 hover:bg-green-200"
                                : "text-gray-400 bg-gray-100 hover:text-gray-600 hover:bg-gray-200"
                            }
                            `}
                            title={
                              delegate.id_printed
                                ? "Mark as Not Printed"
                                : "Mark as Printed"
                            }
                          >
                            <IdCardLanyard size={25} />
                          </button>
                        </div>
                      </td>
                    )}
                    <td className="px-4 py-3 font-semibold text-blue-700">
                      {delegate.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-blue-700">
                      {delegate.ref_code}
                    </td>
                    {showCol("name") && (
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
                    )}

                    {showCol("designation") && (
                      <td className="px-4 py-3 align-top">
                        <span className="bg-gray-100 text-gray-600 text-xs p-1.5 rounded">
                          {DESIGNATIONS[delegate.designation] ||
                            delegate.designation}
                        </span>
                      </td>
                    )}

                    {showCol("age") && (
                      <td className="px-4 py-3 align-top">{delegate.age}</td>
                    )}

                    {showCol("contact") && (
                      <td className="px-4 py-3 align-top">
                        {delegate.contact_number}
                      </td>
                    )}

                    {showCol("accommodation") && (
                      <td className="px-4 py-3 align-top">
                        <StatusBadge value={delegate.accommodation_provided} />
                      </td>
                    )}

                    {showCol("transportation") && (
                      <td className="px-4 py-3 align-top">
                        <StatusBadge value={delegate.transportation_provided} />
                      </td>
                    )}

                    {showCol("notes") && (
                      <td className="px-4 py-3 align-top italic text-gray-400">
                        <div className="max-w-xs break-words">
                          {delegate.notes || "No left notes."}
                        </div>
                      </td>
                    )}

                    {showCol("medical") && (
                      <td className="px-4 py-3 align-top">
                        <StatusBadge value={delegate.medical_provided} />
                      </td>
                    )}

                    <td className="px-4 py-3 align-top">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailMode("edit");
                            setSelectedDelegate(delegate);
                          }}
                          className="flex items-center gap-1 border border-green-300 text-green-600 text-xs font-medium px-3 py-1.5 rounded-md hover:bg-green-600 hover:text-white transition-colors"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(delegate);
                          }}
                          className="flex items-center gap-1 border border-red-300 text-red-600 text-xs font-medium px-3 py-1.5 rounded-md hover:bg-red-600 hover:text-white transition-colors"
                        >
                          <Trash2 size={13} />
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
      </div>

      {filter === "all" ? (
        <PrintableIdCards delegates={printBatch} />
      ) : (
        <PrintableTable delegates={filteredDelegates} columnSet={filter} />
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <h2 className="text-lg font-bold text-yellow-600 mb-2">
          Are you sure you want to delete this delegate?
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          This will permanently remove{" "}
          <strong>
            ({deleteTarget?.ref_code}) {deleteTarget?.firstname}{" "}
            {deleteTarget?.lastname}
          </strong>
          . <br /> This action can't be undone.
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

      <DelegateDetailModal
        delegate={selectedDelegate}
        initialMode={detailMode}
        isOpen={!!selectedDelegate}
        onClose={() => setSelectedDelegate(null)}
        onUpdated={handleDelegateUpdated}
      />
    </>
  );
}

export default AdminDelegates;
