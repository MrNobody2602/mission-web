import { useState } from "react";
import api from "../api/axios";
import { useToast } from "./ToastNotification";
import Modal from "./Modal";

function AddChurchModal({ isOpen, onClose, onChurchAdded }) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  // IF MODAL DILI OPEN THEN MO RETURN SIYAG NULL(EMPTY FIELDS)
  // if (!isOpen) return null;

  const handleSave = async () => {
    setError("");

    if (!name.trim()) {
      setError("Church name is Required");
      return;
    }

    setSaving(true);

    try {
      const response = await api.post("/churches", { name, address });
      onChurchAdded(response.data);
      setName("");
      setAddress("");
      onClose();
      showToast(`"${response.data.name}" successfully added!`);
    } catch (err) {
      if (err.response && err.response.status === 422) {
        const messages = Object.values(err.response.data.errors).flat();
        setError(messages.join(""));
      } else {
        setError("Something went wrong. Please try again.");
        showToast("Failed to add church.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-blue-700 font-bold text-lg mb-4">ADD CHURCH</h2>

      {error && (
        <div className="bg-red-50 text-red-700 text-sm rounded px-3 py-2 mb-4">
          {error}
        </div>
      )}

      <label className="block text-sm mb-1">Church Name*</label>
      <input
        type="text"
        className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          // UNSA MAN ANG GAMIT ANI? IF ANG USER MO INPUT AND MO CLICK SAVE BUT ANG CHURCH NAME IYANG GE INPUT
          // KAY EXISTING NA SA DATABASE THEN MO FIRE MANA SIYA OG "THIS NAME IS ALREADY BEEN TAKEN."
          // BUT IF MO TYPE IS USER BISAG ISA KA LETTER THEN IYANG E REMOVE ANG ERROR MESSAGE.
          setError("");
        }}
        autoFocus
      />

      <label className="block text-sm mb-1">Address</label>
      <input
        type="text"
        className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <div className="flex justify-end gap-3">
        <button
          onClick={onClose}
          className="border border-gray-300 rounded px-5 py-2 text-gray-600"
        >
          close
        </button>

        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-700 text-white rounded px-5 py-2 font-semibold"
        >
          {saving ? "saving..." : "save church"}
        </button>
      </div>
    </Modal>
  );
}

export default AddChurchModal;
