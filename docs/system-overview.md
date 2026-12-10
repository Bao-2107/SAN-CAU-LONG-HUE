# Biểu đồ tổng quát hệ thống

## Kiến trúc

```mermaid
flowchart LR
    admin["Quản trị viên / Nhân viên"]
    customer["Khách hàng"]

    subgraph clients["Ứng dụng giao diện"]
        web["Web quản lý và cổng đặt sân<br/>React · TypeScript · Vite"]
        zaloApp["Zalo Mini App<br/>React · ZMP SDK"]
    end

    admin --> web
    customer --> web
    customer --> zaloApp

    subgraph backend["Backend đơn khối · Node.js · Express · TypeScript"]
        middleware["HTTP middleware<br/>CORS · Helmet · xác thực JWT"]
        routes["REST API /api<br/>auth · venues/courts · bookings<br/>customers/staff · invoices<br/>products/services · reports<br/>reviews/content · payments"]
        services["Service nghiệp vụ<br/>đặt sân · tính giá · hóa đơn<br/>khách hàng · báo cáo · thông báo"]
        prisma["Prisma ORM"]
        scheduler["Tác vụ nền mỗi phút<br/>hết hạn yêu cầu đặt sân<br/>đánh dấu khách vắng · thông báo"]

        middleware --> routes --> services --> prisma
        scheduler --> services
    end

    web -->|"REST /api · access/refresh token"| middleware
    zaloApp -->|"REST /api · URL cấu hình VITE_API_URL"| middleware

    prisma --> db[("Cơ sở dữ liệu<br/>SQLite mặc định trong schema.prisma<br/>có schema PostgreSQL riêng")]

    services <--> payment["VNPay"]
    payment -->|"callback thanh toán"| routes
    services --> gemini["Google Gemini<br/>chatbot"]
    services --> zaloOA["Zalo OpenAPI<br/>thông báo"]
    services --> email["SMTP<br/>email / OTP"]
```

## Luồng nghiệp vụ chính

```mermaid
flowchart LR
    A["Khách chọn cơ sở,<br/>sân và khung giờ"] --> B["API kiểm tra lịch,<br/>giá và tạo yêu cầu"]
    B --> C["Khách thanh toán<br/>qua VNPay"]
    C --> D["Nhân viên xác nhận<br/>và vận hành lịch đặt"]
    D --> E["Check-in / Check-out"]
    E --> F["Tạo hóa đơn<br/>kèm sản phẩm, dịch vụ"]
    F --> G["Báo cáo doanh thu<br/>và hoạt động"]
```

## Các miền dữ liệu

- **Tài khoản và phân quyền:** người dùng, nhân viên theo cơ sở, refresh token, OTP.
- **Cơ sở và vận hành:** cơ sở, sân, giờ hoạt động, bảng giá, lịch đóng/bảo trì.
- **Đặt sân và khách hàng:** khách hàng, yêu cầu đặt sân, lịch đặt định kỳ, yêu thích.
- **Bán hàng:** dịch vụ, sản phẩm, hóa đơn và chi tiết hóa đơn, voucher, điểm thành viên.
- **Chăm sóc khách hàng:** đánh giá cơ sở, nội dung khám phá, thông báo và chatbot.

## Ghi chú triển khai

- Web quản lý và cổng đặt sân cho khách cùng nằm trong `apps/frontend`; Mini App nằm trong `apps/zalo-app`.
- Backend là một ứng dụng Express, chia theo route và service; không phải các microservice độc lập.
- Cấu hình Prisma mặc định (`schema.prisma`) dùng SQLite. Repository cũng có schema PostgreSQL; cấu hình schema và `DATABASE_URL` cần khớp khi triển khai bằng PostgreSQL.
- Docker/Nginx là phương án triển khai tùy chọn; Nginx có cấu hình phục vụ SPA và chuyển tiếp `/api` tới backend.
