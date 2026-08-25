function RadioGroup({
  label,
  field,
  value,
  updateField,
  yesText,
  noText,
  error,
}) {
  return (
    <div className="mb-8">
      <h2 className="text-blue-700 font-bold mb-3">{label}</h2>

      <label className="flex items-center gap-2 mb-2 cursor-pointer">
        <input
          type="radio"
          name={field}
          checked={value === true}
          onChange={() => updateField(field, true)}
        />
        <span>{yesText}</span>
      </label>

      <label className="flex items-center gap-2 mb-2 cursor-pointer">
        <input
          type="radio"
          name={field}
          checked={value === false}
          onChange={() => updateField(field, false)}
        />
        <span>{noText}</span>
      </label>

      {error && <p className="text-red-600 text-sm mt-1">{error[0]}</p>}
    </div>
  );
}

function StepTransportAccommodation({ formData, updateField, errors }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-8">
      <RadioGroup
        label="ACCOMMODATION"
        field="accommodation_provided"
        value={formData.accommodation_provided}
        updateField={updateField}
        yesText="Yes, I will be staying in the accommodation provided."
        noText="No, I will provide my own accommodation during the conference."
        error={errors.accommodation_provided}
      />
      <RadioGroup
        label="TRANSPORTATION"
        field="transportation_provided"
        value={formData.transportation_provided}
        updateField={updateField}
        yesText="Yes, I will be using the transportation provided."
        noText="No, I will provide my own transportation during the conference."
        error={errors.transportation_provided}
      />
    </div>
  );
}

export default StepTransportAccommodation;
