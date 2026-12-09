# Thẻ Anh

Học từ vựng tiếng Anh Mỹ với giao diện tiếng Việt. Dùng được khi không mạng.

Kho sẵn **2999 từ** tiếng Anh Mỹ, chia theo CEFR A1→C1, **10 từ mỗi bài**. Nguồn:

- `src/data/seed-cards.json` — dựng bởi `scripts/build-seed.py` từ bộ bài gốc (lời chào) + extra-lessons, bỏ trùng, chính tả Mỹ (bỏ `storey` trùng `story`).
- Loại từ: `scripts/enrich-seed.py` đọc `scripts/make_vocab.py` + `make_vocab_more.py`.
- Phiên âm Mỹ: CMUdict (`cmudict.dict`).
- Ảnh: Wikipedia REST thumbnail rồi Wikimedia Commons lúc học (`src/lib/pictures.ts`), cache PWA — không nhúng file ảnh trong git.

Mặt trước luôn hiện **từ tiếng Anh** (`cardWord()`), không hiện cột loại từ (`n`, `v`, `modal v`…). Nhãn đỏ trên thẻ: **MẶT TRƯỚC - TIẾNG ANH** / **MẶT SAU - TIẾNG VIỆT**.

Nhập Excel/PDF (CSV/JSON) là **kho thêm**: lọc trùng lemma tiếng Anh rồi **gắn sau** các bài CEFR. Không chiếm bài A1 · 1. Cột POS không map vào mặt trước.

Mỗi bài 10 thẻ, kiểm tra chọn từ / viết từ. Có thể mở bài khác bất kỳ lúc nào, không cần đạt 8/10 trước.

- Tài khoản + PIN trên máy
- Quản trị (PIN riêng, tự đặt lần đầu, không có mã mặc định): sửa từ, xóa bài
- Phát âm Mỹ trên máy (Safari iPhone / Chrome Android)
- Viết từng từ kèm ảnh minh họa
- Mục phụ **Đọc đoạn văn** (`#/doc`): gõ / ảnh OCR (Tesseract trên máy) / micro (Web Speech); TTS Mỹ hoặc Anh + chỉnh tốc độ; IPA từng câu (câu tiếng Anh, dòng IPA trong dấu / /); ghi chú dễ nhầm; dịch cả đoạn thành một đoạn tiếng Việt qua MyMemory (miễn phí) hoặc nghĩa các từ trong kho nếu không dịch được — không bịa bản dịch.
