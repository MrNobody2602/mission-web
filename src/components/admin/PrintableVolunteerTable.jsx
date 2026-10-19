import PrintPortal from "../../constants/printPortal";

function PrintableVolunteerTable({ volunteers }) {
  return (
    <PrintPortal>
      <h1 className="text-xl font-bold mb-4">Volunteers List</h1>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-black text-left">
            <th className="py-2 pr-2">ID</th>
            <th className="py-2 pr-2">Full Name</th>
            <th className="py-2 pr-2">Nickname</th>
            <th className="py-2 pr-2">Committee</th>
            <th className="py-2 pr-2">Contact</th>
          </tr>
        </thead>
        <tbody>
          {volunteers.map((v) => (
            <tr key={v.id} className="border-b border-gray-300">
              <td className="py-2 pr-2">{v.ref_code}</td>
              <td className="py-2 pr-2">
                {v.firstname}
                {v.lastname}
              </td>
              <td className="py-2 pr-2">{v.nickname || ""}</td>
              <td className="py-2 pr-2">{v.committee}</td>
              <td className="py-2 pr-2">{v.contact_number}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </PrintPortal>
  );
}

export default PrintableVolunteerTable;
