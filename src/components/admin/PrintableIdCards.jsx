import { ID_TEMPLATE, getFirstNameSize } from "../../constants/idTemplate";
import { DESIGNATIONS } from "../../constants/designations";
import PrintPortal from "../../constants/PrintPortal";

function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

function PrintableIdCards({ delegates }) {
  const pages = chunkArray(delegates, ID_TEMPLATE.cardsPerPage);
  const f = ID_TEMPLATE.fields;

  return (
    <PrintPortal>
      {pages.map((pageDelegates, pageIndex) => (
        <div
          key={pageIndex}
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${ID_TEMPLATE.cardsPerRow}, ${ID_TEMPLATE.cardWidthIn}in)`,
            gap: `${ID_TEMPLATE.gapIn}in`,
            justifyContent: "center",
            alignContent: "start",
            pageBreakAfter: pageIndex < pages.length - 1 ? "always" : "auto",
            breakAfter: pageIndex < pages.length - 1 ? "page" : "auto",
            padding: 0,
            background: "#fff",
          }}
        >
          {pageDelegates.map((delegate) => (
            <div
              key={delegate.id}
              className="relative overflow-hidden"
              style={{
                width: `${ID_TEMPLATE.cardWidthIn}in`,
                height: `${ID_TEMPLATE.cardHeightIn}in`,
                backgroundImage: `url(${ID_TEMPLATE.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                breakInside: "avoid",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              <div style={f.idNo}>{delegate.ref_code}</div>

              <div style={f.nameLabel}>Delegate Name:</div>
              <div
                style={{
                  ...f.firstName,
                  fontSize: getFirstNameSize(delegate.firstname, 0.4),
                }}
              >
                {delegate.firstname}
              </div>
              <div style={f.lastName}>{delegate.lastname}</div>

              <div style={f.designation}>
                {DESIGNATIONS[delegate.designation] || delegate.designation}
              </div>
            </div>
          ))}
        </div>
      ))}
    </PrintPortal>
  );
}

export default PrintableIdCards;
