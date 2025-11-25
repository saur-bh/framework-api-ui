"""
Simple Test Data File Generator (10 files total)

Generates a fixed set of files to validate file restrictions:
- Maximum file size: 50 MB
- Supported formats: PDF, JPEG, PNG, GIF, WebP, BMP, TIFF
- Only PDFs and images can be processed for data extraction

Output set (exactly):
- 7 supported files (all <= 50MB): one per supported format
- 1 oversized supported file (>50MB): BMP
- 2 unsupported files: TXT and DOCX

Filenames are self-descriptive:
- SUPPORTED_{FORMAT}_OK.{ext}
- OVERSIZED_{FORMAT}_TOO-LARGE.{ext}
- UNSUPPORTED_{EXT}_UNSUPPORTED.{ext}

German invoice fields included on supported files:
- Empfänger (Recipient)
- IBAN
- BIC
- Bank
- Betrag (EUR, German formatted)
- Ausführungstag (Execution date, dd.MM.yyyy)
- Verwendungszweck (Payment reference, optional)
"""

import os
from PIL import Image, ImageDraw, ImageFont

# ---------- Helpers for German formatting ----------
def format_eur(amount: float) -> str:
    """Format amount in EUR using German style, e.g., 1.234,56 €"""
    s = f"{amount:,.2f}"  # 1,234.56
    s = s.replace(",", "X").replace(".", ",").replace("X", ".")
    return s + " €"

OUTPUT_DIR = "test_invoices"
MAX_FILE_MB = 50
SUPPORTED_FORMATS = [
    ("PDF", "pdf"),
    ("JPEG", "jpg"),
    ("PNG", "png"),
    ("GIF", "gif"),
    ("WebP", "webp"),
    ("BMP", "bmp"),
    ("TIFF", "tiff"),
]


def ensure_output_dir():
    os.makedirs(OUTPUT_DIR, exist_ok=True)


def create_invoice_base(invoice: dict, width=1240, height=1754):
    """Create a base A4-like image with German invoice fields."""
    img = Image.new("RGB", (width, height), "white")
    draw = ImageDraw.Draw(img)
    try:
        font_title = ImageFont.truetype("arial.ttf", 64)
        font_body = ImageFont.truetype("arial.ttf", 28)
        font_label = ImageFont.truetype("arial.ttf", 28)
    except Exception:
        font_title = ImageFont.load_default()
        font_body = ImageFont.load_default()
        font_label = ImageFont.load_default()

    # Header
    draw.text((80, 80), "RECHNUNG", fill="#1e293b", font=font_title)
    draw.text((80, 160), "Deutsche Zahlungsdaten (unter 50 MB)", fill="#334155", font=font_body)

    # Fields
    y = 240
    gap = 50
    def line(label: str, value: str):
        nonlocal y
        draw.text((80, y), f"{label}: ", fill="#0f172a", font=font_label)
        draw.text((320, y), value, fill="#334155", font=font_body)
        y += gap

    amount_str = format_eur(invoice.get("amount_eur", 0.0))
    ref = invoice.get("reference") or "—"

    line("Empfänger", invoice.get("recipient", ""))
    line("IBAN", invoice.get("iban", ""))
    line("BIC", invoice.get("bic", ""))
    line("Bank", invoice.get("bank_name", ""))
    line("Betrag", amount_str)
    line("Ausführungstag", invoice.get("execution_date", ""))
    line("Verwendungszweck", ref)

    return img


def create_oversized_image(width=6000, height=6000):
    """Create a large image to exceed 50 MB when saved as BMP."""
    img = Image.new("RGB", (width, height), "#ffffff")
    draw = ImageDraw.Draw(img)
    try:
        font_title = ImageFont.truetype("arial.ttf", 180)
    except Exception:
        font_title = ImageFont.load_default()
    draw.text((200, 200), "OVERSIZED", fill="#1e293b", font=font_title)
    return img


