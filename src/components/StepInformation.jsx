import { useState, useEffect } from "react";
// import api from "../api/axios";
import AddChurchModal from "./AddChurchModal";
import ChurchComboBox from "./ChurchComboBox";
// import { DESIGNATIONS } from "../constants/designations";

function DelegateFields({
  delegate,
  index,
  updateDelegateField,
  setHeadDelegate,
  errors,
  onRemove,
  showRemove,
}) {
  return (
    <div className="border border-gray-200 rounded-md p-4 mb-4">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-600">
            Delegate {index + 1}
          </h3>
          <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer">
            <input
              type="radio"
              name="delegate_head"
              checked={delegate.is_head}
              onChange={() => setHeadDelegate(index)}
            />
            Contact Person
          </label>
        </div>
        {showRemove && (
          <button
            onClick={onRemove}
            className="bg-red-700 text-white text-sm px-3 py-2 rounded"
          >
            remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm mb-1">Designation</label>
          <select
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={delegate.designation}
            onChange={(e) =>
              updateDelegateField(index, "designation", e.target.value)
            }
          >
            <option value="">Designation</option>
            <option value="Pastor">Pastor</option>
            <option value="Pwife">Pastor's Wife</option>
            <option value="PtrK">Pastor's Kid</option>
            <option value="Missionary">Missionary</option>
            <option value="Mwife">Missionary's Wife</option>
            <option value="MsK">Missionary's Kid</option>
            <option value="LadyM">Lady Missionary</option>
            <option value="BS">Bible Student</option>
            <option value="ChW">Church Worker</option>
            <option value="Staff">Staff</option>
            <option value="ChM">Church Member</option>
          </select>
          {errors[`delegates.${index}.designation`] && (
            <p className="text-red-600 text-sm mt-1">
              {errors[`delegates.${index}.designation`][0]}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1">Firstname *</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={delegate.firstname}
            onChange={(e) =>
              updateDelegateField(index, "firstname", e.target.value)
            }
          />
          {errors[`delegates.${index}.firstname`] && (
            <p className="text-red-600 text-sm mt-1">
              {errors[`delegates.${index}.firstname`][0]}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1">Lastname *</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={delegate.lastname}
            onChange={(e) =>
              updateDelegateField(index, "lastname", e.target.value)
            }
          />
          {errors[`delegates.${index}.lastname`] && (
            <p className="text-red-600 text-sm mt-1">
              {errors[`delegates.${index}.lastname`][0]}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm mb-1">Age *</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={delegate.age}
            // KANI NGA FUNCTION IS ONLY FOR A DIGIT ONLY SPECIFICALLY GIVEN AS A VARIBALE NAME
            // PARA MA AVOID ANG WRONG INPUTS FROM THE USER ESPECIALLY LETTER
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
              updateDelegateField(index, "age", digitsOnly);
            }}
            maxLength={3}
          />
          {errors[`delegates.${index}.age`] && (
            <p className="text-red-600 text-sm mt-1">
              {errors[`delegates.${index}.age`][0]}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1">Email *</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={delegate.email}
            onChange={(e) =>
              updateDelegateField(index, "email", e.target.value)
            }
          />
          {errors[`delegates.${index}.email`] && (
            <p className="text-red-600 text-sm mt-1">
              {errors[`delegates.${index}.email`][0]}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1">Contact #</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded px-3 py-2"
            value={delegate.contact_number}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
              updateDelegateField(index, "contact_number", digitsOnly);
            }}
            maxLength={11}
          />
          {errors[`delegates.${index}.contact_number`] && (
            <p className="text-red-600 text-sm mt-1">
              {errors[`delegates.${index}.contact_number`][0]}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-300">
        <p className="text-sm font-medium text-gray-700 mb-2">
          Please indicate your preference for the free medical check-up by
          selecting yes or no.
        </p>

        <label className="flex items-center gap-2 mb-1 cursor-pointer">
          <input
            type="radio"
            name={`medical_provided_${index}`}
            checked={delegate.medical_provided === true}
            onChange={() =>
              updateDelegateField(index, "medical_provided", true)
            }
          />
          <span>Yes</span>
        </label>
        <label className="flex items-center gap-2 mb-1 cursor-pointer">
          <input
            type="radio"
            name={`medical_provided_${index}`}
            checked={delegate.medical_provided === false}
            onChange={() =>
              updateDelegateField(index, "medical_provided", false)
            }
          />
          <span>No</span>
        </label>
        {errors[`delegates.${index}.medical_provided`] && (
          <p className="text-red-600 text-sm mt-1">
            {errors[`delegates.${index}.medical_provided`][0]}
          </p>
        )}
      </div>
    </div>
  );
}

function StepInformation({
  formData,
  updateField,
  updateDelegateField,
  setHeadDelegate,
  addDelegate,
  removeDelegate,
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

      <h2 className="text-blue-700 font-bold mb-4">DELEGATE(S)</h2>

      {formData.delegates.map((delegate, index) => (
        <div key={index} className="animate-fade-in-down">
          <DelegateFields
            delegate={delegate}
            index={index}
            updateDelegateField={updateDelegateField}
            setHeadDelegate={setHeadDelegate}
            errors={errors}
            onRemove={() => removeDelegate(index)}
            showRemove={formData.delegates.length > 1}
          />
        </div>
      ))}

      <div className="flex justify-end">
        <button
          onClick={addDelegate}
          className="border border-blue-700 text-blue-700 rounded px-4 py-2 text-sm font-semibold"
        >
          + Add delegate
        </button>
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
