const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export function isAcceptedPdfFile(file) {
  if (!file || file.size === 0) return false;
  if (file.size > MAX_RESUME_BYTES) return false;
  if (file.type === "application/pdf") return true;
  if (!file.type && /\.pdf$/i.test(file.name || "")) return true;
  return false;
}

export function resumeFileValidationMessage(file) {
  if (!file) return "Choose a PDF file.";
  if (file.size === 0) return "The file is empty.";
  if (file.size > MAX_RESUME_BYTES) return "PDF must be 5 MB or smaller.";
  if (file.type && file.type !== "application/pdf") return "Only PDF files are supported.";
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name || "")) {
    return "Only PDF files are supported.";
  }
  return "Only PDF files are supported.";
}

export { MAX_RESUME_BYTES };