export const PRINT_COLUMNS = {
  all: [
    { key: "ref_code", label: "Delegate ID" },
    { key: "fullname", label: "Full Name" },
    { key: "designation", label: "Designation" },
    // { key: "age", label: "Age" },
    // { key: "contact_number", label: "Contact Number" },
    // { key: "accommodation_provided", label: "Needs Accomm", type: "boolean" },
    // { key: "transportation_provided", label: "Needs Transpo", type: "boolean" },
    // { key: "medical_provided", label: "Needs Checkup", type: "boolean" },
    // { key: "notes", label: "Notes" },
  ],
  checkup: [
    { key: "ref_code", label: "Delegate ID" },
    { key: "fullname", label: "Full Name" },
    { key: "age", label: "Age" },
    { key: "designation", label: "Designation" },
  ],
  accommodation: [
    { key: "ref_code", label: "Delegate ID" },
    { key: "designation", label: "Designation" },
    { key: "fullname", label: "Full Name" },
    { key: "contact_number", label: "Contact Number" },
    {
      key: "accommodation_provided",
      label: "Needs Accomm",
      type: "boolean",
    },
    // {
    //   key: "transporration_provided",
    //   label: "Needs Transpo",
    //   type: "boolean",
    // },
    { key: "notes", label: "Notes" },
  ],
  transportation: [
    { key: "ref_code", label: "Delegate ID" },
    { key: "designation", label: "Designation" },
    { key: "fullname", label: "Full Name" },
    { key: "contact_number", label: "Contact Number" },
    // {
    //   key: "accommodation_provided",
    //   label: "Needs Accommodation",
    //   type: "boolean",
    // },
    // {
    //   key: "accommodation_provided",
    //   label: "Needs Accommodation",
    //   type: "boolean",
    // },
    // { key: "notes", label: "Notes" },
  ],
  notes: [
    { key: "ref_code", label: "Delegate ID" },
    { key: "designation", label: "Designation" },
    { key: "fullname", label: "Full Name" },
    { key: "notes", label: "Notes" },
  ],
};
