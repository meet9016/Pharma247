const escapeHtml = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Builds a descriptive browser tab title for bill PDFs. */
export const buildBillPdfTitle = (prefix, { customerName, billNo } = {}) => {
  const parts = [prefix];
  const cleanName = customerName ? String(customerName).trim() : "";
  const cleanBill = billNo ? String(billNo).trim() : "";
  if (cleanName) parts.push(cleanName);
  if (cleanBill) parts.push(`Bill No: ${cleanBill}`);
  return parts.join(" - ");
};

/** Pre-opens a tab synchronously and sets its initial title while the PDF URL loads. */
export const openLoadingPdfTab = (title) => {
  const newTab = window.open("", "_blank");
  if (newTab && !newTab.closed && title) {
    try {
      newTab.document.title = title;
    } catch (e) {
      // Ignore cross-origin title write errors if any
    }
  }
  return newTab;
};

/** Renders the PDF inside an iframe wrapper so Chrome keeps our custom tab title. */
export const openPdfWithTitle = (url, title = "Bill PDF", targetWindow = null) => {
  if (!url || typeof url !== "string") {
    console.error("Invalid URL for the PDF:", url);
    if (targetWindow && !targetWindow.closed) {
      targetWindow.close();
    }
    return;
  }

  const win =
    targetWindow && !targetWindow.closed
      ? targetWindow
      : window.open("", "_blank");

  if (win && !win.closed) {
    const safeTitle = escapeHtml(title);
    const safeUrl = escapeHtml(url);
    const doc = win.document;
    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${safeTitle}</title>
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: #525659;
      }
      iframe {
        width: 100%;
        height: 100%;
        border: none;
        display: block;
      }
    </style>
  </head>
  <body>
    <iframe src="${safeUrl}" title="${safeTitle}"></iframe>
  </body>
</html>`);
    doc.close();
    return;
  }

  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
