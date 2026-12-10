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
        Please confirm the delegates details
      </h2>

      <p>
        <span className="font-medium">Church:</span> {churchName}
      </p>

      <div className="space-y-2 text-sm mb-6 max-h-80 overflow-y-auto pr-2">
        {formData.delegates.map((delegate, i) => (
          <div key={i} className="border-t pt-3">
            <p className="font-medium text-blue-700">Delegate {i + 1}</p>
            {delegate.is_head && (
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                Contact Person
              </span>
            )}
            <p>
              <span className="font-medium">Designation: </span>
              {DESIGNATIONS[delegate.designation] || delegate.designation}
            </p>
            <p>
              <span className="font-medium">Name:</span> {delegate.firstname}{" "}
              {delegate.lastname}
            </p>
            <p>
              <span className="font-medium">Age:</span> {delegate.age}
            </p>
            <p>
              <span className="font-medium">Email:</span> {delegate.email}
            </p>
            <p>
              <span className="font-medium">Contact #: </span>
              {delegate.contact_number || "-"}
            </p>
            <p>
              <span className="font-medium">Needs Medical Check-up: </span>
              {delegate.medical_provided ? "Yes" : "No"}
            </p>
          </div>
        ))}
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
