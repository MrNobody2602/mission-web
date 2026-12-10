import { useState, useEffect } from "react";
import Modal from "../Modal";
import api from "../../api/axios";
import { useToast } from "../ToastNotification";
import { DESIGNATIONS } from "../../constants/designations";
import { X, Phone, Mail, CheckCircle2, XCircle } from "lucide-react";
import { hasChanges } from "../../utils/hasChanges";

function DelegateDetailModal({
  delegate,
  initialMode,
  isOpen,
  onClose,
  onUpdated,
}) {
  const [mode, setMode] = useState("view");
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [original, setOriginal] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (delegate) {
      setForm({ ...delegate });
      setOriginal(delegate);
      setMode(initialMode || "view");
    }
  }, [delegate, initialMode]);

  if (!delegate || !form) return null;

  const updateForm = (field, value) => setForm({ ...form, [field]: value });

  const changed = hasChanges(form, original, [
    "designation",
    "firstname",
    "lastname",
    "age",
    "email",
    "contact_number",
    "accommodation_provided",
    "transportation_provided",
    "medical_provided",
    "notes",
  ]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await api.put(`/delegates/${delegate.id}`, {
        church_id: form.church_id,
        is_head: form.is_head,
        designation: form.designation,
        firstname: form.firstname,
        lastname: form.lastname,
        age: form.age,
        email: form.email,
        contact_number: form.contact_number,
        accommodation_provided: form.accommodation_provided,
        transportation_provided: form.transportation_provided,
        medical_provided: form.medical_provided,
        notes: form.notes,
      });
      const updatedData = { ...delegate, ...response.data };
      setForm(updatedData);
      setOriginal(updatedData);
      onUpdated(updatedData);
      showToast("Delegate updated successfully!");
      setMode("view");
    } catch (err) {
      showToast("Failed to update delegate.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="bg-slate-50 shadow-2xl rounded-xl p-0 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-bold text-blue-700">
            {mode === "view" ? "Delegate Details" : "Edit Delegate"}
          </h2>

          <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
            {form.ref_code}
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-gray-200"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-2 max-h-[75vh] overflow-y-auto space-y-4">
        {mode === "view" ? (
          <>
            {/* Primary Profile Card */}
            <div className="bg-white p-4 rounded-lg border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {form.firstname} {form.lastname}
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    {DESIGNATIONS[form.designation] || form.designation} •{" "}
                    {form.age} yrs old
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
                  {form.church?.name || "No Church"}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-slate-400" />
                  <span className="truncate">{form.email || "No email"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-slate-400" />
                  <span>{form.contact_number || "No phone"}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                ["Accommodation", form.accommodation_provided],
                ["Transportation", form.transportation_provided],
                ["Check Up", form.medical_provided],
              ].map(([title, active]) => (
                <div
                  key={title}
                  className={`p-3 rounded-lg border text-center flex flex-col items-center justify-center gap-1.5 transition-colors ${
                    active
                      ? "bg-emerald-50/60 border-emerald-200 text-emerald-800"
                      : "bg-slate-100/70 border-slate-200 text-slate-500"
                  }`}
                >
                  {active ? (
                    <CheckCircle2 size={16} className="text-emerald-600" />
                  ) : (
                    <XCircle size={16} className="text-slate-400" />
                  )}
                  <span className="text-xs font-semibold">{title}</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider">
                    {active ? "Yes" : "No"}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200/80 shadow-sm space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Special Request / Notes
              </span>
              <p className="text-sm text-slate-700 leading-relaxed break-words">
                {form.notes || "None specified."}
              </p>
            </div>
          </>
        ) : (
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  First Name
                </label>
                <input
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={form.firstname || ""}
                  onChange={(e) => updateForm("firstname", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Last Name
                </label>
                <input
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={form.lastname || ""}
                  onChange={(e) => updateForm("lastname", e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Designation
              </label>
              <select
                className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                value={form.designation || ""}
                onChange={(e) => updateForm("designation", e.target.value)}
              >
                {Object.entries(DESIGNATIONS).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email Address
                </label>
                <input
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={form.email || ""}
                  onChange={(e) => updateForm("email", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={form.age || ""}
                  onChange={(e) => updateForm("age", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                ["accommodation_provided", "Accommodation"],
                ["transportation_provided", "Transportation"],
                ["medical_provided", "Check Up"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {label}
                  </label>
                  <select
                    className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    value={form[key] ? "yes" : "no"}
                    onChange={(e) => updateForm(key, e.target.value === "yes")}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              ))}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Special Request / Notes
                </label>
                <span className="text-xs text-slate-400">
                  {(form.notes || "").length}/200
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={200}
                className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                value={form.notes || ""}
                onChange={(e) => updateForm("notes", e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex justify-end gap-2.5">
        {mode === "view" ? (
          <button
            onClick={() => setMode("edit")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-5 py-2 rounded-lg transition-colors shadow-sm"
          >
            Edit Details
          </button>
        ) : (
          <>
            <button
              onClick={() => {
                setForm({ ...original });
                setMode("view");
              }}
              className="border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 font-medium text-sm px-4 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !changed}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm px-5 py-2 rounded-lg transition-colors shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}

export default DelegateDetailModal;
