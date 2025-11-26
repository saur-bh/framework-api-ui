import path from "path";

// Test fixtures directory
export const FIXTURES_PATH = path.resolve(process.cwd(), "test_invoices");

// Supported file formats for testing
export const SUPPORTED_FILES = {
  PDF: "SUPPORTED_PDF_OK.pdf",
  JPEG: "SUPPORTED_JPEG_OK.jpg",
  PNG: "SUPPORTED_PNG_OK.png",
  GIF: "SUPPORTED_GIF_OK.gif",
  WEBP: "SUPPORTED_WEBP_OK.webp",
} as const;

// Invalid test files
export const INVALID_FILES = {
  OVERSIZED: "OVERSIZED_BMP_TOO-LARGE.bmp",
  UNSUPPORTED: "UNSUPPORTED_DOCX_UNSUPPORTED.docx",
} as const;

// Expected form values after successful file upload
export const EXPECTED_FORM_VALUES = {
  amount: "1,234.56",
  name: "Musterfirma GmbH",
  iban: "DE89 3704 0044 0532 0130 00",
  currency: "Euro (EUR)",
} as const;

// Test IBAN values for validation
export const TEST_IBANS = {
  VALID: "DE89 3704 0044 0532 0130 00",
  INVALID_CHECKSUM: "DE89 3704 0044 0532 0130 21",
  MISSING_COUNTRY_CODE: "1111 1111 1111 1111 1111 11",
} as const;

// Error messages
export const ERROR_MESSAGES = {
  FILE_TOO_LARGE: "File too large",
  INVALID_FILE_TYPE:
    "Invalid file type. Allowed formats: .pdf, .jpg, .jpeg, .png, .gif, .webp, .bmp, .tiff, .tif",
  NO_IBAN_FORMAT: "No IBAN format",
  IBAN_CHECKSUM_INCORRECT: "IBAN checksum is not correct",
  COUNTRY_CODE_MISSING: "Country code missing",
  TRANSFER_LIMIT_EXCEEDED: "Überweisungslimit von 6.000 € überschritten",
} as const;

// Test amounts
export const TEST_AMOUNTS = {
  EXCEEDS_LIMIT: "100000",
  VALID: "1234.56",
} as const;

// Helper function to get file path
export function getFilePath(fileName: string): string {
  return path.join(FIXTURES_PATH, fileName);
}