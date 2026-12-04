import { writeFileSync } from "node:fs";
import * as XLSX from "xlsx";

const rows = [
  ["front", "back", "phonetic", "example", "exampleVi", "image"],
  ["Welcome", "Chào mừng", "/ˈwelkəm/", "Welcome to class.", "Chào mừng đến lớp học.", "photo:welcome"],
  ["Open", "Mở", "/ˈoʊpən/", "Open the file.", "Hãy mở tệp.", "photo:open"],
  ["Save", "Lưu", "/seɪv/", "Save your work.", "Hãy lưu bài.", "photo:save"],
];
const sheet = XLSX.utils.aoa_to_sheet(rows);
const book = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(book, sheet, "Mau nhap");
const extra = XLSX.utils.aoa_to_sheet([
  ["English", "Vietnamese"],
  ["File", "Tệp"],
  ["Upload", "Tải lên"],
]);
XLSX.utils.book_append_sheet(book, extra, "Tep");
writeFileSync(new URL("../public/mau-the.xlsx", import.meta.url), XLSX.write(book, { type: "buffer", bookType: "xlsx" }));

const pdf = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>endobj
4 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
5 0 obj<</Length 95>>stream
BT /F1 14 Tf 40 150 Td (Welcome - Chao mung) Tj 0 -24 Td (Open - Mo) Tj 0 -24 Td (Save - Luu) Tj ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000266 00000 n 
0000000334 00000 n 
trailer<</Size 6/Root 1 0 R>>
startxref
480
%%EOF
`;
writeFileSync(new URL("../public/mau-the.pdf", import.meta.url), pdf);
console.log("wrote public/mau-the.xlsx and public/mau-the.pdf");
