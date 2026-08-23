import Modal from "./Modal";
import { DESIGNATIONS } from "../constants/designations";

function InformationConfirmation({
  isOpen,
  onConfirm,
  onCancel,
  formData,
  churchName,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel}>
      <h2 className="text-blue-700 font-bold text-lg mb-4">
        Please confirm your details
      </h2>

      <div className="space-y-2 text-sm mb-6">
        <p>
          <span className="font-medium">Church:</span> {churchName}
        </p>
        <p>
          <span className="font-medium">Designation:</span>{" "}
          {DESIGNATIONS[formData.designation] || formData.designation}
        </p>
        <p>
          <span className="font-medium">Name:</span> {formData.firstname}
          {formData.lastname}
        </p>
        <p>
          <span className="font-medium">Age:</span> {formData.age}
        </p>
        <p>
          <span className="font-medium">Email:</span> {formData.email}
        </p>
        <p>
          <span className="font-medium">Contact #:</span>{" "}
          {formData.contact_number || "-"}
        </p>
      </div>

      <div className="flex justify-end gap-3">
        <button
          onClick={onCancel}
          className="border border-gray-300 rounded px-5 py-2 text-gray-600"
        >
          go back &amp; edit
        </button>
        <button
          onClick={onConfirm}
          className="bg-blue-700 text-white rounded px-5 py-2 font-semibold"
        >
          confirm &amp; continue
        </button>
      </div>
    </Modal>
  );
}

export default InformationConfirmation;
