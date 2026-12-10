# Phân tích hệ thống quản lý sân cầu lông

Phân tích này áp dụng bố cục của bài tham khảo (mô tả bài toán, tác nhân, yêu
cầu chức năng, dữ liệu và yêu cầu phi chức năng), nhưng chỉ giữ các nghiệp vụ
phù hợp với mã nguồn dự án.

## 1. Mô tả bài toán

Hệ thống hỗ trợ quản lý hoạt động của cơ sở sân cầu lông: thông tin cơ sở và
sân, giờ hoạt động, bảng giá, lịch đặt, khách hàng, check-in/check-out, hóa đơn,
sản phẩm/dịch vụ và báo cáo. Khách hàng có thể tìm hiểu cơ sở, gửi yêu cầu đặt
sân qua cổng web hoặc Zalo Mini App, theo dõi yêu cầu và sử dụng các phương thức
thanh toán được hỗ trợ.

Web quản lý và cổng đặt sân được triển khai trong `apps/frontend`; Zalo Mini App
nằm trong `apps/zalo-app`. Hai giao diện gọi chung REST API trong
`apps/backend`.

## 2. Tác nhân của hệ thống

### 2.1. Khách chưa đăng nhập

- Xem cổng thông tin cơ sở và nội dung giới thiệu.
- Xem thông tin sân, lịch khả dụng và đánh giá công khai.
- Bắt đầu gửi yêu cầu đặt sân; một số luồng yêu cầu thông tin số điện thoại.
- Truy cập các chức năng khách hàng được cung cấp trên Zalo Mini App.

### 2.2. Khách hàng

- Đăng ký/đăng nhập cổng khách hàng và quản lý thông tin tài khoản.
- Gửi yêu cầu đặt sân, chọn khung giờ, phương thức thanh toán và các lựa chọn
  liên quan như sản phẩm/dịch vụ, voucher hoặc điểm thành viên nếu đủ điều kiện.
- Xem lịch sử, gửi yêu cầu hủy hoặc đổi lịch và đánh giá cơ sở theo điều kiện
  của hệ thống.
- Sử dụng cổng web hoặc Mini App; lịch sử đặt sân trên Mini App được mô tả là
  dành cho khách đã đăng nhập.

### 2.3. Nhân viên

- Theo dõi lịch đặt và hỗ trợ vận hành lịch tại cơ sở.
- Thực hiện các nghiệp vụ tại quầy như quản lý khách hàng, hóa đơn, sản phẩm,
  dịch vụ và check-in/check-out theo quyền được cấp.

### 2.4. Quản lý cơ sở

- Theo dõi và xử lý yêu cầu đặt sân, đánh giá và hoạt động của cơ sở.
- Quản lý các nghiệp vụ vận hành theo quyền `MANAGER`.

### 2.5. Quản trị viên và quản trị viên cấp cao

- Quản lý cơ sở, sân, nhân viên, bảng giá, cấu hình và nội dung hệ thống.
- Theo dõi báo cáo, hóa đơn, lịch đặt và dữ liệu vận hành theo quyền.
- Phân quyền được thể hiện qua các vai trò `SUPER_ADMIN`, `ADMIN`,
  `MANAGER`, `STAFF`.

### 2.6. Dịch vụ bên ngoài

- VNPay xử lý thanh toán trực tuyến, trả kết quả về backend.
- SMTP phục vụ email/OTP; Zalo OpenAPI phục vụ thông báo; Google Gemini được
  dùng cho chức năng chatbot.

> Mã nguồn không định nghĩa vai trò riêng tên “chủ sân”; chức năng quản lý cơ
> sở hiện gắn với tài khoản quản trị/manager và quyền của nhân viên tại cơ sở.

## 3. Yêu cầu chức năng

### 3.1. Tài khoản và phân quyền

- Đăng nhập cho nhân viên/quản trị và đăng nhập riêng cho khách hàng.
- Quản lý access token, refresh token, đăng ký/khôi phục tài khoản và OTP theo
  các luồng được hỗ trợ.
- Giới hạn các màn hình quản trị theo vai trò.

### 3.2. Quản lý cơ sở và sân

- Tạo/cập nhật cơ sở, sân, giờ hoạt động và tình trạng hoạt động.
- Thiết lập bảng giá theo khung giờ và ngày.
- Kiểm tra lịch khả dụng, tránh nhận lịch không phù hợp giờ hoạt động, sân hoặc
  thời gian đã được sử dụng.
- Quản lý lịch đóng sân/bảo trì.

### 3.3. Đặt sân

- Khách gửi yêu cầu đặt sân qua cổng web hoặc Mini App.
- Hệ thống kiểm tra cơ sở, sân, khung giờ, giá và thông tin đặt trước khi ghi
  nhận yêu cầu.
- Nhân viên/quản lý xem và cập nhật trạng thái yêu cầu.
- Hỗ trợ yêu cầu hủy hoặc đổi lịch và quy trình quản lý xem xét yêu cầu.
- Hỗ trợ đặt định kỳ, check-in bằng mã/QR và ghi nhận khách vắng theo các luồng
  hiện có.

### 3.4. Thanh toán và hóa đơn

