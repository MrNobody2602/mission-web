import { COMMITTEES } from "../../constants/committees";
import {
  VOLUNTEER_ID_TEMPLATE as TEMPLATE,
  getFirstNameSize,
} from "../../constants/idTemplate";
import PrintPortal from "../../constants/PrintPortal";

function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

function VolunteerPrintableIdCards({ volunteers }) {
  const pages = chunkArray(volunteers, TEMPLATE.cardsPerPage);
  const f = TEMPLATE.fields;

  return (
    <PrintPortal>
      {pages.map((pageVolunteers, pageIndex) => (
        <div
          key={pageIndex}
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${TEMPLATE.cardsPerRow}, ${TEMPLATE.cardWidthIn}in)`,
            gap: `${TEMPLATE.gapIn}in`,
            justifyContent: "center",
            alignContent: "start",
            pageBreakAfter: pageIndex < pages.length - 1 ? "always" : "auto",
            breakAfter: pageIndex < pages.length - 1 ? "page" : "auto",
            padding: 0,
            background: "#fff",
          }}
        >
          {pageVolunteers.map((volunteer) => (
            <div
              key={volunteer.id}
              className="relative overflow-hidden"
              style={{
                width: `${TEMPLATE.cardWidthIn}in`,
                height: `${TEMPLATE.cardHeightIn}in`,
                backgroundImage: `url(${TEMPLATE.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                breakInside: "avoid",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              <div style={f.idNo}>{volunteer.ref_code}</div>

              <div style={f.nameLabel}>Volunteer Name:</div>
              <div
                style={{
                  ...f.firstName,
                  fontSize: getFirstNameSize(volunteer.firstname, 0.4),
                }}
              >
                {volunteer.nickname}
              </div>
              {/* <div style={f.lastName}>{volunteer.lastname}</div> */}

              <div style={f.designation}>{COMMITTEES[volunteer.committee]}</div>
            </div>
          ))}
        </div>
      ))}
    </PrintPortal>
  );
}

export default VolunteerPrintableIdCards;