def save_with_status(img, fmt_name, ext, filename):
    """Save image with appropriate parameters and return file path, size, and status."""
    path = os.path.join(OUTPUT_DIR, filename)
    try:
        if fmt_name == "PDF":
            img_rgb = img.convert("RGB")
            img_rgb.save(path, format="PDF", resolution=150.0)
        elif fmt_name in ("JPEG", "WebP"):
            img.save(path, format=fmt_name, quality=85, optimize=True)
        else:
            img.save(path, format=fmt_name)
    except Exception as e:
        raise RuntimeError(f"Failed to save {filename}: {e}")

    size_mb = os.path.getsize(path) / (1024 * 1024)
    status = "OK" if size_mb <= MAX_FILE_MB else "TOO-LARGE"
    return path, size_mb, status


def generate_files():
    ensure_output_dir()
    all_files = []

    # Example German invoice data (used for all supported files)
    invoice = {
        "recipient": "Musterfirma GmbH",
        "iban": "DE89 3704 0044 0532 0130 00",
        "bic": "COBADEFFXXX",
        "bank_name": "Commerzbank AG",
        "amount_eur": 1234.56,
        "execution_date": "25/02/2025",
        "reference": "Rechnung 2025-001",
    }

    # 7 supported files (<=50MB)
    base_img = create_invoice_base(invoice)
    print("Generating 7 SUPPORTED files (each <= 50MB)...")
    for fmt_name, ext in SUPPORTED_FORMATS:
        filename = f"SUPPORTED_{fmt_name}_OK.{ext}"
        path, size_mb, status = save_with_status(base_img, fmt_name, ext, filename)
        # Ensure supported are OK; if any accidentally grows >50MB, rename to reflect status
        if status != "OK":
            new_name = f"SUPPORTED_{fmt_name}_TOO-LARGE.{ext}"
            new_path = os.path.join(OUTPUT_DIR, new_name)
            os.rename(path, new_path)
            path, filename = new_path, new_name
        print(f"  ✓ {filename} ({size_mb:.2f} MB) [{status}]")
        all_files.append((filename, size_mb, fmt_name, status))

    # 1 oversized supported file (>50MB)
    print("\nGenerating 1 OVERSIZED supported file (>50MB)...")
    big_img = create_oversized_image()
    oversized_name = "OVERSIZED_BMP_TOO-LARGE.bmp"
    path, size_mb, status = save_with_status(big_img, "BMP", "bmp", oversized_name)
    # If for some reason it's not >50MB, force by increasing dimensions
    if status == "OK":
        bigger_img = create_oversized_image(8000, 8000)
        path, size_mb, status = save_with_status(bigger_img, "BMP", "bmp", oversized_name)
    print(f"  ⚠ {oversized_name} ({size_mb:.2f} MB) [{status}]")
    all_files.append((oversized_name, size_mb, "BMP", status))

    # 2 unsupported files
    print("\nGenerating 2 UNSUPPORTED files...")
    unsupported = [
        ("TXT", "txt", "UNSUPPORTED_TXT_UNSUPPORTED.txt", "This is a text file for negative testing."),
        ("DOCX", "docx", "UNSUPPORTED_DOCX_UNSUPPORTED.docx", "Not a real DOCX document; negative test."),
    ]
    for fmt_name, ext, name, content in unsupported:
        path = os.path.join(OUTPUT_DIR, name)
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        size_mb = os.path.getsize(path) / (1024 * 1024)
        print(f"  ✗ {name} ({size_mb:.4f} MB) [UNSUPPORTED]")
        all_files.append((name, size_mb, fmt_name, "UNSUPPORTED"))

    # Summary
    print("\n" + "=" * 60)
    print("GENERATION COMPLETE")
    print("=" * 60)
    print(f"Output directory: {os.path.abspath(OUTPUT_DIR)}")
    print(f"Total files: {len(all_files)} (7 supported, 1 oversized, 2 unsupported)")
    print("\n📊 Summary by type:")
    ok_count = sum(1 for _, _, _, s in all_files if s == "OK")
    too_large_count = sum(1 for _, _, _, s in all_files if s == "TOO-LARGE")
    unsupported_count = sum(1 for _, _, _, s in all_files if s == "UNSUPPORTED")
    print(f"  • Supported OK: {ok_count}")
    print(f"  • Oversized (>50MB): {too_large_count}")
    print(f"  • Unsupported: {unsupported_count}")


if __name__ == "__main__":
    generate_files()
