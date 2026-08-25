import { useState, useEffect } from "react";
import api from "../api/axios";
import AddChurchModal from "./AddChurchModal";
import ChurchComboBox from "./ChurchComboBox";
import { DESIGNATIONS } from "../constants/designations";

function StepInformation({
  formData,
  updateField,
  errors,
  churches,
  onChurchAdded,
}) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="bg-white border border-gray-200 rounded-md p-8">
      <h2 className="text-blue-700 font-bold mb-2">CHURCH *</h2>

      <div className="flex gap-3 mb-2">
        <div className="flex-1">
          {/* SA CHURCH COMBO BOX IYANG E GET ANG DATA NGA SELECTED FROM CHURCHCOMBOBOX */}
          <ChurchComboBox
            churches={churches}
            // NOTICE ARI SA IANG VALUE ANG GE BASESAN SA VALUE IS ANG CHURCH ID(FROM DATABASE)
            value={formData.church_id}
            // THEN IF MAKIT AN NIYA ANG CHURCH ID SA IMONG GE SELECT NGA DATA FROM THE DROPDOWN(CHURCHCOMBOBOX)
            // THEN IYANG E DISPLAY ANG NAME AND ADDRESS ANA NGA CHURCH ID
            // BALI AFTER ONCLICK(SA DATA NGA IMONG GE SELECT) THEN IYANG E ONCHANGE INTO DISPLAYING SA NAME AND ADDRESS ANA NGA CHURCH ID
            onChange={(id) => updateField("church_id", id)}
          />
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-blue-700 text-white px-6 py-2 rounded font-semibold"
        >
          Add Church
        </button>
      </div>
      {errors.church_id && (
        <p className="text-red-600 text-sm mb-3">{errors.church_id[0]}</p>
      )}

      {formData.church_id && (
        <p className="text-sm text-gray-500 mt-1 mb-6">
          {churches.find((c) => c.id === Number(formData.church_id))?.address ||
            "No address on file"}
        </p>
      )}

      <h2 className="text-blue-700 font-bold mb-4">DELEGATE</h2>
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm mb-1">Designation</label>
          <select
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={formData.designation}
            onChange={(e) => updateField("designation", e.target.value)}
          >
            <option value="">Designation</option>
            {Object.entries(DESIGNATIONS).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
          {errors.designation && (
            <p className="text-red-600 text-sm mb-3">{errors.designation[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1">Firstname *</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={formData.firstname}
            onChange={(e) => updateField("firstname", e.target.value)}
          />
          {errors.firstname && (
            <p className="text-red-600 text-sm mb-3">{errors.firstname[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1">Lastname *</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={formData.lastname}
            onChange={(e) => updateField("lastname", e.target.value)}
          />
          {errors.lastname && (
            <p className="text-red-600 text-sm mb-3">{errors.lastname[0]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm mb-1">Age *</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={formData.age}
            // KANI NGA FUNCTION IS ONLY FOR A DIGIT ONLY SPECIFICALLY GIVEN AS A VARIBALE NAME
            // PARA MA AVOID ANG WRONG INPUTS FROM THE USER ESPECIALLY LETTER
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
              updateField("age", digitsOnly);
            }}
            maxLength={3}
          />
          {errors.age && (
            <p className="text-red-600 text-sm mb-3">{errors.age[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1">Email *</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
          />
          {errors.email && (
            <p className="text-red-600 text-sm mb-3">{errors.email[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1">Contact #</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={formData.contact_number}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
              updateField("contact_number", digitsOnly);
            }}
            maxLength={11}
          />
          {errors.contact_number && (
            <p className="text-red-600 text-sm mb-3">
              {errors.contact_number[0]}
            </p>
          )}
        </div>
      </div>

      <AddChurchModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onChurchAdded={onChurchAdded}
      />
    </div>
  );
}

export default StepInformation;
