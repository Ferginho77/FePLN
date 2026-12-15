
import * as XLSX from "xlsx";

const EXPECTED_HEADERS = [
  "Tapak Tower / Span",
  "Nomor Bidang",
  "Luas (m2)",
  "Status",
  "Desa",
  "Kecamatan",
  "Kabupaten",
  "Pemilik Sebelumnya",
  "Status Alas Hak",
  "Nominal Ganti Rugi (Rp)",
];

const STATUS_OPTIONS = ["Belum Sepakat", "Sepakat", "Bebas"];

const normalizeHeader = (value) =>
  String(value ?? "")
    .normalize("NFKC")
    .replace(/²/g, "2")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const parseNumber = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : NaN;
  }

  let text = String(value ?? "")
    .replace(/rp/gi, "")
    .replace(/\s/g, "")
    .replace(/[^\d,.-]/g, "");

  if (!text) return 0;

  if (text.includes(",") && text.includes(".")) {
    if (text.lastIndexOf(",") > text.lastIndexOf(".")) {
      text = text.replace(/\./g, "").replace(",", ".");
    } else {
      text = text.replace(/,/g, "");
    }
  } else if (text.includes(",")) {
    text = text.replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, "");
  }

  return Number(text);
};

const normalizeStatus = (value) => {
  const status = String(value ?? "").trim().toLowerCase();

  return STATUS_OPTIONS.find(
    (item) => item.toLowerCase() === status,
  );
};

export async function parseBidangExcelFile(file, sheetName) {
  const result = {
    valid: [],
    errors: [],
    skippedExample: 0,
  };

  if (!file) {
    result.errors.push({
      row: "-",
      reason: "File Excel belum dipilih.",
    });

    return result;
  }

  const extension = file.name.split(".").pop()?.toLowerCase();

  if (!["xlsx", "xls"].includes(extension)) {
    result.errors.push({
      row: "-",
      reason: "Format file harus Excel (.xlsx atau .xls).",
    });

    return result;
  }

  let workbook;

  try {
    const buffer = await file.arrayBuffer();

    workbook = XLSX.read(buffer, {
      type: "array",
      cellDates: false,
    });
  } catch {
    result.errors.push({
      row: "-",
      reason: "File Excel tidak dapat dibaca atau rusak.",
    });

    return result;
  }

  if (!workbook.SheetNames.includes(sheetName)) {
    result.errors.push({
      row: "-",
      reason: `Sheet "${sheetName}" tidak ditemukan. Pastikan menggunakan template yang sesuai.`,
    });

    return result;
  }

  const worksheet = workbook.Sheets[sheetName];

  const rows = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: "",
    raw: true,
    blankrows: false,
  });

  if (!rows.length) {
    result.errors.push({
      row: "-",
      reason: "Sheet Excel tidak memiliki data.",
    });

    return result;
  }

  // Mencari baris header berdasarkan kolom wajib.
  const requiredHeaders = [
    "Tapak Tower / Span",
    "Nomor Bidang",
    "Luas (m2)",
    "Status",
    "Pemilik Sebelumnya",
  ].map(normalizeHeader);

  const headerIndex = rows.findIndex((row) => {
    const headers = row.map(normalizeHeader);

    return requiredHeaders.every((header) =>
      headers.includes(header),
    );
  });

  if (headerIndex === -1) {
    result.errors.push({
      row: "-",
      reason:
        "Header template tidak sesuai. Periksa judul kolom pada baris 11.",
    });

    return result;
  }

  const header = rows[headerIndex].map(normalizeHeader);

  const column = (name) =>
    header.indexOf(normalizeHeader(name));

  const columns = {
    group: column("Tapak Tower / Span"),
    nomor: column("Nomor Bidang"),
    luas: column("Luas (m2)"),
    status: column("Status"),
    desa: column("Desa"),
    kecamatan: column("Kecamatan"),
    kabupaten: column("Kabupaten"),
    pemilik: column("Pemilik Sebelumnya"),
    alasHak: column("Status Alas Hak"),
    nominal: column("Nominal Ganti Rugi (Rp)"),
  };

  const seenNumbers = new Set();

  rows.slice(headerIndex + 1).forEach((row, index) => {
    const excelRow = headerIndex + index + 2;

    const getValue = (key) => {
      const indexColumn = columns[key];

      return indexColumn >= 0
        ? row[indexColumn] ?? ""
        : "";
    };

    const group = String(getValue("group")).trim();
    const nomor = String(getValue("nomor")).trim();

    const luasRaw = getValue("luas");
    const statusRaw = getValue("status");
    const pemilik = String(getValue("pemilik")).trim();

    const hasContent = row.some(
      (value) => String(value ?? "").trim() !== "",
    );

    if (!hasContent) return;

    // Kolom K pada template menandai baris contoh.
    const note = String(row[10] ?? "").toLowerCase();

    if (note.includes("contoh")) {
      result.skippedExample += 1;
      return;
    }

    const missing = [];

    if (!group) missing.push("Tapak Tower / Span");
    if (!nomor) missing.push("Nomor Bidang");
    if (luasRaw === "" || luasRaw == null) {
      missing.push("Luas");
    }
    if (!statusRaw) missing.push("Status");
    if (!pemilik) missing.push("Pemilik Sebelumnya");

    if (missing.length) {
      result.errors.push({
        row: excelRow,
        reason: `Kolom wajib kosong: ${missing.join(", ")}`,
      });

      return;
    }

    const luas = parseNumber(luasRaw);
    const status = normalizeStatus(statusRaw);

    if (!Number.isFinite(luas) || luas <= 0) {
      result.errors.push({
        row: excelRow,
        reason: `Luas tidak valid: ${luasRaw}`,
      });

      return;
    }

    if (!status) {
      result.errors.push({
        row: excelRow,
        reason: `Status "${statusRaw}" tidak dikenal.`,
      });

      return;
    }

    const nomorKey = nomor.toLowerCase();

    if (seenNumbers.has(nomorKey)) {
      result.errors.push({
        row: excelRow,
        reason: `Nomor bidang ${nomor} duplikat di dalam file.`,
      });

      return;
    }

    seenNumbers.add(nomorKey);

    const nominalRaw = getValue("nominal");
    const nominal = parseNumber(nominalRaw);

    if (!Number.isFinite(nominal) || nominal < 0) {
      result.errors.push({
        row: excelRow,
        reason: `Nominal ganti rugi tidak valid: ${nominalRaw}`,
      });

      return;
    }

    result.valid.push({
      excelRow,
      NamaGrup: group,
      NoBidang: nomor,
      Luas: luas,
      Status: status,
      Desa: String(getValue("desa")).trim(),
      Kecamatan: String(getValue("kecamatan")).trim(),
      Kabupaten: String(getValue("kabupaten")).trim(),
      Pemilik: pemilik,
      AlasHak: String(getValue("alasHak")).trim(),
      nominal: nominal,
    });
  });

  return result;
}
