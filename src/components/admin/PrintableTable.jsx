import { PRINT_COLUMNS } from "../../constants/printColumns";
import { DESIGNATIONS } from "../../constants/designations";
import PrintPortal from "../../constants/PrintPortal";

function getFieldValue(delegate, col) {
  if (col.key === "fullname")
    return `${delegate.firstname} ${delegate.lastname}`;
  if (col.key === "designation")
    return DESIGNATIONS[delegate.designation] || delegate.designation;
  if (col.type === "boolean") return delegate[col.key] ? "Yes" : "No";
  return delegate[col.key] ?? "-";
}

function NotesCardLayout({ delegates }) {
  return (
    <PrintPortal>
      <h1 className="text-lg font-bold mb-4">Delegates Special Request</h1>
      <div className="space-y-3">
        {delegates.map((delegate) => (
          <div
            key={delegate.id}
            className="border border-gray-400 flex"
            style={{ breakInside: "avoid" }}
          >
            <div className="w-1/3 border-r border-gray-400 p-3 text-sm">
              <p className="font-semibold">
                {delegate.firstname} {delegate.lastname}
              </p>
              <p className="text-gray-600 mt-1">
                Designation:{" "}
                {DESIGNATIONS[delegate.designation] || delegate.designation}
              </p>
            </div>
            <div
              className="flex-1 p-3 text-sm"
              style={{
                wordBreak: "break-word",
                overflowWrap: "anywhere",
                whiteSpace: "pre-wrap",
              }}
            >
              <p className="text-gray-500 font-medium mb-1">Notes:</p>
              {delegate.notes || "-"}
            </div>
          </div>
        ))}
      </div>
    </PrintPortal>
  );
}

function RaffleCardLayout({ delegates, columnSet }) {
  // const title = columnSet === "mensraffle" ? "Men's Raffle" : "Ladies Raffle";

  return (
    <PrintPortal>
      {/* <h1 className="text-lg font-bold mb-4">{title} List</h1> */}
      <div className="grid grid-cols-3 gap-3">
        {delegates.map((delegate) => (
          <div
            key={delegate.id}
            className="border border-blue-500 p-3 text-center text-sm"
            style={{ breakInside: "avoid" }}
          >
            {/* <p className="font-semibold">{title}</p>4 */}
            <p className="text-black-600 font-bold">{delegate.ref_code}</p>
            <div className="bg-gray-500 text-white">
              <p className="mt-1 font-bold">
                {delegate.firstname} {delegate.lastname}
              </p>
              {/* <p className="mt-1 font-bold">
                {DESIGNATIONS[delegate.designation]}
              </p> */}
            </div>
          </div>
        ))}
      </div>
    </PrintPortal>
  );
}

function PrintableTable({ delegates, columnSet }) {
  if (columnSet === "notes") {
    return <NotesCardLayout delegates={delegates} />;
  }

  if (columnSet === "mensraffle" || columnSet === "ladiesraffle") {
    return <RaffleCardLayout delegates={delegates} columnSet={columnSet} />;
  }

  const columns = PRINT_COLUMNS[columnSet] || [];

  return (
    <PrintPortal>
      <h1 className="text-lg font-bold mb-4 capitalize">
        {columnSet} List {delegates.length}
      </h1>
      <table
        className="w-full text-sm border-collapse"
        style={{ tableLayout: "fixed" }}
      >
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="border border-gray-400 px-2 py-3 text-center bg-gray-100"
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
    </PrintPortal>
  );
}

export default PrintableTable;
