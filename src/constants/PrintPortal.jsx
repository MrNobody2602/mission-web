import { createPortal } from "react-dom";

export default function PrintPortal({ children }) {
  return createPortal(
    <div id="print-root" className="hidden print:block bg-white">
      {children}
    </div>,
    document.body,
  );
}
