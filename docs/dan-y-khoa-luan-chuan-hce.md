# DÀN Ý VÀ DANH MỤC TÀI LIỆU KHÓA LUẬN TỐT NGHIỆP
## ĐỀ TÀI: PHÁT TRIỂN HỆ THỐNG ĐẶT LỊCH VÀ QUẢN LÝ SÂN CẦU LÔNG TRỰC TUYẾN TẠI TRƯỜNG ĐẠI HỌC KINH TẾ HUẾ SỬ DỤNG NODEJS VÀ REACTJS
**Format chuẩn Khoa Hệ thống Thông tin Kinh tế - Trường Đại học Kinh tế, Đại học Huế**

---

### TỔNG QUAN KẾT CẤU TOÀN BỘ KHÓA LUẬN (3 CHƯƠNG)

* **PHẦN MỞ ĐẦU:**
  - Bìa chính, Bìa phụ, Lời cam đoan, Lời cảm ơn, Tóm lược khóa luận cuối khóa.
  - Mục lục, Danh mục chữ viết tắt, Danh mục bảng, Danh mục hình ảnh.
  - Lý do chọn đề tài, Mục tiêu nghiên cứu (Mục tiêu chung, Mục tiêu cụ thể).
  - Đối tượng và phạm vi nghiên cứu (Nội dung, Thời gian, Không gian).
  - Phương pháp nghiên cứu (Thu thập thông tin, Phân tích & thiết kế hướng đối tượng, Kiểm thử API Postman, Xây dựng mã nguồn Node.js/ReactJS/Prisma/TypeScript).
  - Một số nghiên cứu liên quan.
  - Kết cấu của khóa luận.

---

### PHẦN NỘI DUNG:

#### CHƯƠNG I: CƠ SỞ LÝ LUẬN VÀ TỔNG QUAN VỀ HỆ THỐNG ĐẶT LỊCH VÀ QUẢN LÝ SÂN THỂ THAO TRỰC TUYẾN
* **1.1. Mô hình phát triển hệ thống thông tin:**
  - Tổng quan chung, Mục đích, Mục tiêu, Cách thức.
  - Vòng đời phát triển hệ thống thông tin (SDLC) theo mô hình lặp/xoắn ốc.
  - Những yếu tố quyết định sự thành công của dự án công nghệ.
* **1.2. Tổng quan về hệ thống đặt lịch thể thao trực tuyến:**
  - Khái niệm hệ thống đặt sân thể thao trực tuyến.
  - Lợi ích của hệ thống đối với người chơi thể thao / sinh viên.
  - Lợi ích của hệ thống đối với ban quản lý sân và nhà trường.
  - Các thông tin cơ bản: Client-side, Admin/Staff-side, CSDL và Cổng thanh toán.
  - Xu hướng chuyển đổi số trong quản lý thể thao: Tích hợp AI tư vấn, Check-in mã QR không chạm, Mini App trên mạng xã hội Zalo.
* **1.3. Các công nghệ và công cụ sử dụng trong hệ thống:**
  - Ngôn ngữ lập trình TypeScript (Ưu điểm kiểu tĩnh, an toàn thời gian biên dịch).
  - Thư viện ReactJS và công cụ đóng gói Vite (Virtual DOM, Component-based, SPA).
  - Nền tảng Node.js và Framework Express.js (Event-driven, Non-blocking I/O).
  - Công cụ ORM Prisma (Khái niệm ORM, Type-safe database client, Schema-driven, Migrations).
  - Hệ quản trị cơ sở dữ liệu SQLite (phát triển) và PostgreSQL/MySQL (triển khai sản xuất).
  - Kiến trúc RESTful API (Resource, HTTP Methods GET/POST/PUT/PATCH/DELETE, Status Code, JWT Authentication).
  - Cổng thanh toán trực tuyến VNPay và Chuyển khoản ngân hàng tự động Napas247 (VietQR).
  - Tích hợp Trí tuệ nhân tạo Trợ lý ảo AI Google Gemini API.
  - Zalo Mini App (ZMP SDK) – Xu hướng ứng dụng tích hợp không cần cài đặt.
  - Công cụ thử nghiệm API Postman và Quản trị CSDL (DBeaver / Navicat / Prisma Studio).

---

