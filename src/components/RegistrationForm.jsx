import { useState, useEffect } from "react";
import StepInformation from "./StepInformation";
import StepTransportAccommodation from "./StepTransportAccommodation";
import StepComplete from "./StepComplete";
import api from "../api/axios";
import { useToast } from "./ToastNotification";
import InformationConfirmation from "./InformationConfirmation";

const initialFormData = {
  church_id: "",
  accommodation_provided: null,
  transportation_provided: null,
  notes: "",
  delegates: [
    {
      is_head: true,
      designation: "",
      firstname: "",
      lastname: "",
      age: "",
      email: "",
      contact_number: "",
      medical_provided: null,
    },
  ],
};

function RegistrationForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [delegateId, setDelegateId] = useState(null);
  const { showToast } = useToast();
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [churches, setChurches] = useState([]);
  const selectedChurch = churches.find(
    (c) => c.id === Number(formData.church_id),
  );
  const [delegateResults, setDelegateResults] = useState([]);
  // const [isTransitioning, setIsTransitioning] = useState(false);

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });

    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const updateDelegateField = (index, field, value) => {
    const updatedDelegates = formData.delegates.map((delegate, i) =>
      i === index ? { ...delegate, [field]: value } : delegate,
    );

    setFormData({ ...formData, delegates: updatedDelegates });
    const errorKey = `delegates.${index}.${field}`;
    if (errors[errorKey]) {
      setErrors({ ...errors, [errorKey]: undefined });
    }
  };

  const validateStep1 = () => {
    const newErrors = {};

    if (!formData.church_id) newErrors.church_id = ["Please select a Church."];

    formData.delegates.forEach((delegate, i) => {
      if (!delegate.designation)
        newErrors[`delegates.${i}.designation`] = [
          "Please select designation.",
        ];
      if (!delegate.firstname.trim())
        newErrors[`delegates.${i}.firstname`] = ["Firstname is required."];
      if (!delegate.lastname.trim())
        newErrors[`delegates.${i}.lastname`] = ["Lastname is required."];
      // if (!delegate.age) newErrors[`delegates.${i}.age`] = ["Age is required."];
      if (!delegate.email.trim()) {
        newErrors[`delegates.${i}.email`] = ["Email is required."];
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(delegate.email)) {
        newErrors[`delegates.${i}.email`] = ["Please input a valid email."];
      }
      if (!delegate.contact_number)
        newErrors[`delegates.${i}.contact_number`] = [
          "Contact number is required.",
        ];
      if (delegate.medical_provided === null)
        newErrors[`delegates.${i}.medical_provided`] = [
          "Please select an option.",
        ];
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (formData.accommodation_provided === null) {
      newErrors.accommodation_provided = [
        "Please select an accommodation option.",
      ];
    }
    if (formData.transportation_provided === null) {
      newErrors.transportation_provided = [
        "Please select a transportation option.",
      ];
    }
    if (formData.medical_provided === null) {
      newErrors.medical_provided = [
        "Please select yes or no for medical need.",
      ];
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Human ma successfully registered ang delegate(user)
  // then if mo click siyas back mo set ang fields into empty
  const resetForm = () => {
    setFormData(initialFormData);
    setErrors({});
    setDelegateResults([]);
    setStep(1);
  };

  // NEXT AND BACK BUTTON
  const goNext = () => {
    if (step === 1 && !validateStep1()) {
      return;
    }
    setConfirmModalOpen(true);
  };

  const goBack = () => {
    if (step === 3) {
      resetForm();
    } else {
      setStep(step - 1);
    }
  };

  // CONFIRMATION MODAL BUTTON
  const handleConfirmStep1 = () => {
    setConfirmModalOpen(false);
    setStep(2);
  };

  const handleCloseConfirmation = () => {
    setConfirmModalOpen(false);
  };

  useEffect(() => {
    api.get("/churches").then((response) => {
      setChurches(response.data);
    });
  }, []);

  const handleChurchAdded = (newChurch) => {
    setChurches([...churches, newChurch]);
    updateField("church_id", newChurch.id);
  };

  const handleSubmit = async () => {
    if (!validateStep2()) {
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const response = await api.post("/delegates/batch", formData);
      setDelegateResults(response.data);
      setStep(3);
      showToast(`Registration successful!`);
    } catch (error) {
      if (error.response && error.response.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        showToast("Something went wrong. Please try again.", "errors");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { number: 1, label: "STEP 1. Information" },
    { number: 2, label: "STEP 2. Transportation & Accommodation" },
    { number: 3, label: "STEP 3. Complete" },
  ];

  // Kani nga function is mao ang naghandle sa transitioning from one page to another
  // const changeStep = (newStep) => {
  //   setIsTransitioning(true);
  //   setTimeout(() => {
  //     setStep(newStep);
  //     setIsTransitioning(false);
  //   }, 150);
  // };

  const addDelegate = () => {
    setFormData({
      ...formData,
      delegates: [
        ...formData.delegates,
        {
          is_head: false,
          designation: "",
          firstname: "",
          lastname: "",
          age: "",
          email: "",
          contact_number: "",
          medical_provided: null,
        },
      ],
    });
  };

  const removeDelegate = (index) => {
    const remaining = formData.delegates.filter((_, i) => i !== index);
    const removedWasHead = formData.delegates[index].is_head;

    if (removedWasHead && remaining.length > 0) {
      remaining[0] = { ...remaining[0], is_head: true };
    }

    setFormData({ ...formData, delegates: remaining });
  };

  const setHeadDelegate = (index) => {
    const updatedDelegates = formData.delegates.map((delegate, i) => ({
      ...delegate,
      is_head: i === index,
    }));
    setFormData({ ...formData, delegates: updatedDelegates });
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-center text-3xl font-extrabold text-blue-700 animate-fade-in animation-delay-100">
        CHRIST MINDED IN MISSIONS 2026
      </h1>
      <p className="text-center text-lg font-bold mb-8 animate-fade-in animation-delay-200">
        16th World Missions Conference
      </p>

      <div className="flex mb-6 animate-fade-in animation-delay-300">
        {steps.map((s) => (
          <div
            key={s.number}
            className={`flex-1 border-b-2 pb-2 text-sm font-semibold 
              ${
                s.number <= step
                  ? "border-blue-700 text-blue-700"
                  : "border-gray-200 text-gray-400"
              }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      <div
        key={step === 1}
        // ${isTransitioning ? "opacity-0" : "opacity-100"}
        className="animate-fade-in animation-delay-400"
      >
        {step === 1 && (
          <StepInformation
            formData={formData}
            updateField={updateField}
            updateDelegateField={updateDelegateField}
            setHeadDelegate={setHeadDelegate}
            addDelegate={addDelegate}
            removeDelegate={removeDelegate}
            errors={errors}
            churches={churches}
            onChurchAdded={handleChurchAdded}
          />
        )}
        {step === 2 && (
          <StepTransportAccommodation
            formData={formData}
            updateField={updateField}
            errors={errors}
          />
        )}
        {step === 3 && (
          <StepComplete
            formData={formData}
            delegateResults={delegateResults}
            churchName={selectedChurch ? selectedChurch.name : "-"}
          />
        )}
      </div>

      <div
        key={step}
        className="flex justify-between mt-6 animate-fade-in animation-delay-500"
      >
        <button
          onClick={goBack}
          disabled={step === 1}
          className="border border-gray-300 rounded px-6 py-2 text-gray-500 disabled:opacity-40"
        >
          back
        </button>
        {step === 1 && (
          <button
            onClick={goNext}
            className="border border-blue-700 rounded px-6 py-2 font-semibold"
          >
            <span className="text-blue-700">next step</span>
          </button>
        )}

        {step === 2 && (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="border border-blue-700 rounded px-6 py-2 font-semibold"
          >
            <span className="text-blue-700">submit</span>
          </button>
        )}
      </div>
      <InformationConfirmation
        isOpen={confirmModalOpen}
        onConfirm={handleConfirmStep1}
        onCancel={handleCloseConfirmation}
        formData={formData}
        churchName={selectedChurch ? selectedChurch.name : "-"}
      />
    </div>
  );
}

export default RegistrationForm;
