import { ID_TEMPLATE } from "../../constants/idTemplate";

function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

function PrintableIdCards({ delegates }) {
  const pages = chunkArray(delegates, ID_TEMPLATE.cardsPerPage);

  return (
    <div className="hidden print:block">
      {pages.map((pageDelegates, pageIndex) => (
        <div
          key={pageIndex}
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${ID_TEMPLATE.cardsPerRow}, ${ID_TEMPLATE.cardWidthIn}in)`,
            gap: `${ID_TEMPLATE.gapIn}in`,
            justifyContent: "center",
            pageBreakAfter: pageIndex < pages.length - 1 ? "always" : "auto",
            padding: "0.25in 0",
          }}
        >
          {pageDelegates.map((delegate) => (
            <div
              key={delegate.id}
              className="relative"
              style={{
                width: `${ID_TEMPLATE.cardWidthIn}in`,
                height: `${ID_TEMPLATE.cardHeightIn}in`,
                backgroundImage: `url(${ID_TEMPLATE.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="absolute" style={ID_TEMPLATE.fields.idNo}>
                {delegate.ref_code}
              </div>
              <div className="absolute" style={ID_TEMPLATE.fields.fullName}>
                {delegate.firstname} {delegate.lastname}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default PrintableIdCards;