#### CHƯƠNG II: KHẢO SÁT VÀ PHÂN TÍCH BÀI TOÁN PHÁT TRIỂN HỆ THỐNG ĐẶT LỊCH VÀ QUẢN LÝ SÂN CẦU LÔNG TRỰC TUYẾN TẠI TRƯỜNG ĐẠI HỌC KINH TẾ HUẾ
*(Đã hoàn thiện chi tiết tại file `docs/chuong-2-phan-tich-thiet-ke.md`)*
* **2.1. Phân tích các hệ thống đặt sân thể thao hiện có:**
  - 2.1.1. Giới thiệu các nền tảng đặt sân thể thao (Alo Sân, Sân Cầu Lông, Vstation).
  - 2.1.2. So sánh ưu điểm và hạn chế của các hệ thống hiện có.
  - 2.1.3. Bài học kinh nghiệm và định hướng cho đề tài tại HCE.
* **2.2. Khảo sát thực trạng đặt sân tại Trường Đại học Kinh tế Huế:**
  - 2.2.1. Giới thiệu cụm sân cầu lông nhà thi đấu ĐH Kinh tế Huế.
  - 2.2.2. Quy trình đặt lịch, thu tiền cọc và vận hành thực tế hiện nay (ghi sổ, nhắn Zalo thủ công).
  - 2.2.3. Những bất cập cần giải quyết (trùng sân, khách bỏ cọc, khó khăn cho sinh viên tiếp cận ưu đãi).
* **2.3. Bài toán phát triển hệ thống:**
  - 2.3.1. Mô tả bài toán theo 5 nhóm người dùng (Admin, Manager, Staff, Customer, Guest).
  - 2.3.2. Xác định yêu cầu hệ thống (Yêu cầu chức năng 7 phân hệ, Yêu cầu phi chức năng).
* **2.4. Phân tích và mô hình hóa hệ thống (UML chuẩn HCE):**
  - 2.4.1. Bảng xác định các tác nhân (Actors) kèm hình vẽ và mô tả.
  - 2.4.2. Biểu đồ Use Case tổng quát và 7 biểu đồ phân hệ con kèm Bảng đặc tả từng ca (Đặc tả đặt sân & thanh toán cọc, Duyệt đổi/hủy lịch, Check-in QR & POS).
  - 2.4.3. Biểu đồ hoạt động (Activity Diagram): Đặt sân & Slot lock 15p, Xác thực OTP email sinh viên HCE -20%, Check-in QR & Lập hóa đơn POS, Đổi/hủy lịch và hoàn cọc.
  - 2.4.4. Biểu đồ tuần tự (Sequence Diagram) chuẩn phân vùng Client - Server: Đăng nhập JWT, Đặt lịch & VNPay/VietQR IPN, Duyệt đơn cấp vé QR, Chatbot AI Gemini, Lập hóa đơn POS.

---

#### CHƯƠNG III: THIẾT KẾ, XÂY DỰNG VÀ TRIỂN KHAI HỆ THỐNG
* **3.1. Thiết kế cơ sở dữ liệu:**
  - 3.1.1. Sơ đồ lớp (Class Diagram) tổng thể các thực thể.
  - 3.1.2. Mô hình dữ liệu quan hệ (ERD).
  - 3.1.3. Thiết kế cấu trúc các bảng dữ liệu chi tiết (Gồm 5 cột chuẩn HCE: STT, Thuộc tính, Kiểu dữ liệu, Ràng buộc, Mô tả):
    - Bảng `User` (Tài khoản nội bộ: Admin, Manager, Staff).
    - Bảng `Customer` (Tài khoản khách hàng, trường `isStudentVerified`, điểm thưởng).
    - Bảng `Venue` & `Court` (Cơ sở, số sân, loại thảm, tài khoản ngân hàng VietQR).
    - Bảng `PricingRule` (Bảng giá động theo khung giờ cao điểm/thường, ngày lễ/cuối tuần).
    - Bảng `BookingRequest` & `Booking` (Yêu cầu đặt sân, trạng thái cọc, mã check-in token, yêu cầu đổi/hủy).
    - Bảng `Invoice` & `InvoiceItem` (Hóa đơn tiền sân + sản phẩm nước uống/vợt thuê tại quầy).
    - Bảng `Product` & `Service` (Danh mục kho hàng bán tại quầy POS).
    - Bảng `Voucher` & `PointsTransaction` (Khuyến mãi và giao dịch tích/trừ điểm).
    - Bảng `MaintenanceClosure` (Lịch đóng sân bảo trì).
    - Bảng `ExploreContent` & `VenueReview` (Tin tức khám phá và Đánh giá sao).
