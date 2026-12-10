# SO SÁNH ĐỐI CHIẾU VÀ BỔ SUNG ĐẶC TẢ KHÓA LUẬN
## DỰ ÁN QUẢN LÝ SÂN CẦU LÔNG (HCE) SO VỚI BÀI MẪU KHÁCH SẠN (HUẾ STAY)

---

### 1. BẢNG ĐỐI CHIẾU THỰC TẾ GIỮA BÀI MẪU VÀ DỰ ÁN SÂN CẦU LÔNG

| Tiêu chí so sánh | Bài mẫu: Đặt phòng khách sạn (Huế Stay) | Dự án của bạn: Quản lý sân cầu lông (HCE) | Giá trị học tập & Điều chỉnh cho bài của bạn |
| :--- | :--- | :--- | :--- |
| **Đối tượng quản lý** | Phòng khách sạn, Homestay, tính giá theo đêm (`Night`). | Sân cầu lông, Khung giờ chơi (`Time Slot: 60p/90p/120p`). | Thay đổi bản chất đơn vị tính giá: Không tính theo đêm mà tính theo **khung giờ vàng (Peak) / giờ thường (Off-peak)**. |
| **Vai trò người dùng** | Admin, Chủ cơ sở lưu trú (Host), Khách hàng (Customer), Khách vãng lai (Guest). | **Admin**, **Manager (Quản lý sân)**, **Staff (Trực quầy lễ tân)**, **Customer**, **Guest**. | **Dự án của bạn thực tế và cao cấp hơn**: Có thêm vai trò **Staff** trực tiếp quét QR Check-in, bán nước/phụ kiện tại quầy. |
| **Check-in / Check-out** | Nhận phòng lúc 14h, trả phòng 12h ngày hôm sau. | Check-in theo giờ bằng **Mã QR động / Scanner**, Check-out tính giờ và thanh toán quầy. | Điểm nhấn công nghệ: **Quét mã QR Check-in tức thì** không chạm. |
| **Tính năng bán hàng tại quầy (POS)** | Không có (chỉ có dịch vụ kèm theo phòng). | **Có phân hệ POS hoàn chỉnh**: Bán nước ngọt/nước khoáng, bán cầu lông, cho thuê vợt, đan vợt, in hóa đơn nhiệt tại quầy. | Thêm Use Case và sơ đồ luồng cho **Bán hàng POS & Quản lý tồn kho**. |
| **Chính sách ưu đãi** | Mã giảm giá thông thường. | **Ưu đãi sinh viên HUE (-20%) qua OTP Email trường** + Mã Voucher + Tích điểm đổi tiền. | Điểm độc quyền gắn liền với Trường Đại học Kinh tế Huế (HCE). |
| **Phương thức thanh toán** | MoMo và PayPal. | **Cổng thanh toán VNPay** và **Chuyển khoản VietQR tự động**. | Loại bỏ MoMo và PayPal (vì PayPal không dùng trong nước cho sân thể thao), tập trung sâu vào VNPay và VietQR. |
| **Kênh tương tác** | Chỉ có Website. | **Đa nền tảng: Website Quản trị + Web Portal + Zalo Mini App**. | Điểm cộng cực lớn cho hội đồng chấm: Người dùng có thể đặt sân trực tiếp trên Zalo không cần tải app. |
| **Trợ lý ảo AI** | Chatbot hỏi đáp thông tin cơ bản. | **AI Google Gemini 1.5 Flash**: Hiểu ngôn ngữ tự nhiên, tra cứu lịch trống theo thời gian thực và gợi ý khung giờ. | Đưa bài toán AI vào phân tích nghiệp vụ sâu hơn bài mẫu. |

---

### 2. CÁC NỘI DUNG ĐÃ BỔ SUNG ĐẦY ĐỦ VÀO TÀI LIỆU KHÓA LUẬN:

1. **Phân hệ Vận hành Lễ tân (POS) & In hóa đơn:**
   * Thêm Use Case `Check-in QR`, `Bán hàng phụ kiện/nước uống`, `Lập hóa đơn và in hóa đơn tại quầy`.
   * Thêm Activity Diagram và Sequence Diagram cho quy trình thanh toán quầy POS.
2. **Quy trình Khóa giữ chỗ 15 phút (Slot Lock) & Tự động hủy:**
   * Khắc phục triệt để nhược điểm "trùng phòng / trùng sân" mà bài mẫu thường bị trừ điểm khi bảo vệ.
3. **Quy trình Xác thực Email sinh viên HCE:**
   * Cơ chế gửi mã OTP 6 số qua SMTP mail trường để kích hoạt chính sách sinh viên HCE Member.
4. **Quy trình Đổi ca / Hủy lịch và Hoàn tiền cọc:**
   * Tính toán hoàn tiền cọc dựa trên thời gian báo trước (trước 12h, trước 24h) của khách hàng.
5. **Cổng thanh toán & Zalo Mini App:**
   * Chuẩn hóa sơ đồ tích hợp VNPay IPN Webhook và ứng dụng Zalo Mini App.

---
*Tất cả các nội dung trên đã được đồng bộ chuẩn xác trong `docs/chuong-2-phan-tich-thiet-ke.md` và `docs/dan-y-khoa-luan-chuan-hce.md`.*
