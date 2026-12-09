// Treat null/undefined as  "" and ignore leading/trailing spaces
const norm = (v) => {
  if (v === true) return "1";
  if (v === false) return "0";
  return (v ?? "").toString().trim();
};

// True if any of the listed fields will have changes from current data
export function hasChanges(current, original, fields) {
  if (!current || !original) return false;
  return fields.some((field) => norm(current[field]) !== norm(original[field]));
}
