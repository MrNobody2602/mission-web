import { useState, useEffect } from "react";
import { flushSync } from "react-dom";
import { useSearchParams } from "react-router-dom";
import {
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Printer,
  IdCardLanyard,
} from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../ToastNotification";
import { COMMITTEES } from "../../constants/committees";
import Modal from "../Modal";
import VolunteerEditModal from "./VolunteerEditModal";
import VolunteerPrintableIdCards from "./VolunteerPrintableIdCards";
import PrintableVolunteerTable from "./PrintableVolunteerTable";
import { VOLUNTEER_ID_TEMPLATE } from "../../constants/idTemplate";
import SortableHeader from "./SortableHeader";

const PER_PAGE = 10;

function AdminVolunteers() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [printBatch, setPrintBatch] = useState([false]);
  const [printMode, setPrintMode] = useState("table"); // "ids" | "table"
  const [showPrintConfirm, setShowPrintConfirm] = useState(false);
  const [confirmingPrint, setConfirmingPrint] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const { showToast } = useToast();
  const committeeFilter = searchParams.get("committee") || "";

  useEffect(() => {
    setLoading(true);
    api
      .get("/volunteers")
      .then((response) => setVolunteers(response.data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [committeeFilter, searchText]);

  // useEffect(() => {
  //   if (!printIdMode) return;

  //   let cancelled = false;

  //   const triggerPrint = () => {
  //     if (cancelled) return;
  //     // wait two frames so the cards are painted with the background
  //     requestAnimationFrame(() =>
  //       requestAnimationFrame(() => {
  //         window.print();
  //         setPrintIdMode(false);
  //       }),
  //     );
  //   };

  //   const img = new Image();
  //   img.src = VOLUNTEER_ID_TEMPLATE.image;

  //   if (img.complete) {
  //     triggerPrint();
  //   } else {
  //     img.onload = triggerPrint;
  //     img.onerror = triggerPrint;
  //   }

  //   return () => {
  //     cancelled = true;
  //   };
  // }, [printIdMode]);

  const filtered = volunteers.filter((v) => {
    if (committeeFilter && v.committee !== committeeFilter) return false;
    if (searchText) {
      const haystack =
        `${v.ref_code} ${v.firstname} ${v.nickname}`.toLowerCase();
      if (!haystack.includes(searchText.toLowerCase())) return false;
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

  const sortedVolunteers = [...filtered].sort((a, b) => {
    if (!sortConfig.key) return 0;

    let valA = a[sortConfig.key];
    let valB = b[sortConfig.key];

    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();

    if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
    if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  useEffect;

  const totalPages = Math.max(1, Math.ceil(sortedVolunteers.length / PER_PAGE));
  const pageItems = sortedVolunteers.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/volunteers/${deleteTarget.id}`);
      setVolunteers((prev) => prev.filter((v) => v.id !== deleteTarget.id));
      showToast(`Removed ${deleteTarget.firstname} ${deleteTarget.lastname}.`);
      setDeleteTarget(null);
    } catch (err) {
      showToast("Failed to delete volunteer", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleVolunteerUpdated = (updated) => {
    setVolunteers((prev) =>
      prev.map((v) => (v.id === updated.id ? updated : v)),
    );
  };

  const title = committeeFilter
    ? COMMITTEES[committeeFilter]
    : "All Volunteers";

  const handleTogglePrinted = async (volunteer) => {
    try {
      const response = await api.patch(
        `/volunteers/${volunteer.id}/toggle-printed`,
      );
      setVolunteers((prev) =>
        prev.map((v) => (v.id === volunteer.id ? response.data : v)),
      );
    } catch {
      showToast("Failed to update print status.", "error");
    }
  };

  const byRefCode = (a, b) =>
    a.ref_code.localeCompare(b.ref_code, undefined, {
      numeric: true,
      sensitivity: "base",
    });

  // Print the first N unprinted volunteer IDs
  const handlePrintIdClick = () => {
    const batch = volunteers
      .filter((v) => !v.id_printed)
      .sort(byRefCode)
      .slice(0, VOLUNTEER_ID_TEMPLATE.cardsPerPage);

    if (batch.length === 0) {
      showToast("All volunteer IDs are already printed.");
      return;
    }

    const doPrint = () => {
      flushSync(() => {
        setPrintBatch(batch);
        setPrintMode("ids");
      });
      window.print();
    };

    const img = new Image();
    img.onload = doPrint;
    img.onerror = doPrint;
    img.src = VOLUNTEER_ID_TEMPLATE.image;
  };

  // Print the table (clears any pending ID batch so cards don't print)
  const handlePrintTableClick = () => {
    flushSync(() => {
      setPrintMode("table");
      setShowPrintConfirm(false);
      setPrintBatch([]);
    });
    window.print();
  };

  const handleConfirmBatchPrinted = async () => {
    if (confirmingPrint) return;
    setConfirmingPrint(true);

    try {
      await Promise.all(
        printBatch.map((v) => api.patch(`/volunteers/${v.id}/toggle-printed`)),
      );
      const response = await api.get("/volunteers");
      setVolunteers(response.data);
      showToast(`Marked ${printBatch.length} volunteer(s) as printed.`);
      setPrintBatch([]);
      setShowPrintConfirm(false);
    } catch {
      showToast("Failed to update print status.", "error");
    } finally {
      setConfirmingPrint(false);
    }
  };

  // Reveal the confirm banner once the print dialog closes
  useEffect(() => {
    const handleAfterPrint = () => {
      if (printMode === "ids" && printBatch.length > 0) {
        setShowPrintConfirm(true);
      }
    };
    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, [printBatch, printMode]);

  return (
    <>
      <div className="p-4 md:p-8 print:hidden">
        <h1 className="text-2xl font-bold text-blue-700 mb-6">{title}</h1>

        <input
          type="text"
          placeholder="Search by name, nickname, or ref code..."
          className="w-full max-w-sm border border-gray-300 rounded-md px-3 py-2 text-sm mb-4 focus:ring-gray-300"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        {showPrintConfirm && printBatch.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-4 flex items-center justify-between">
            <div className="text-sm text-amber-800">
              Did these {printBatch.length} ID cards print successfully?
              <div className="text-xs text-amber-600 mt-1">
                {printBatch.map((v) => v.ref_code).join(", ")}
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => setShowPrintConfirm(false)}
                className="border border-gray-300 rounded px-4 py-2 text-sm text-gray-600"
              >
                Not yet
              </button>
              <button
                onClick={handleConfirmBatchPrinted}
                disabled={confirmingPrint}
                className="bg-green-600 text-white rounded px-4 py-2 text-sm font-semibold"
              >
                {confirmingPrint ? "Marking..." : "Yes, mark as printed"}
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between bg-gray-100 rounded-md px-4 py-3 mb-4 text-sm">
          <span className="text-gray-600">
            Showing <strong>{filtered.length}</strong> volunteer
            {filtered.length !== 1 && "s"} <br />
            Printed IDs:{" "}
            <strong>{filtered.filter((v) => v.id_printed).length}</strong> out
            of <strong>{filtered.length}</strong>
          </span>
          <div className="flex gap-2">
            <button
              onClick={handlePrintTableClick}
              className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#1e2f52] transition-colors"
            >
              <Printer size={15} />
              Print Volunteers Table
            </button>
            <button
              onClick={handlePrintIdClick}
              className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2
              rounded-md text-sm font-medium hover:bg-[#1e2f52] transition-colors"
            >
              <IdCardLanyard size={15} />
              Print Volunteers Id
            </button>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-md overflow-x-auto animate-fade-in">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : pageItems.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No volunteers found.
            </div>
          ) : (
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left text-gray-500">
                  {!committeeFilter && (
                    <th className="px-4 py-3 font-medium print:hidden">
                      Printed
                    </th>
                  )}
                  <SortableHeader
                    label="Volunteers ID"
                    sortKey="ref_code"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Full Name"
                    sortKey="firstname"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Nickname"
                    sortKey="nickname"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Committee"
                    sortKey="committee"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                    className="pl-8 px-20"
                  />
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((v) => (
                  <tr
                    key={v.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    {!committeeFilter && (
                      <td
                        className="print:hidden text-center align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleTogglePrinted(v)}
                          className={`text-xs font-bold transition-colors
                            ${
                              v.id_printed
                                ? "text-green-700 bg-green-100 hover:bg-green-200"
                                : "text-gray-400 bg-gray-100 hover:text-gray-600 hover:bg-gray-200"
                            }
                            `}
                          title={
                            v.id_printed
                              ? "Mark as Not Printed"
                              : "Mark as Printed"
                          }
                        >
                          <IdCardLanyard size={25} />
                        </button>
                      </td>
                    )}
                    <td className="px-4 py-3">{v.ref_code}</td>
                    <td className="px-4 py-3">
                      {v.firstname} {v.lastname}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {v.nickname || "-"}
                    </td>
                    <td className="px-8 py-3">
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                        {COMMITTEES[v.committee]}
                      </span>
                    </td>
                    <td className="px-4 py-3">{v.contact_number}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => setEditTarget(v)}
                          className="flex items-center gap-1 border border-green-300 text-green-600 text-xs font-medium px-3 py-1.5 rounded-md hover:bg-green-600 hover:text-white transition-colors"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(v)}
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
                <ChevronRight size={14} />
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {printMode === "ids" ? (
        <VolunteerPrintableIdCards volunteers={printBatch} />
      ) : (
        <PrintableVolunteerTable volunteers={filtered} />
      )}

      <VolunteerEditModal
        volunteer={editTarget}
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        onUpdated={handleVolunteerUpdated}
      />

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <h2 className="text-lg font-bold mb-2">
          Are you sure you want to remove this volunteer?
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
            type="button"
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

export default AdminVolunteers;
