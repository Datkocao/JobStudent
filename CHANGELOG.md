# Changelog

Mọi thay đổi đáng chú ý của JobStudent ghi ở đây.
Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), đánh phiên bản theo [SemVer](https://semver.org/lang/vi/).

## Cách ghi (đọc trước khi sửa file)

1. Trước khi push / mở pull request, thêm dòng của bạn vào mục `## [Unreleased]` trên cùng.
2. Chọn đúng nhóm: `Added` (tính năng mới), `Changed` (đổi hành vi), `Fixed` (sửa lỗi), `Removed` (bỏ), `Docs` (tài liệu).
3. Mỗi dòng bắt đầu bằng `- `, viết cái người dùng thấy được (không phải tên file), thêm `(#PR)` nếu có, cuối dòng ghi tên bạn.
4. Không sửa/xoá các mục đã phát hành bên dưới.
5. Khi cả nhóm chốt release: đổi `## [Unreleased]` thành `## [x.y.z] - YYYY-MM-DD`, rồi tạo lại mục `## [Unreleased]` rỗng ở trên.

Mẫu copy-paste:

```md
## [Unreleased]

### Added
- Mô tả tính năng mới (#PR) — @tenthanhvien
```

## [Unreleased]

### Added
- Logo SVG thương hiệu JobStudent (mũ cử nhân kết hợp cặp công sở) cho sidebar, đăng nhập, đăng ký, trang xác nhận email và favicon.
- Hiệu ứng chuyển trang mượt khi đổi route, chuyển màu mượt khi gạt sáng/tối, stagger entrance cho danh sách việc làm/đơn ứng tuyển và micro-interaction trên card/nút/menu (tôn trọng `prefers-reduced-motion`).
- Xác nhận sinh viên bằng email trường, xác nhận doanh nghiệp, trang admin, gửi kèm thẻ SV/CCCD (#11) — @datkocao
- Chế độ sáng/tối: nút chuyển ở header, đăng nhập, đăng ký; nhớ lựa chọn, mặc định theo hệ thống (#10) — @datkocao
- Quên mật khẩu ở trang đăng nhập: gửi email đặt lại mật khẩu — @datkocao
- Hình thức bán thời gian / toàn thời gian khi đăng tin và trong bộ lọc — @datkocao
- Chọn xã, phường khi đăng tin; lương phải từ mức tối thiểu vùng (Nghị định 399/2026) — @datkocao
- Nút chuyển VI/EN ở trang đăng nhập và đăng ký; dùng chung component `LangToggle` cho header.
- Ghi chú hướng dẫn i18n vi/en cho cả nhóm (`docs/i18n.md`).
- Tìm kiếm, lọc việc làm và nhập CV; đánh số đỏ đơn mới trên menu; đóng tin tuyển dụng.

### Changed
- Nâng cấp giao diện các màn hình mới từ PR #11 (Xác thực sinh viên, Xác thực doanh nghiệp, Trang quản trị Admin, Xác nhận email, chọn loại nhà tuyển dụng khi đăng ký).
- Làm mới toàn bộ giao diện theo thiết kế Figma `JobStudent — UI Design` (font Be Vietnam Pro, hệ thống token màu/bo góc/bóng đổ, card & badge trạng thái, layout responsive cho Desktop & Mobile).
- Lọc lương theo khoảng từ – đến (tính theo giờ hoặc tháng theo hình thức) — @datkocao
- CV bắt buộc thêm ngày sinh, địa chỉ, kỹ năng và ít nhất một trường học — @datkocao
- Chuyển toàn bộ chữ trên giao diện sang `@ngx-translate/core` (vi/en), dữ liệu Firestore vẫn lưu tiếng Việt và chỉ dịch nhãn hiển thị.
- Tách template và style của từng component ra `.html` / `.css`; mỗi component nằm trong thư mục riêng, riêng `applications/` chia `applicant-list/`, `my-applications/`.

### Fixed
- Đồng bộ dark mode (viền banner trạng thái, `theme-color` trình duyệt mobile), căn đều nút `ThemeToggle` / `LangToggle`, thay chữ bị lặp ở banner Trang chủ & màn hình Đăng nhập, cập nhật `docs/i18n.md` (395 key).
- Merge `origin/main` (`them nhan huy don cv`) và bổ sung đủ bản dịch vi/en cho các màn hình, dialog, toast mới.
- Đổi mật khẩu: sửa lại ô mật khẩu mới thì ô nhập lại được kiểm tra lại, không còn đổi sang mật khẩu chưa xác nhận — @datkocao
- Thông báo ở trang Tài khoản hiện đúng trạng thái đơn và đổi theo ngôn ngữ VI/EN — @datkocao
- Trang đăng ký nhà tuyển dụng không còn hiện mã khóa ở ô liên hệ công ty; phần xem CV và "CV của tôi" đổi theo ngôn ngữ VI/EN — @datkocao

## [0.1.0] - 2026-12-20

### Added
- Đăng ký, đăng nhập, phân quyền sinh viên / nhà tuyển dụng.
- Trang chủ, danh sách và chi tiết việc làm.
- Đăng tin cho nhà tuyển dụng.
