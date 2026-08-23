function StepComplete({ formData, delegateId }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-8 text-center">
      <h2 className="text-blue-700 font-bold text-xl mb-6">CONGRATULATIONS!</h2>
      <p>
        {formData.firstname} {formData.lastname}
      </p>

      {delegateId && (
        <div className="inline-block border border-blue-700 text-blue-700 rounded px-6 py-2 font-semibold mb-6">
          {delegateId}
        </div>
      )}

      <p className="mb-2">
        You are now registered! Kindly check your email for more details
      </p>
      <p className="font-bold">SEE YOU IN THE CONFERENCE. GOD BLESS!</p>
    </div>
  );
}

export default StepComplete;
