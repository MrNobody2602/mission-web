export const ID_TEMPLATE = {
  image: "/bg-delegate.jpg",
  cardWidthIn: 3.6,
  cardHeightIn: 2.5, // keep ratio matching your template image
  cardsPerRow: 2,
  cardsPerPage: 8,
  gapIn: 0.15,
  fields: {
    idNo: {
      top: "10%",
      left: "6%",
      fontSize: "0.16in",
      color: "#ffffff",
      fontWeight: "700",
      letterSpacing: "0.05em",
    },
    fullName: {
      top: "65%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      fontSize: "0.17in",
      color: "#000000",
      fontWeight: "700",
      textAlign: "center",
      width: "90%",
    },
  },
};

export const VOLUNTEER_ID_TEMPLATE = {
  ...ID_TEMPLATE,
  image: "/bg-volunteer.jpg",
  fields: {
    idNo: { ...ID_TEMPLATE.fields.idNo },
    fullName: { ...ID_TEMPLATE.fields.fullName },
  },
};
