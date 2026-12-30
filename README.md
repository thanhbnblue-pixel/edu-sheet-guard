# edu-sheet-guard

**Rà lỗi danh sách học viên (CSV/TSV) 100% trên RAM trình duyệt — 0% gửi file lên máy chủ.**  
*Local-first student roster validator running entirely in browser memory — zero server uploads.*

---

## Vì sao có công cụ này? (Why?)
Trước mỗi kỳ thi hoặc đợt báo cáo, cán bộ đào tạo thường phải dò tay hàng trăm dòng bảng tính: trùng mã học viên, sai ngày sinh, thiếu họ tên hoặc lớp. Nhiều người đành gửi cả tệp chứa thông tin cá nhân qua nhóm chat hoặc trang web lạ.

`edu-sheet-guard` giải quyết đúng 1 việc đó ngay trên máy của bạn:
- Đọc file trực tiếp trong **bộ nhớ tạm (RAM)** của trình duyệt.
- Tự động **che ký tự giữa** của mã định danh khi hiển thị cảnh báo.
- Đóng tab là bộ nhớ tự sạch — **không lưu, không gửi dữ liệu đi đâu**.

## Tính năng (Features)
- Kiểm tra đủ 5 cột chuẩn: `ma_hoc_vien`, `ho_ten`, `ngay_sinh`, `ma_dinh_danh`, `lop`.
- Bắt **trùng mã học viên** (`DUPLICATE_ID`).
- Bắt **ô trống bắt buộc** (`MISSING_VALUE`).
- Bắt **sai định dạng/giá trị ngày sinh** (`INVALID_DATE`, hỗ trợ `DD/MM/YYYY` và `YYYY-MM-DD`).
- Xuất lại **file CSV sạch** chỉ gồm các dòng hợp lệ.
- **Không cần backend, không cài thư viện ngoài** (zero dependencies).

## Chạy thử 3 bước (Quickstart)
1. Clone hoặc tải repo này về máy.
2. Mở thư mục bằng server tĩnh cục bộ (ví dụ `npx serve .` hoặc `python -m http.server 8080`).
3. Truy cập trình duyệt, bấm **"Chạy thử danh sách mẫu (15 học viên)"** hoặc kéo thả file `.csv` / `.tsv` của bạn.

## Chạy kiểm thử (Tests)
```bash
node --test validator.test.mjs
```

## Dữ liệu mẫu (Zero Real Data)
Tệp `sample_students.csv` chỉ chứa 15 dòng giả lập (`HV2027-xx`, `DEMO-ID-xxx`) với 4 lỗi cố ý để minh họa luồng rà soát. **Không chứa dữ liệu học viên thật.**

---

**Tác giả:** [Bùi Ngọc Thành](https://teca.ai.vn/thanh) · Giấy phép: [MIT](LICENSE)
