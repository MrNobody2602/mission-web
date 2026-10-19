import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useToast } from "../ToastNotification";
import { COMMITTEES } from "../../constants/committees";

const initialForm = {
  committee: "",
  firstname: "",
  lastname: "",
  nickname: "",
  contact_number: "",
};

function AdminVolunteerRegister() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [lastCreated, setLastCreated] = useState(null);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const updateField = (field, value) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!form.committee) newErrors.committee = ["Please select a committee."];
    if (!form.firstname.trim())
      newErrors.firstname = ["Firstname is required."];
    if (!form.lastname.trim()) newErrors.lastname = ["Lastname is required."];
    // if (!form.nickname.trim()) newErrors.nickname = ["Nickname is required."];
    // if (!form.contact_number)
    //   newErrors.contact_number = ["Contact number is required."];
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post("/volunteers", form);
      setLastCreated(response.data);
      setForm(initialForm);
      showToast(
        `${response.data.firstname} added as ${response.data.ref_code}.`,
      );
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setErrors(err.response.data.errors);
      } else {
        showToast("Failed to register volunteer.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-blue-700 mb-6 text-center">
        Register Volunteer
      </h1>

      {lastCreated && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm rounded-md px-4 py-3 mb-6 flex items-center justify-between">
          <span>
            <strong>{lastCreated.ref_code}</strong> - {lastCreated.firstname}{" "}
            {lastCreated.lastname} added to {COMMITTEES[lastCreated.committee]}.
          </span>
          <button
            onClick={() =>
              navigate(`/admin/volunteers?committee=${lastCreated.committee}`)
            }
            className="text-green-700 underline font-medium font-medium whitespace-nowrap ml-3"
          >
            View list
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg border border-slate-200 shadow-sm  p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 font-medium text-gray-700 mb-1">
            Committee *
          </label>
          <select
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={form.committee}
            onChange={(e) => updateField("committee", e.target.value)}
          >
            <option value="">Select committee</option>
            {Object.entries(COMMITTEES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          {errors.committee && (
            <p className="text-red-600 text-sm mt-1">{errors.committee[0]}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Firstname *
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded px-3 py-2"
              value={form.firstname}
              onChange={(e) => updateField("firstname", e.target.value)}
            />
            {errors.firstname && (
              <p className="text-red-600 text-sm mt-1">{errors.firstname[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Lastname *
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded px-3 py-2"
              value={form.lastname}
              onChange={(e) => updateField("lastname", e.target.value)}
            />
            {errors.lastname && (
              <p className="text-red-600 text-sm mt-1">{errors.lastname[0]}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nickname *
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded px-3 py-2"
              value={form.nickname}
              onChange={(e) => updateField("nickname", e.target.value)}
            />
            {/* {errors.nickname && (
              <p className="text-red-600 text-sm mt-1">{errors.nickname[0]}</p>
            )} */}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Contact #
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded px-3 py-2"
              value={form.contact_number}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
                updateField("contact_number", digitsOnly);
              }}
              maxLength={11}
            />
            {errors.contact_number && (
              <p className="text-red-600 text-sm mt-1">
                {errors.contact_number[0]}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-blue-700 text-white rounded px-4 py-2.5 font-semibold hover:bg-green-600 transition-colors"
        >
          {submitting ? "Registering..." : "Register Volunteer"}
        </button>
      </form>
    </div>
  );
}

export default AdminVolunteerRegister;
