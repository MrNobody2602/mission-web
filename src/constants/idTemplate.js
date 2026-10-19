const baseText = {
  position: "absolute",
  left: "50%",
  transform: "translate(-50%, -50%)",
  textAlign: "center",
  width: "92%",
  whiteSpace: "nowrap",
  lineHeight: 1,
  fontFamily: "'Montserrat', sans-serif",
};

const CARD_WIDTH_IN = 3.7;
const RATIO_W = 295;
const RATIO_H = 200;

export const ID_TEMPLATE = {
  image: "/bg-delegate.jpg",
  cardWidthIn: CARD_WIDTH_IN,
  cardHeightIn: +(CARD_WIDTH_IN * (RATIO_H / RATIO_W)).toFixed(3), // 2.534in
  cardsPerRow: 2,
  cardsPerPage: 8,
  gapIn: 0.1,
  fields: {
    // Sits right under the printed "ID NO:" label (template label is at ~10% top, 6% left)
    idNo: {
      position: "absolute",
      top: "15%",
      left: "6%",
      fontSize: "0.22in",
      color: "#f5c518",
      fontWeight: "800",
      letterSpacing: "0.03em",
      lineHeight: 1,
      fontFamily: "'Montserrat', sans-serif",
    },
    nameLabel: {
      ...baseText,
      top: "27%",
      fontSize: "0.09in",
      color: "#000000",
      fontWeight: "700",
      letterSpacing: "0.12em",
      textTransform: "uppercase",
    },
    firstName: {
      ...baseText,
      top: "40%",
      width: "96%",
      fontSize: "0.40in", // auto-shrunk for long names, see getFirstNameSize()
      color: "#ffffff",
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: "0.01em",
      textShadow: "0 1px 3px rgba(0,0,0,0.25)",
    },
    lastName: {
      ...baseText,
      top: "52%",
      fontSize: "0.20in",
      color: "#ffffff",
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: "0.04em",
      textShadow: "0 1px 3px rgba(0,0,0,0.25)",
    },
    // Centered inside the white band (60%–72.5% of card height)
    designation: {
      ...baseText,
      top: "66.3%",
      fontSize: "0.16in",
      color: "#000000",
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: "0.04em",
    },
  },
};

export const VOLUNTEER_ID_TEMPLATE = {
  ...ID_TEMPLATE,
  image: "/bg-volunteer.jpg",
  fields: {
    ...ID_TEMPLATE.fields,
    designation: { ...ID_TEMPLATE.fields.designation },
  },
};

// Shrinks long first names so they stay inside the card
export function getFirstNameSize(
  text = "",
  baseIn = 0.4,
  {
    cardWidthIn = ID_TEMPLATE.cardWidthIn,
    usableRatio = 0.96,
    charEm = 0.74,
    minIn = 0.26,
  } = {},
) {
  const len = text.trim().length;
  if (!len) return `${baseIn}in`;
  const fitIn = (cardWidthIn * usableRatio) / (len * charEm);
  return `${Math.min(baseIn, Math.max(fitIn, minIn)).toFixed(3)}in`;
}
