export const REQUIRED_COLUMNS = [
  "ma_hoc_vien",
  "ho_ten",
  "ngay_sinh",
  "ma_dinh_danh",
  "lop",
];

export function maskSensitiveCode(rawValue) {
  const value = String(rawValue ?? "").trim();
  if (!value) return "";
  if (value.length <= 4) return "****";
  const prefix = value.slice(0, 3);
  const suffix = value.slice(-2);
  return `${prefix}****${suffix}`;
}

function detectDelimiter(headerLine) {
  const tabCount = (headerLine.match(/\t/g) || []).length;
  const commaCount = (headerLine.match(/,/g) || []).length;
  const semiCount = (headerLine.match(/;/g) || []).length;
  if (tabCount > commaCount && tabCount >= semiCount) return "\t";
  if (semiCount > commaCount) return ";";
  return ",";
}

function splitDelimitedLine(line, delimiter) {
  const cells = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseCsv(text) {
  const cleanText = String(text ?? "").replace(/^\uFEFF/, "");
  const lines = cleanText
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const delimiter = detectDelimiter(lines[0]);
  const headers = splitDelimitedLine(lines[0], delimiter).map((h) =>
    h.toLowerCase().trim()
  );

  const rows = lines.slice(1).map((line, index) => {
    const values = splitDelimitedLine(line, delimiter);
    const record = {};
    headers.forEach((col, colIdx) => {
      record[col] = values[colIdx] ?? "";
    });
    return { rowNumber: index + 2, data: record };
  });

  return { headers, rows };
}

export function isValidBirthDate(rawValue) {
  const value = String(rawValue ?? "").trim();
  let day;
  let month;
  let year;

  const dmy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (dmy) {
    day = Number(dmy[1]);
    month = Number(dmy[2]);
    year = Number(dmy[3]);
  } else if (ymd) {
    year = Number(ymd[1]);
    month = Number(ymd[2]);
    day = Number(ymd[3]);
  } else {
    return false;
  }

  if (year < 1940 || year > 2025 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

function escapeCsvCell(value) {
  const text = String(value ?? "");
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function validateRoster(parsed) {
  const { headers = [], rows = [] } = parsed;
  const missingHeaders = REQUIRED_COLUMNS.filter((col) => !headers.includes(col));
  const issues = [];
  const seenIds = new Set();
  const validRows = [];

  if (missingHeaders.length > 0) {
    issues.push({
      rowNumber: 1,
      code: "MISSING_HEADER",
      studentId: "-",
      maskedRef: "-",
      message: `Thiếu cột bắt buộc: ${missingHeaders.join(", ")}`,
    });
    return { totalRows: rows.length, validCount: 0, errorCount: issues.length, issues, cleanCsv: "" };
  }

  for (const row of rows) {
    const rowIssues = [];
    const studentId = row.data.ma_hoc_vien || "";
    const maskedRef = maskSensitiveCode(row.data.ma_dinh_danh);

    for (const col of REQUIRED_COLUMNS) {
      if (!String(row.data[col] ?? "").trim()) {
        rowIssues.push({
          rowNumber: row.rowNumber,
          code: "MISSING_VALUE",
          studentId: studentId || "(trống)",
          maskedRef,
          message: `Ô "${col}" đang bị để trống`,
        });
      }
    }

    if (studentId) {
      const normalized = studentId.toUpperCase();
      if (seenIds.has(normalized)) {
        rowIssues.push({
          rowNumber: row.rowNumber,
          code: "DUPLICATE_ID",
          studentId,
          maskedRef,
          message: `Trùng mã học viên "${studentId}"`,
        });
      } else {
        seenIds.add(normalized);
      }
    }

    if (row.data.ngay_sinh && !isValidBirthDate(row.data.ngay_sinh)) {
      rowIssues.push({
        rowNumber: row.rowNumber,
        code: "INVALID_DATE",
        studentId: studentId || "(trống)",
        maskedRef,
        message: `Ngày sinh không hợp lệ: "${row.data.ngay_sinh}"`,
      });
    }

    if (rowIssues.length > 0) {
      issues.push(...rowIssues);
    } else {
      validRows.push(row.data);
    }
  }

  const csvLines = [
    REQUIRED_COLUMNS.join(","),
    ...validRows.map((record) =>
      REQUIRED_COLUMNS.map((col) => escapeCsvCell(record[col])).join(",")
    ),
  ];

  return {
    totalRows: rows.length,
    validCount: validRows.length,
    errorCount: issues.length,
    issues,
    cleanCsv: csvLines.join("\n"),
  };
}
