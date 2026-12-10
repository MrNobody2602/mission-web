import { useState, useEffect } from "react";
import Modal from "../Modal";
import api from "../../api/axios";
import { useToast } from "../ToastNotification";
import { COMMITTEES } from "../../constants/committees";
import { X } from "lucide-react";
import { hasChanges } from "../../utils/hasChanges";

function VolunteerEditModal({ volunteer, isOpen, onClose, onUpdated }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (volunteer) {
      setForm({ ...volunteer });
    }
  }, [volunteer]);

  if (!volunteer || !form) return null;

  const updateForm = (field, value) => setForm({ ...form, [field]: value });

  const changed = hasChanges(form, volunteer, [
    "firstname",
    "lastname",
    "nickname",
    "contact_number",
    "committee",
  ]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await api.put(`/volunteers/${volunteer.id}`, {
        committee: form.committee,
        firstname: form.firstname,
        lastname: form.lastname,
        nickname: form.nickname,
        contact_number: form.contact_number,
      });
      const updatedData = { ...volunteer, ...response.data };
      setForm(updatedData);
      onUpdated(updatedData);
      showToast("Volunteer updated successfully!");
      onClose();
    } catch (err) {
      showToast("Failed to update volunteer.", "error");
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
        <button
          onClick={onClose}
          aria-label="Close"
          className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-gray-200"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-2 max-h-[75vh] overflow-y-auto space-y-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Committee
            </label>
            <select
              className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              value={form.committee || ""}
              onChange={(e) => updateForm("committee", e.target.value)}
            >
              {Object.entries(COMMITTEES).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          </div>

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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nickname
              </label>
              <input
                className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                value={form.nickname || ""}
                onChange={(e) => updateForm("nickname", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Contact Number
              </label>
              <input
                className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                type="text"
                value={form.contact_number ?? ""}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
                  updateForm("contact_number", digitsOnly);
                }}
                maxLength={11}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex justify-end gap-2.5">
        <button
          onClick={onClose}
          className="border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 font-medium
          text-sm px-4 py-2 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !changed}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm px-5 py-2
          rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </Modal>
  );
}

export default VolunteerEditModal;
