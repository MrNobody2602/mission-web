function StepComplete({ formData, delegateResults, churchName }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-8 text-center animate-fade-in animation-delay-100">
      <h2 className="text-blue-700 font-bold text-xl mb-6 animate-fade-in animation-delay-200">
        CONGRATULATIONS!
      </h2>

      <p className="text-black-700 font-semibold mb-6 animate-fade-in animation-delay-200">
        Your church: {churchName}
      </p>

      <div className="flex flex-wrap justify-center gap-6 mb-6">
        {delegateResults.map((delegate) => (
          <div
            key={delegate.id}
            className="flex flex-col items-center mb-4 animate-fade-in animation-delay-200"
          >
            <span className="inline-block border border-blue-700 text-blue-700 rounded px-6 py-3 font-semibold mb-2">
              {delegate.ref_code}
            </span>
            <span className="text-gray-600 font-semibold">
              {delegate.firstname} {delegate.lastname}
            </span>
            {delegate.is_head && (
              <span className="text-xs text-green-600 font-medium mt-1">
                Contact Person
              </span>
            )}
          </div>
        ))}
      </div>

      <p className="mb-2 animate-fade-in animation-delay-300">
        You are now registered! Kindly check your email for more details
      </p>
      <p className="font-bold animate-fade-in animation-delay-300">
        SEE YOU IN THE CONFERENCE. GOD BLESS!
      </p>
    </div>
  );
}

export default StepComplete;
