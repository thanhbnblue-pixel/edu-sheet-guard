import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  isValidBirthDate,
  maskSensitiveCode,
  parseCsv,
  validateRoster,
} from "./validator.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("edu-sheet-guard — Local-first roster validator", () => {
  test("maskSensitiveCode hides middle characters safely", () => {
    assert.equal(maskSensitiveCode("DEMO-ID-001"), "DEM****01");
    assert.equal(maskSensitiveCode("1234"), "****");
    assert.equal(maskSensitiveCode(""), "");
  });

  test("isValidBirthDate accepts valid DD/MM/YYYY & YYYY-MM-DD and rejects 30/02", () => {
    assert.equal(isValidBirthDate("15/03/2005"), true);
    assert.equal(isValidBirthDate("2005-10-21"), true);
    assert.equal(isValidBirthDate("30/02/2006"), false);
    assert.equal(isValidBirthDate("99/99/2005"), false);
  });

  test("validates sample_students.csv and catches all 4 intentional errors", () => {
    const raw = fs.readFileSync(path.join(__dirname, "sample_students.csv"), "utf8");
    assert.ok(!/\b\d{10,12}\b/.test(raw), "Sample file must contain zero raw 10-12 digit IDs");

    const parsed = parseCsv(raw);
    const result = validateRoster(parsed);

    assert.equal(result.totalRows, 15);
    assert.equal(result.validCount, 11);
    assert.equal(result.errorCount, 4);

    const codes = result.issues.map((i) => i.code).sort();
    assert.deepEqual(codes, ["DUPLICATE_ID", "INVALID_DATE", "MISSING_VALUE", "MISSING_VALUE"]);
    for (const issue of result.issues) {
      assert.ok(issue.maskedRef.includes("****"), "Displayed reference must be masked");
    }
    assert.ok(result.cleanCsv.startsWith("ma_hoc_vien,ho_ten,ngay_sinh,ma_dinh_danh,lop"));
  });

  test("reports MISSING_HEADER when required columns are absent", () => {
    const result = validateRoster(parseCsv("ma_hoc_vien,ho_ten\nHV01,Test"));
    assert.equal(result.validCount, 0);
    assert.equal(result.issues[0].code, "MISSING_HEADER");
  });
});
