import { ChevronUp, ChevronDown } from "lucide-react";

function SortableHeader({
  label,
  sortKey,
  sortConfig,
  onSort,
  className = "",
}) {
  const isActive = sortConfig.key === sortKey;

  return (
    <th
      onClick={() => onSort(sortKey)}
      className={`px-4 py-3 font-medium cursor-pointer select-none hover:text-gray-800 ${className}`}
    >
      <span className="flex items-center gap-1">
        {label}
        <span className="flex flex-col -space-y-1">
          <ChevronUp
            size={11}
            className={
              isActive && sortConfig.direction === "asc"
                ? "text-blue-700"
                : "text-gray-300"
            }
          />
          <ChevronDown
            size={11}
            className={
              isActive && sortConfig.direction === "desc"
                ? "text-blue-700"
                : "text-gray-300"
            }
          />
        </span>
      </span>
    </th>
  );
}

export default SortableHeader;