* **3.2. Thiết kế giao diện (UI/UX) theo từng phân hệ:**
  - 3.2.1. Giao diện Cổng khách hàng (Portal Web & Zalo Mini App):
    - Trang chủ khám phá, tra cứu lịch trống theo dòng thời gian (Timeline Calendar).
    - Modal xác thực mã OTP qua Email sinh viên `@hce.edu.vn` nhận huy hiệu ưu đãi 20%.
    - Trang thanh toán tiền cọc qua cổng VNPay và quét mã VietQR tự động.
    - Trang chi tiết phiếu đặt sân có mã QR Code phục vụ Check-in tại quầy.
    - Cửa sổ Trợ lý ảo AI Gemini tư vấn tự động 24/7.
  - 3.2.2. Giao diện Vận hành & Lễ tân (Dành cho Staff):
    - Màn hình quét mã QR Check-in khách vào sân bằng camera/máy quét.
    - Màn hình bán hàng quầy POS (nước giải khát, cầu lông, thuê vợt).
    - Màn hình lập hóa đơn tổng hợp, thu tiền còn lại và in phiếu nhiệt.
  - 3.2.3. Giao diện Quản lý cơ sở (Dành cho Manager):
    - Bảng điều khiển (Dashboard) giám sát trạng thái sân theo thời gian thực.
    - Trang duyệt/từ chối đơn đặt cọc, xử lý đơn xin dời ca / hủy lịch.
    - Trang lập lịch đóng sân bảo trì sự cố.
    - Trang quản lý xuất nhập tồn kho hàng hóa.
  - 3.2.4. Giao diện Quản trị hệ thống (Dành cho Admin):
    - Quản lý danh mục cơ sở, danh sách sân, thiết lập bảng giá động.
    - Quản lý phân quyền tài khoản nhân sự (Admin, Manager, Staff).
    - Cấu hình mã voucher, duyệt ưu đãi sinh viên HCE.
    - Báo cáo doanh thu chi tiết và nút xuất file Excel.
* **3.3. Xây dựng và Triển khai hệ thống:**
  - 3.3.1. Cấu trúc mã nguồn Monorepo (`apps/backend`, `apps/frontend`, `apps/zalo-app`).
  - 3.3.2. Thiết lập biến môi trường `.env` Backend & Frontend.
  - 3.3.3. Thuật toán giải quyết xung đột lịch đặt sân (Slot Lock Transaction & Scheduler tự động giải phóng sân).
  - 3.3.4. Cấu hình triển khai hệ thống (Docker, Nginx chuyển tiếp API và phục vụ SPA).

---

#### PHẦN KẾT LUẬN:
* **Kết quả đạt được:**
  - Xây dựng thành công hệ thống đặt sân thể thao đa nền tảng hiện đại (Web & Zalo Mini App).
  - Tin học hóa 100% quy trình từ tra cứu, đặt cọc VNPay/VietQR, check-in QR đến thanh toán POS.
  - Ứng dụng thành công AI Google Gemini vào tư vấn thực tế.
  - Chính sách ưu đãi đặc thù cho Sinh viên/Cán bộ Đại học Kinh tế Huế hoạt động ổn định và chính xác.
* **Hạn chế:**
  - Chưa tích hợp hệ thống phần cứng IoT bật/tắt rơ-le đèn sân tự động khi Check-in.
  - Cần mở rộng thêm tính năng tìm bạn ghép trận đấu giao lưu cầu lông.
* **Hướng phát triển:**
  - Tích hợp điều khiển phần cứng IoT qua giao thức MQTT.
  - Phát triển tính năng tổ chức giải đấu, bốc thăm chia bảng tự động cho Hội thao sinh viên trường.

---
*Tài liệu này được biên soạn bám sát 100% theo mẫu Khóa luận tốt nghiệp của Khoa Hệ thống Thông tin Kinh tế - Trường Đại học Kinh tế Huế.*