- Hỗ trợ chuyển khoản đặt cọc và VNPay theo cấu hình của cơ sở/hệ thống.
- Tiếp nhận kết quả thanh toán từ callback và cập nhật trạng thái liên quan.
- Tạo hóa đơn, chi tiết hóa đơn và ghi nhận sản phẩm/dịch vụ.
- Áp dụng voucher và điểm thành viên theo điều kiện nghiệp vụ.

### 3.5. Khách hàng và chăm sóc khách hàng

- Quản lý hồ sơ và lịch sử khách hàng.
- Quản lý đánh giá, cơ sở/sân yêu thích và điểm thành viên.
- Cung cấp nội dung khám phá, chatbot và thông báo qua các tích hợp hiện có.

### 3.6. Báo cáo và xuất dữ liệu

- Tổng hợp hoạt động đặt sân, hóa đơn và doanh thu.
- Hỗ trợ xuất dữ liệu theo các chức năng của hệ thống.

## 4. Yêu cầu dữ liệu

Các nhóm dữ liệu chính trong Prisma schema gồm:

- **Tài khoản:** `User`, `RefreshToken`, `VenueStaff`, các bản ghi OTP.
- **Cơ sở và vận hành:** `Venue`, `Court`, `OperatingHour`, `PricingRule`,
  `MaintenanceClosure`.
- **Khách hàng và đặt sân:** `Customer`, `Booking`, `BookingRequest`,
  thông tin yêu cầu hủy/đổi lịch và dữ liệu khách hàng yêu thích.
- **Bán hàng:** `Invoice`, `InvoiceItem`, `Product`, `Service`, `Voucher`,
  `PointsTransaction`.
- **Nội dung/chăm sóc:** `VenueReview`, `ExploreContent`,
  `EmailNotification`.

Quan hệ giữa các nhóm dữ liệu cần bảo đảm truy vết được cơ sở, sân, khách hàng,
lịch đặt, hóa đơn và giao dịch phát sinh.

## 5. Yêu cầu phi chức năng

- **Bảo mật:** xác thực token, phân quyền theo vai trò, băm mật khẩu, cấu hình
  CORS và Helmet. Không nên diễn đạt là “bảo mật tuyệt đối”; cần kiểm thử quyền
  truy cập và các luồng dữ liệu khách hàng.
- **Tính nhất quán:** cập nhật trạng thái đặt sân, thanh toán, điểm và hóa đơn
  cần giữ dữ liệu liên quan đồng bộ; một số nghiệp vụ sử dụng transaction.
- **Độ tin cậy:** backend có tác vụ định kỳ xử lý yêu cầu chuyển khoản hết hạn,
  khách vắng và thông báo đến hạn.
- **Hiệu năng:** một số API hỗ trợ lọc/phân trang; cần đo trên dữ liệu thực tế
  trước khi đặt mục tiêu thời gian phản hồi.
- **Khả năng bảo trì:** frontend, backend và Mini App được tách thành các
  workspace; backend chia route và service nghiệp vụ.
- **Khả năng triển khai:** schema mặc định dùng SQLite; repository có schema
  PostgreSQL riêng. Cần bảo đảm schema Prisma, client được generate và
  `DATABASE_URL` đồng nhất với môi trường triển khai.
- **Trải nghiệm sử dụng:** giao diện web quản trị, cổng khách hàng và Mini App
  phục vụ các nhóm người dùng khác nhau; cần kiểm thử khả dụng trên thiết bị
  desktop và điện thoại.

## 6. Khác biệt so với bài tham khảo

- Đối tượng quản lý là **cơ sở, sân và khung giờ**, không phải cơ sở lưu trú,
  phòng và số đêm.
- Vai trò quản lý cơ sở được thể hiện qua `MANAGER`/nhân viên, không có actor
  riêng “chủ cơ sở” như trong bài Huế Stay.
- Đặt sân có lịch khả dụng, giờ mở cửa, giá theo khung giờ, đặt cọc, check-in,
  check-out và khách vắng.
- Các phương thức thanh toán thể hiện trong dự án là chuyển khoản đặt cọc và
  VNPay; không nên đưa PayPal từ bài mẫu vào yêu cầu của dự án.
- Nghiệp vụ riêng của bài mẫu như duyệt phòng lưu trú, video TikTok và phòng
  thảo luận không thuộc phạm vi hiện thấy trong hệ thống sân.

## 7. Điểm cần thống nhất trước khi hoàn thiện báo cáo

README nêu lịch sử đặt sân trên Mini App yêu cầu khách đăng nhập, nhưng endpoint
`GET /booking-requests/public/my-requests` trong
`apps/backend/src/routes/booking-request.routes.ts` còn có nhánh tra cứu theo số
điện thoại. Cần xác nhận chính sách nghiệp vụ mong muốn rồi đồng bộ mô tả tài
liệu, giao diện và API.

Ngoài biểu đồ kiến trúc tổng quát đã có, bộ biểu đồ phù hợp với phần phân tích
này là:

1. **Use-case tổng quát:** khách, nhân viên, quản lý, quản trị viên và cổng
   thanh toán.
2. **Activity đặt sân:** chọn sân/giờ → kiểm tra khả dụng/giá → gửi yêu cầu →
   thanh toán/xác nhận → vận hành lịch.
3. **ERD:** cơ sở, sân, khách hàng, yêu cầu đặt sân, lịch đặt, hóa đơn và các
   bảng liên quan.
