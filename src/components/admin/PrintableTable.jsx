import { PRINT_COLUMNS } from "../../constants/printColumns";
import { DESIGNATIONS } from "../../constants/designations";

function getFieldValue(delegate, col) {
  if (col.key === "fullname")
    return `${delegate.firstname} ${delegate.lastname}`;
  if (col.key === "designation")
    return DESIGNATIONS[delegate.designation] || delegate.designation;
  if (col.type === "boolean") return delegate[col.key] ? "Yes" : "No";
  return delegate[col.key] ?? "-";
}

function PrintableTable({ delegates, columnSet }) {
  const columns = PRINT_COLUMNS[columnSet] || [];

  return (
    <div className="hidden print:block p-6">
      <h1 className="text-lg font-bold mb-4 capitalize">{columnSet} List</h1>
      <table
        className="w-full text-sm border-collapse"
        style={{ tableLayout: "fixed" }}
      >
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="border border-gray-400 px-2 py-3 text-left bg-gray-100"
                // style={{ width: col.key === "notes" ? "30%" : undefined }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {delegates.map((delegate) => (
            <tr key={delegate.id}>
              {columns.map((col) => (
                <td
                  key={col.key}
                  className="border border-gray-400 py-1.5 text-center"
                  // style={{ wordBreak: "break-word", whiteSpace: "pre-wrap" }}
                >
                  {getFieldValue(delegate, col)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PrintableTable;
