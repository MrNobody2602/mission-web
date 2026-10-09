import { VOLUNTEER_ID_TEMPLATE as TEMPLATE } from "../../constants/idTemplate";

function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

function VolunteerPrintableIdCards({ volunteers }) {
  const pages = chunkArray(volunteers, TEMPLATE.cardsPerPage);

  return (
    <div className="hidden print:block">
      {pages.map((pageVolunteers, pageIndex) => (
        <div
          key={pageIndex}
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${TEMPLATE.cardsPerRow}, ${TEMPLATE.cardWidthIn}in)`,
            gap: `${TEMPLATE.gapIn}in`,
            justifyContent: "center",
            pageBreakAfter: pageIndex < pages.length - 1 ? "always" : "auto",
            padding: "0.25in 0",
          }}
        >
          {pageVolunteers.map((volunteer) => (
            <div
              key={volunteer.id}
              className="relative"
              style={{
                width: `${TEMPLATE.cardWidthIn}in`,
                height: `${TEMPLATE.cardHeightIn}in`,
                backgroundImage: `url(${TEMPLATE.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              <div className="absolute" style={TEMPLATE.fields.idNo}>
                {volunteer.ref_code}
              </div>
              <div className="absolute" style={TEMPLATE.fields.fullName}>
                {volunteer.firstname} {volunteer.lastname}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default VolunteerPrintableIdCards;
