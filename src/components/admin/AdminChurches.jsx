import { useState, useEffect } from "react";
import { Search, Pencil } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../ToastNotification";
import Modal from "../Modal";
import { hasChanges } from "../../utils/hasChanges";

function AdminChurches() {
  const [churches, setChurches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api
      .get("/churches")
      .then((response) => setChurches(response.data))
      .finally(() => setLoading(false));
  }, []);

  const term = searchText.trim().toLowerCase();

  const visibleChurches = churches
    .filter(
      (c) =>
        !term ||
        c.name.toLowerCase().includes(term) ||
        (c.address || "").toLowerCase().includes(term),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const openEdit = (church) => {
    setEditTarget(church);
    setName(church.name);
    setAddress(church.address || "");
    setError("");
    setEditOpen(true);
  };

  const changed = hasChanges(
    { name, address },
    editTargetm[("name", "address")],
  );

  const handleSave = async () => {
    setError("");

    if (!name.trim()) {
      setError("Church name is required.");
      return;
    }

    setSaving(true);
    try {
      const response = await api.put(`/churches/${editTarget.id}`, {
        name: name.trim(),
        address: address.trim(),
      });

      // Merge, so delegates_count (not in the update response) is kept
      setChurches((prev) =>
        prev.map((c) =>
          c.id === editTarget.id ? { ...c, ...response.data } : c,
        ),
      );

      setEditOpen(false);
      showToast("Church updated succesfully.", "success");
    } catch (err) {
      if (err.response && err.response.status === 422) {
        const messages = Object.values(err.response.data.errors).flat();
        setError(messages.join(""));
      } else {
        setError("Something went wrong. Please try again.");
        showToast("Failed to update church.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold text-blue-700 mb-6">Churches</h1>

      <div className="relative mb-4 max-w-md">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Search by church name or address"
          className="w-full border border-gray-300 rounded-md pl-9 pr-3 py-2.5
          text-sm focus:outline-none focus:ring-2 focus:ring-gray-200"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>

      <p className="text-sm text-gray-500 mb-3">
        Showing <strong>{visibleChurches.length}</strong> of {""}
        <strong>{churches.length}</strong> churches
      </p>

      <div className="bg-white border border-gray-200 rounded-md overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : visibleChurches.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No churches found</div>
        ) : (
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-left text-gray-500">
                <th className="px-4 py-3 font-medium">Church Name</th>
                <th className="px-4 py-3 font-medium">Address</th>
                <th className="px-4 py-3 font-medium">Delegates</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleChurches.map((church) => (
                <tr
                  key={church.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-100"
                >
                  <td className="px-4 py-3 font-semibold text-gray-800">
                    {church.name}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {church.address || "No address on file"}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-500">
                    {church.delegates_count ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center">
                      <button
                        onClick={() => openEdit(church)}
                        className="flex items-center gap-1 border border-green-300 text-green-600 text-xs
                        font-medium px-3 py-1.5 rounded-md hover:bg-green-600 hover:text-white transition-colors"
                      >
                        <Pencil size={13} />
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)}>
        <h2 className="text-lg font-bold text-blue-700 mb-4">Edit Church</h2>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded px-3 py-2 mb-2">
            {error}
          </div>
        )}

        <label htmlFor="cName" className="block text-sm mb-1">
          Church Name *
        </label>
        <input
          type="text"
          id="cName"
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
        />

        <label htmlFor="cAddress" className="block text-sm mb-1">
          Church Address
        </label>
        <input
          type="text"
          id="cAddress"
          className="w-full border border-gray-300 rounded px-3 py-2 mb-6"
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
          }}
        />

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setEditOpen(false)}
            className="border border-gray-300 rounded px-5 py-2 text-gray-600"
          >
            cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !changed}
            className="bg-blue-700 text-white rounded px-5 py-2 font-semibold
            disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "saving..." : "save changes"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default AdminChurches;
