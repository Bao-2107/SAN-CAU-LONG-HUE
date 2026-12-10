# CHƯƠNG III: THIẾT KẾ, XÂY DỰNG VÀ TRIỂN KHAI HỆ THỐNG ĐẶT LỊCH VÀ QUẢN LÝ SÂN CẦU LÔNG TRỰC TUYẾN TẠI TRƯỜNG ĐẠI HỌC KINH TẾ HUẾ

---

## 3.1. THIẾT KẾ CƠ SỞ DỮ LIỆU

### 3.1.1. Sơ đồ lớp (Class Diagram)

Sơ đồ lớp của hệ thống quản lý và đặt sân cầu lông trực tuyến thể hiện cấu trúc tĩnh của hệ thống, bao gồm các thực thể dữ liệu chính, các thuộc tính, phương thức và các mối quan hệ kết tập, phụ thuộc giữa các lớp đối tượng.

```mermaid
classDiagram
    class User {
        +String id
        +String email
        +String passwordHash
        +String name
        +String phone
        +String role
        +Boolean isActive
        +DateTime lastLoginAt
        +login()
        +logout()
        +changePassword()
    }

    class Venue {
        +String id
        +String name
        +String address
        +String phone
        +String email
        +String openTime
        +String closeTime
        +String bankCode
        +String bankAccountNumber
        +String bankAccountName
        +Boolean isActive
        +getOperatingHours()
        +getCourts()
    }

    class VenueStaff {
        +String id
        +String userId
        +String venueId
        +String role
    }

    class Court {
        +String id
        +String venueId
        +String name
        +String surfaceType
        +String lightingType
        +String status
        +Decimal defaultPricePerHour
        +checkAvailability()
        +lockSlot()
    }

    class Customer {
        +String id
        +String phone
        +String fullName
        +String email
        +String studentId
        +String studentCardImage
        +String university
        +Boolean isStudentVerified
        +Int loyaltyPoints
        +verifyStudentEmail()
        +accumulatePoints()
    }

    class Booking {
        +String id
        +String venueId
        +String courtId
        +String customerId
        +DateTime date
        +String startTime
        +String endTime
        +Decimal totalPrice
        +String status
        +String checkInToken
        +DateTime checkedInAt
        +checkIn()
        +cancel()
    }

    class BookingRequest {
        +String id
        +String venueId
        +String courtId
        +String customerId
        +DateTime date
        +String startTime
        +String endTime
        +Decimal totalPrice
        +String status
        +String paymentMethod
        +String paymentStatus
        +Decimal paymentAmount
        +DateTime expiresAt
        +String cancellationRequestStatus
        +approve()
        +reject()
        +requestCancellation()
    }

    class Invoice {
        +String id
        +String invoiceNumber
        +String bookingId
        +String venueId
        +String customerId
        +Decimal totalAmount
        +Decimal discountAmount
        +Decimal finalAmount
        +String status
        +String paymentMethod
        +createInvoice()
        +printInvoice()
    }

    class InvoiceItem {
        +String id
        +String invoiceId
        +String productId
        +String serviceId
        +String name
        +Int quantity
        +Decimal unitPrice
        +Decimal totalPrice
    }

    class Product {
        +String id
        +String venueId
        +String name
        +String category
        +Decimal price
        +Int inventory
        +updateStock()
    }

    class Service {
        +String id
        +String venueId
        +String name
        +String category
        +Decimal price
        +Boolean isAvailable
    }

    class PricingRule {
        +String id
        +String venueId
        +String name
        +String daysOfWeek
        +String startTime
        +String endTime
        +Decimal priceMultiplier
        +Decimal fixedPricePerHour
        +Boolean isPeakHour
        +calculatePrice()
    }

    class MaintenanceClosure {
        +String id
        +String courtId
        +DateTime startDate
        +DateTime endDate
        +String startTime
        +String endTime
        +String reason
    }

    User "1" --> "*" VenueStaff : assigns
    Venue "1" --> "*" VenueStaff : employs
    Venue "1" --> "*" Court : contains
    Venue "1" --> "*" PricingRule : configures
    Court "1" --> "*" MaintenanceClosure : undergoes
    Customer "1" --> "*" Booking : creates
    Court "1" --> "*" Booking : booked_for
    Customer "1" --> "*" BookingRequest : requests
    Court "1" --> "*" BookingRequest : requested_for
    Booking "1" --> "0..1" Invoice : generates
    Invoice "1" --> "*" InvoiceItem : consists_of
    Product "1" --> "*" InvoiceItem : includes
    Service "1" --> "*" InvoiceItem : includes
```

---

### 3.1.2. Mô hình dữ liệu quan hệ (ERD)

Mô hình dữ liệu quan hệ (Entity Relationship Diagram - ERD) chi tiết hóa cách thức lưu trữ dữ liệu tại máy chủ CSDL, thể hiện rõ ràng các khóa chính (Primary Key - PK), khóa ngoại (Foreign Key - FK) và các quan hệ 1-N (One-to-Many), 1-1 (One-to-One):

```mermaid
erDiagram
    USERS ||--o{ VENUE_STAFF : "có quyền tại"
    VENUES ||--o{ VENUE_STAFF : "quản lý bởi"
    VENUES ||--o{ COURTS : "sở hữu"
    VENUES ||--o{ PRICING_RULES : "thiết lập giá"
    VENUES ||--o{ PRODUCTS : "bán sản phẩm"
    VENUES ||--o{ SERVICES : "cung cấp dịch vụ"
    COURTS ||--o{ MAINTENANCE_CLOSURES : "lịch đóng sân"
    
    CUSTOMERS ||--o{ BOOKING_REQUESTS : "gửi yêu cầu"
    COURTS ||--o{ BOOKING_REQUESTS : "được yêu cầu"
    
    CUSTOMERS ||--o{ BOOKINGS : "sở hữu lịch"
    COURTS ||--o{ BOOKINGS : "phục vụ"
    
    BOOKINGS ||--o| INVOICES : "kết chuyển"
    INVOICES ||--o{ INVOICE_ITEMS : "chi tiết hóa đơn"
    PRODUCTS ||--o{ INVOICE_ITEMS : "sản phẩm bán"
    SERVICES ||--o{ INVOICE_ITEMS : "dịch vụ thuê"
    
    CUSTOMERS ||--o{ POINTS_TRANSACTIONS : "tích/trừ điểm"
    VENUES ||--o{ VENUE_REVIEWS : "nhận đánh giá"
    CUSTOMERS ||--o{ VENUE_REVIEWS : "viết đánh giá"

    USERS {
        string id PK
        string email UK
        string passwordHash
        string name
        string role
        boolean isActive
    }

    CUSTOMERS {
        string id PK
        string phone UK
        string fullName
        string email UK
        boolean isStudentVerified
        int loyaltyPoints
    }

    VENUES {
        string id PK
        string name
        string address
        string phone
        string bankCode
        string bankAccountNumber
    }

    COURTS {
        string id PK
        string venueId FK
        string name
        string status
        decimal defaultPricePerHour
    }

    BOOKING_REQUESTS {
        string id PK
        string venueId FK
        string courtId FK
        string customerId FK
        date date
        string startTime
        string endTime
        string status
        string paymentMethod
        string paymentStatus
    }

    BOOKINGS {
        string id PK
        string venueId FK
        string courtId FK
        string customerId FK
        date date
        string startTime
        string endTime
        string status
        string checkInToken
    }

    INVOICES {
        string id PK
        string invoiceNumber UK
        string bookingId FK
        decimal totalAmount
        decimal finalAmount
        string paymentMethod
    }
```

---

### 3.1.3. Thiết kế cấu trúc các bảng dữ liệu

Toàn bộ hệ thống cơ sở dữ liệu được định nghĩa thông qua công cụ Prisma ORM. Cấu trúc chi tiết các bảng trọng tâm của hệ thống được thể hiện qua các bảng từ Bảng 3.1 đến Bảng 3.15 dưới đây theo đúng format chuẩn 5 cột của Khoa HTTTKT:

#### Bảng 3.1: Bảng dữ liệu người dùng nội bộ (users)
Lưu trữ thông tin tài khoản nhân sự hệ thống gồm Admin, Quản lý cơ sở và Nhân viên trực quầy.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã định danh duy nhất của tài khoản (cuid) |
| 2 | `email` | VARCHAR(191) | Duy nhất (UK), Không rỗng | Địa chỉ email đăng nhập hệ thống |
| 3 | `passwordHash` | VARCHAR(255) | Không rỗng | Mật khẩu truy cập đã mã hóa một chiều qua bcrypt |
| 4 | `name` | VARCHAR(100) | Không rỗng | Họ và tên của nhân viên / quản trị viên |
| 5 | `phone` | VARCHAR(20) | Có thể rỗng | Số điện thoại liên hệ cá nhân |
| 6 | `avatar` | VARCHAR(255) | Có thể rỗng | Đường dẫn ảnh đại diện nhân viên |
| 7 | `role` | VARCHAR(20) | Mặc định 'STAFF' | Vai trò phân quyền: `ADMIN`, `MANAGER`, `STAFF` |
| 8 | `isActive` | BOOLEAN | Mặc định TRUE | Trạng thái tài khoản (TRUE: Hoạt động, FALSE: Khóa) |
| 9 | `lastLoginAt` | DATETIME | Có thể rỗng | Thời điểm đăng nhập hệ thống gần nhất |
| 10 | `createdAt` | DATETIME | Mặc định NOW() | Thời điểm tạo tài khoản |
| 11 | `updatedAt` | DATETIME | Cập nhật tự động | Thời điểm cập nhật thông tin gần nhất |

#### Bảng 3.2: Bảng dữ liệu cơ sở sân cầu lông (venues)
Lưu trữ thông tin các chi nhánh cơ sở thể thao trong chuỗi (ví dụ: Cơ sở 1 - 99 Hồ Đắc Di, Cơ sở 2 - 123 Hùng Vương).

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã định danh cơ sở |
| 2 | `name` | VARCHAR(191) | Không rỗng | Tên cơ sở sân cầu lông |
| 3 | `address` | TEXT | Không rỗng | Địa chỉ thực tế của cơ sở |
| 4 | `phone` | VARCHAR(20) | Có thể rỗng | Số điện thoại hotline cơ sở |
| 5 | `email` | VARCHAR(100) | Có thể rỗng | Hộp thư điện tử liên hệ của cơ sở |
| 6 | `openTime` | VARCHAR(10) | Mặc định '06:00' | Giờ mở cửa hoạt động trong ngày |
| 7 | `closeTime` | VARCHAR(10) | Mặc định '23:00' | Giờ đóng cửa ngừng nhận khách trong ngày |
| 8 | `bankCode` | VARCHAR(20) | Có thể rỗng | Mã ngân hàng thụ hưởng (ví dụ: VCB, MB, TCB) |
| 9 | `bankAccountNumber`| VARCHAR(50) | Có thể rỗng | Số tài khoản ngân hàng nhận tiền cọc VietQR |
| 10 | `bankAccountName` | VARCHAR(100) | Có thể rỗng | Tên chủ tài khoản ngân hàng thụ hưởng |
| 11 | `isActive` | BOOLEAN | Mặc định TRUE | Cơ sở đang mở cửa hay tạm ngưng hoạt động |
| 12 | `createdAt` | DATETIME | Mặc định NOW() | Thời điểm tạo cơ sở |
| 13 | `updatedAt` | DATETIME | Cập nhật tự động | Thời điểm cập nhật cơ sở |

#### Bảng 3.3: Bảng phân công nhân sự cơ sở (venue_staff)
Bảng trung gian liên kết giữa nhân viên và cơ sở mà họ được quyền quản lý, vận hành.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã phân công |
| 2 | `userId` | VARCHAR(36) | Khóa ngoại (FK -> users.id) | Mã tài khoản nhân sự |
| 3 | `venueId` | VARCHAR(36) | Khóa ngoại (FK -> venues.id)| Mã cơ sở được phân công trực |
| 4 | `role` | VARCHAR(20) | Mặc định 'STAFF' | Vai trò tại cơ sở (MANAGER, STAFF) |
| 5 | `createdAt` | DATETIME | Mặc định NOW() | Thời điểm phân công |

#### Bảng 3.4: Bảng dữ liệu sân cầu lông (courts)
Lưu trữ danh sách các sân đấu thuộc từng cơ sở cụ thể.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã định danh duy nhất của sân |
| 2 | `venueId` | VARCHAR(36) | Khóa ngoại (FK -> venues.id) | Thuộc cơ sở nào |
| 3 | `name` | VARCHAR(100) | Không rỗng | Tên sân (Ví dụ: Sân 1, Sân 2, Sân VIP) |
| 4 | `surfaceType` | VARCHAR(50) | Có thể rỗng | Loại thảm sàn (Thảm PVC tiêu chuẩn BWF) |
| 5 | `lightingType` | VARCHAR(50) | Có thể rỗng | Hệ thống chiếu sáng (Dàn đèn LED chống chói) |
| 6 | `status` | VARCHAR(20) | Mặc định 'ACTIVE' | Trạng thái sân: ACTIVE, INACTIVE, MAINTENANCE |
| 7 | `defaultPricePerHour`| DECIMAL(10,2)| Không rỗng | Giá thuê tiêu chuẩn cho 1 giờ (VNĐ) |
| 8 | `createdAt` | DATETIME | Mặc định NOW() | Thời điểm tạo sân |
| 9 | `updatedAt` | DATETIME | Cập nhật tự động | Thời điểm cập nhật sân |

#### Bảng 3.5: Bảng dữ liệu khách hàng (customers)
Lưu trữ thông tin khách hàng, tình trạng xác thực sinh viên HCE và điểm thưởng tích lũy.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã khách hàng |
| 2 | `phone` | VARCHAR(20) | Duy nhất (UK), Không rỗng | Số điện thoại đăng nhập của khách |
| 3 | `passwordHash` | VARCHAR(255) | Có thể rỗng | Mật khẩu tài khoản (nếu đăng ký tài khoản) |
| 4 | `fullName` | VARCHAR(100) | Không rỗng | Họ và tên khách hàng |
| 5 | `email` | VARCHAR(100) | Duy nhất (UK), Có thể rỗng | Địa chỉ email nhận thông báo và xác thực |
| 6 | `isStudentVerified`| BOOLEAN | Mặc định FALSE | Đã xác thực sinh viên/cán bộ HCE thành công chưa |
| 7 | `studentId` | VARCHAR(50) | Có thể rỗng | Mã số sinh viên (MSSV) |
| 8 | `loyaltyPoints` | INT | Mặc định 0 | Điểm thưởng tích lũy hiện có |
| 9 | `isActive` | BOOLEAN | Mặc định TRUE | Trạng thái hoạt động của tài khoản khách |
| 10 | `createdAt` | DATETIME | Mặc định NOW() | Ngày tạo hồ sơ |
| 11 | `updatedAt` | DATETIME | Cập nhật tự động | Ngày cập nhật |

#### Bảng 3.6: Bảng yêu cầu đặt sân (booking_requests)
Bảng trung tâm lưu trữ thông tin khi khách đặt chỗ trực tuyến, giữ chỗ 15 phút và chờ thanh toán cọc.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã yêu cầu đặt chỗ |
| 2 | `venueId` | VARCHAR(36) | Khóa ngoại (FK -> venues.id) | Cơ sở được đặt |
| 3 | `courtId` | VARCHAR(36) | Khóa ngoại (FK -> courts.id) | Sân được đặt |
| 4 | `customerId` | VARCHAR(36) | Khóa ngoại (FK -> customers.id)| Khách hàng đặt sân |
| 5 | `date` | DATE | Không rỗng | Ngày chơi |
| 6 | `startTime` | VARCHAR(10) | Không rỗng | Giờ bắt đầu (Ví dụ: '17:00') |
| 7 | `endTime` | VARCHAR(10) | Không rỗng | Giờ kết thúc (Ví dụ: '19:00') |
| 8 | `totalPrice` | DECIMAL(10,2)| Không rỗng | Tổng tiền sân dự kiến |
| 9 | `discountAmount` | DECIMAL(10,2)| Mặc định 0 | Số tiền được giảm (Ưu đãi HCE 20% hoặc Voucher)|
| 10 | `status` | VARCHAR(20) | Mặc định 'PENDING' | Trạng thái: PENDING, APPROVED, REJECTED, CANCELLED |
| 11 | `paymentMethod` | VARCHAR(30) | Mặc định 'DEPOSIT_TRANSFER'| Phương thức cọc: VNPAY, DEPOSIT_TRANSFER |
| 12 | `paymentStatus` | VARCHAR(20) | Mặc định 'PENDING' | Trạng thái cọc: PENDING, PAID, FAILED |
| 13 | `paymentAmount` | DECIMAL(10,2)| Không rỗng | Số tiền cọc cần đóng |
| 14 | `expiresAt` | DATETIME | Có thể rỗng | Hạn chót 15 phút giữ chỗ (Slot Lock timeout) |
| 15 | `cancellationRequestStatus`| VARCHAR(20)| Có thể rỗng | Trạng thái xin hủy/đổi: PENDING, APPROVED, REJECTED|
| 16 | `cancellationRequestReason`| TEXT | Có thể rỗng | Lý do khách hàng xin hủy lịch hoặc đổi giờ |
| 17 | `createdAt` | DATETIME | Mặc định NOW() | Thời điểm gửi yêu cầu đặt |

#### Bảng 3.7: Bảng lịch đặt sân chính thức (bookings)
Lưu trữ các lượt đặt sân đã được duyệt, đang sử dụng hoặc đã hoàn thành phục vụ check-in.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã lịch đặt chính thức |
| 2 | `venueId` | VARCHAR(36) | Khóa ngoại (FK -> venues.id) | Thuộc cơ sở nào |
| 3 | `courtId` | VARCHAR(36) | Khóa ngoại (FK -> courts.id) | Sân thi đấu |
| 4 | `customerId` | VARCHAR(36) | Khóa ngoại (FK -> customers.id)| Khách hàng đặt sân |
| 5 | `date` | DATE | Không rỗng | Ngày thi đấu |
| 6 | `startTime` | VARCHAR(10) | Không rỗng | Khung giờ bắt đầu |
| 7 | `endTime` | VARCHAR(10) | Không rỗng | Khung giờ kết thúc |
| 8 | `totalPrice` | DECIMAL(10,2)| Không rỗng | Tổng tiền sân |
| 9 | `status` | VARCHAR(20) | Mặc định 'CONFIRMED'| Trạng thái: CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED, NO_SHOW |
| 10 | `checkInToken` | VARCHAR(64) | Duy nhất (UK), Có thể rỗng | Chuỗi mã hóa sinh mã QR Check-in |
| 11 | `checkedInAt` | DATETIME | Có thể rỗng | Thời điểm thực tế nhân viên quét mã Check-in |
| 12 | `createdAt` | DATETIME | Mặc định NOW() | Ngày khởi tạo lịch |

#### Bảng 3.8: Bảng hóa đơn thanh toán (invoices)
Lưu trữ hóa đơn tổng hợp tiền sân và sản phẩm bán kèm tại quầy lễ tân.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã hóa đơn nội bộ |
| 2 | `invoiceNumber` | VARCHAR(50) | Duy nhất (UK), Không rỗng | Mã số hóa đơn hiển thị (Ví dụ: 'INV-2026-001') |
| 3 | `bookingId` | VARCHAR(36) | Khóa ngoại (FK -> bookings.id)| Thuộc lượt đặt sân nào (1-1) |
| 4 | `venueId` | VARCHAR(36) | Khóa ngoại (FK -> venues.id) | Cơ sở xuất hóa đơn |
| 5 | `customerId` | VARCHAR(36) | Khóa ngoại (FK -> customers.id)| Khách hàng thanh toán |
| 6 | `totalAmount` | DECIMAL(10,2)| Không rỗng | Tổng tiền gốc (Tiền sân + Tiền hàng hóa) |
| 7 | `discountAmount` | DECIMAL(10,2)| Mặc định 0 | Tiền giảm trừ (Voucher / Điểm thưởng) |
| 8 | `finalAmount` | DECIMAL(10,2)| Không rỗng | Số tiền thực thu sau khi trừ cọc và giảm giá |
| 9 | `paymentMethod` | VARCHAR(30) | Có thể rỗng | Phương thức thu: CASH, BANK_TRANSFER, VNPAY |
| 10 | `status` | VARCHAR(20) | Mặc định 'PAID' | Trạng thái: DRAFT, PAID, CANCELLED, REFUNDED |
| 11 | `createdAt` | DATETIME | Mặc định NOW() | Thời điểm lập hóa đơn |

#### Bảng 3.9: Bảng chi tiết hóa đơn (invoice_items)
Lưu trữ danh sách các mặt hàng (nước giải khát, cầu lông, thuê vợt) phát sinh trong hóa đơn.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã dòng chi tiết hóa đơn |
| 2 | `invoiceId` | VARCHAR(36) | Khóa ngoại (FK -> invoices.id)| Thuộc hóa đơn nào |
| 3 | `productId` | VARCHAR(36) | Khóa ngoại (FK -> products.id)| Mã sản phẩm bán (nếu có) |
| 4 | `serviceId` | VARCHAR(36) | Khóa ngoại (FK -> services.id)| Mã dịch vụ thuê (nếu có) |
| 5 | `name` | VARCHAR(191) | Không rỗng | Tên mặt hàng (Nước Revive, Ống cầu Thành Công...)|
| 6 | `quantity` | INT | Mặc định 1 | Số lượng bán/thuê |
| 7 | `unitPrice` | DECIMAL(10,2)| Không rỗng | Đơn giá tại thời điểm bán |
| 8 | `totalPrice` | DECIMAL(10,2)| Không rỗng | Thành tiền (quantity * unitPrice) |

#### Bảng 3.10: Bảng sản phẩm kho hàng (products)
Quản lý các mặt hàng tồn kho bán lẻ tại quầy lễ tân sân cầu lông.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã sản phẩm |
| 2 | `venueId` | VARCHAR(36) | Khóa ngoại (FK -> venues.id) | Thuộc kho cơ sở nào |
| 3 | `name` | VARCHAR(191) | Không rỗng | Tên hàng hóa (Nước khoáng Aquafina, Cầu lông...) |
| 4 | `category` | VARCHAR(50) | Có thể rỗng | Danh mục: DRINK, SHUTTLECOCK, ACCESSORY |
| 5 | `barcode` | VARCHAR(50) | Có thể rỗng | Mã vạch sản phẩm phục vụ quét Barcode |
| 6 | `price` | DECIMAL(10,2)| Không rỗng | Giá bán niêm yết tại quầy |
| 7 | `inventory` | INT | Mặc định 0 | Số lượng hàng tồn kho thực tế |
| 8 | `isActive` | BOOLEAN | Mặc định TRUE | Sản phẩm đang kinh doanh hay ngừng bán |

#### Bảng 3.11: Bảng quy tắc bảng giá động (pricing_rules)
Thiết lập chính sách giá sân tự động theo khung giờ cao điểm, ngày thường và cuối tuần.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã quy tắc tính giá |
| 2 | `venueId` | VARCHAR(36) | Khóa ngoại (FK -> venues.id) | Áp dụng cho cơ sở nào |
| 3 | `name` | VARCHAR(100) | Không rỗng | Tên quy tắc (Ví dụ: Giờ vàng ngày thường, Cuối tuần)|
| 4 | `daysOfWeek` | VARCHAR(50) | Không rỗng | Mảng các ngày áp dụng [1,2,3,4,5] hoặc [0,6] |
| 5 | `startTime` | VARCHAR(10) | Không rỗng | Giờ bắt đầu áp dụng (Ví dụ: '16:00') |
| 6 | `endTime` | VARCHAR(10) | Không rỗng | Giờ kết thúc áp dụng (Ví dụ: '22:00') |
| 7 | `priceMultiplier`| DECIMAL(4,2) | Mặc định 1.00 | Hệ số nhân giá (Ví dụ: 1.25 tăng 25%) |
| 8 | `fixedPricePerHour`| DECIMAL(10,2)| Có thể rỗng | Đơn giá cố định thay thế giá chuẩn |
| 9 | `isPeakHour` | BOOLEAN | Mặc định FALSE | Đánh dấu có phải khung giờ cao điểm hay không |

#### Bảng 3.12: Bảng lịch đóng sân bảo trì (maintenance_closures)
Lập lịch đóng sân tạm thời khi có sự cố kỹ thuật sàn, lưới, dàn đèn.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã lịch bảo trì |
| 2 | `courtId` | VARCHAR(36) | Khóa ngoại (FK -> courts.id) | Sân bị đóng cửa bảo trì |
| 3 | `startDate` | DATE | Không rỗng | Ngày bắt đầu bảo trì |
| 4 | `endDate` | DATE | Không rỗng | Ngày kết thúc bảo trì |
| 5 | `startTime` | VARCHAR(10) | Không rỗng | Khung giờ bắt đầu đóng sân |
| 6 | `endTime` | VARCHAR(10) | Không rỗng | Khung giờ kết thúc bảo trì |
| 7 | `reason` | TEXT | Không rỗng | Lý do bảo trì (Bảo dưỡng đèn, thay lưới...) |

#### Bảng 3.13: Bảng mã xác thực OTP (otp_records)
Lưu trữ mã OTP gửi về Email trường `@hce.edu.vn` để xác thực sinh viên/cán bộ.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã bản ghi OTP |
| 2 | `email` | VARCHAR(191) | Không rỗng | Email trường nhận mã xác thực |
| 3 | `otp` | VARCHAR(10) | Không rỗng | Mã số OTP 6 chữ số ngẫu nhiên |
| 4 | `type` | VARCHAR(30) | Mặc định 'STUDENT_VERIFICATION' | Mục đích: XÁC THỰC SINH VIÊN / QUÊN MẬT KHẨU |
| 5 | `expiresAt` | DATETIME | Không rỗng | Thời điểm hết hạn của mã (sau 5 phút) |
| 6 | `isUsed` | BOOLEAN | Mặc định FALSE | Đã được sử dụng thành công chưa |

#### Bảng 3.14: Bảng giao dịch điểm thưởng (points_transactions)
Lưu trữ lịch sử cộng điểm khi chơi xong và trừ điểm khi đổi tiền trên hóa đơn.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã giao dịch điểm |
| 2 | `customerId` | VARCHAR(36) | Khóa ngoại (FK -> customers.id)| Thuộc khách hàng nào |
| 3 | `bookingId` | VARCHAR(36) | Có thể rỗng | Gắn với lượt đặt sân nào |
| 4 | `points` | INT | Không rỗng | Số điểm biến động (+ điểm thưởng, - điểm đổi tiền)|
| 5 | `type` | VARCHAR(20) | Không rỗng | Loại: EARNED (Tích điểm), REDEEMED (Đổi điểm) |
| 6 | `description` | TEXT | Có thể rỗng | Diễn giải chi tiết giao dịch |
| 7 | `createdAt` | DATETIME | Mặc định NOW() | Thời điểm giao dịch |

#### Bảng 3.15: Bảng đánh giá chất lượng sân (venue_reviews)
Lưu trữ phản hồi, nhận xét và số sao đánh giá sau mỗi ca chơi hoàn tất.

| STT | Thuộc tính (Column) | Kiểu dữ liệu | Ràng buộc | Mô tả giải thích |
|:---:|:---|:---|:---|:---|
| 1 | `id` | VARCHAR(36) | Khóa chính (PK), Không rỗng | Mã đánh giá |
| 2 | `venueId` | VARCHAR(36) | Khóa ngoại (FK -> venues.id) | Cơ sở được nhận đánh giá |
| 3 | `bookingId` | VARCHAR(36) | Duy nhất (UK), Có thể rỗng | Xác thực đánh giá đúng từ lượt chơi đã hoàn thành |
| 4 | `customerName` | VARCHAR(100) | Không rỗng | Tên người viết nhận xét |
| 5 | `rating` | INT | Không rỗng | Điểm đánh giá (từ 1 đến 5 sao) |
| 6 | `content` | TEXT | Không rỗng | Nội dung cảm nhận của khách |
| 7 | `status` | VARCHAR(20) | Mặc định 'PENDING' | Trạng thái duyệt: PENDING, APPROVED, REJECTED |
| 8 | `createdAt` | DATETIME | Mặc định NOW() | Thời điểm gửi đánh giá |

---

## 3.2. THIẾT KẾ GIAO DIỆN HỆ THỐNG (UI/UX)

Hệ thống được thiết kế theo xu hướng hiện đại, chuẩn hóa trải nghiệm người dùng trên cả nền tảng Web quản trị (Admin Portal), Cổng thông tin khách hàng (Customer Web Portal) và ứng dụng di động **Zalo Mini App**.

### 3.2.1. Giao diện Cổng khách hàng (Customer Portal Web & Zalo Mini App)

1. **Giao diện Trang chủ và Lựa chọn sân:**
   - **Mô tả:** Hiển thị thông tin tổng quan về Cụm sân cầu lông Nhà thi đấu Trường Đại học Kinh tế Huế, hình ảnh cơ sở vật chất, hệ thống đèn chiếu sáng, tiện ích bãi đỗ xe và bảng giá chuẩn.
   - **Thành phần chức năng:** Thanh tìm kiếm cơ sở nhanh, xem thông tin 4 sân đấu, các nút bấm dẫn đến trang đặt lịch nhanh và cửa sổ kích hoạt Trợ lý ảo AI.

2. **Giao diện Tra cứu sân trống dạng dòng thời gian (Timeline Calendar):**
   - **Mô tả:** Cung cấp góc nhìn trực quan theo lưới thời gian từ 05:00 sáng đến 23:00 đêm cho cả 4 sân đấu.
   - **Thành phần chức năng:** Các ô khung giờ được mã hóa màu sắc rõ ràng (Màu xanh: Sân đang trống; Màu đỏ: Đã có người đặt; Màu cam: Đang được giữ chỗ tạm thời; Màu xám: Đang bảo trì). Khách hàng chỉ cần click chuột để chọn khung giờ mong muốn.

3. **Giao diện Modal Xác thực Sinh viên / Cán bộ HCE:**
   - **Mô tả:** Cho phép sinh viên và giảng viên nhập địa chỉ Email đuôi `@hce.edu.vn`.
   - **Thành phần chức năng:** Nút "Gửi mã OTP", ô nhập mã xác thực 6 số có đồng hồ đếm ngược 5 phút. Khi xác thực thành công, màn hình hiển thị huy hiệu xác thực và thông báo tự động giảm 20% cho toàn bộ đơn đặt sân.

4. **Giao diện Thanh toán cọc trực tuyến qua VNPay và VietQR:**
   - **Mô tả:** Hiển thị chi tiết bảng kê số tiền thuê sân, số tiền được giảm theo ưu đãi HCE, và số tiền đặt cọc cần thanh toán (30% - 50%).
   - **Thành phần chức năng:** Lựa chọn phương thức thanh toán cổng VNPay (chuyển hướng bảo mật) hoặc hiển thị mã VietQR động chứa chính xác số tiền và mã đơn để khách quét bằng ứng dụng ngân hàng bất kỳ. Đồng hồ đếm ngược 15 phút (Slot Lock) nhắc nhở thời gian giữ chỗ.

5. **Giao diện Phiếu đặt sân điện tử kèm Mã QR Check-in:**
   - **Mô tả:** Sau khi thanh toán thành công, hệ thống hiển thị phiếu xác nhận điện tử.
   - **Thành phần chức năng:** Thông tin chi tiết sân, ngày giờ, số tiền đã cọc, và **Mã QR Code động** dùng để quét Check-in tại quầy khi đến sân. Khách hàng có thể chụp màn hình hoặc nhận vé qua Email.

6. **Giao diện Hộp thoại Trợ lý ảo AI (Gemini Assistant):**
   - **Mô tả:** Cửa sổ chat nổi ở góc phải màn hình, tích hợp mô hình ngôn ngữ lớn Google Gemini.
   - **Thành phần chức năng:** Người dùng có thể gõ câu hỏi tự nhiên như: *"Tối nay tầm 18h còn sân nào trống không?"*, Trợ lý AI sẽ lập tức tra cứu CSDL theo thời gian thực và trả lời kèm liên kết đặt sân nhanh.

---

### 3.2.2. Giao diện Vận hành tại quầy dành cho Nhân viên (Staff Portal)

1. **Giao diện Quét mã QR Check-in (Check-in Scanner):**
   - **Mô tả:** Sử dụng trực tiếp camera trên máy tính bảng hoặc máy quét mã vạch chuyên dụng tại quầy lễ tân nhà thi đấu.
   - **Thành phần chức năng:** Khung camera nhận diện mã QR tự động. Khi khách đưa mã trên điện thoại vào, hệ thống phát âm thanh bíp, đối soát mã đơn, hiển thị tên khách, giờ chơi và tự động đổi trạng thái sân sang "Đang diễn ra" (IN_PROGRESS).

2. **Giao diện Bán hàng POS và Dịch vụ phụ trợ:**
   - **Mô tả:** Phục vụ bán lẻ nước khoáng, nước giải khát, cầu lông và cho thuê vợt.
   - **Thành phần chức năng:** Danh mục sản phẩm trực quan dạng thẻ có hình ảnh và giá tiền. Hỗ trợ tìm kiếm theo tên hoặc quét mã vạch Barcode sản phẩm để thêm vào giỏ hàng của sân đang thi đấu.

3. **Giao diện Lập hóa đơn và In hóa đơn thanh toán (Print Invoice):**
   - **Mô tả:** Màn hình thanh toán tổng kết khi khách kết thúc giờ chơi.
   - **Thành phần chức năng:** Tự động tổng hợp tiền giờ sân thực tế, cộng dồn tiền nước uống/phụ kiện phát sinh, trừ đi số tiền cọc ban đầu. Hỗ trợ thu tiền mặt hoặc bấm tạo mã VietQR thu tiền còn lại. Nút "In hóa đơn" tự động gọi lệnh in phiếu nhiệt kích thước 80mm giao cho khách hàng.

---

### 3.2.3. Giao diện Quản lý cơ sở dành cho Quản lý (Manager Portal)

1. **Bảng điều khiển tổng quan (Dashboard):**
   - **Mô tả:** Giám sát toàn diện tình hình cụm sân trong ca trực.
   - **Thành phần chức năng:** Các thẻ thống kê số lượt khách trong ngày, tỷ lệ lấp đầy sân hiện tại, danh sách các sân đang có người chơi kèm thời gian đếm ngược còn lại của ca chơi.

2. **Giao diện Phê duyệt Yêu cầu Đặt sân và Xử lý Đổi/Hủy lịch:**
   - **Mô tả:** Nơi tiếp nhận và xử lý các đơn đặt cọc và yêu cầu thay đổi từ khách hàng.
   - **Thành phần chức năng:** Bảng danh sách đơn PENDING, nút bấm "Phê duyệt" hoặc "Từ chối". Đối với đơn xin đổi lịch hoặc hủy sân, màn hình hiển thị lý do khách gửi kèm số tiền cọc đề xuất hoàn lại để Quản lý quyết định.

3. **Giao diện Quản lý Đóng sân bảo trì:**
   - **Mô tả:** Chủ động khóa sân đột xuất để phục vụ công tác kỹ thuật.
   - **Thành phần chức năng:** Form chọn sân, khoảng ngày và giờ cần đóng cửa, nhập lý do (Sửa đèn, thay lưới). Hệ thống lập tức cập nhật trạng thái sân sang MAINTENANCE trên toàn hệ thống đặt của khách.

4. **Giao diện Quản lý Nhập/Xuất kho hàng hóa:**
   - **Mô tả:** Kiểm soát số lượng hàng tồn kho quầy dịch vụ.
   - **Thành phần chức năng:** Xem số lượng tồn kho từng loại nước uống, ống cầu lông; thực hiện tạo phiếu nhập kho và điều chỉnh số lượng tồn.

---

### 3.2.4. Giao diện Quản trị hệ thống dành cho Quản trị viên (Admin Portal)

1. **Giao diện Quản lý Cụm cơ sở và Sân bãi:**
   - **Mô tả:** Quản lý mở rộng chuỗi sân (Cơ sở 1, Cơ sở 2) và thiết lập danh sách sân.
   - **Thành phần chức năng:** Thêm mới cơ sở, cấu hình tọa độ Google Maps, hotline, thông tin tài khoản ngân hàng thụ hưởng (VietQR) và cấu hình thông số kỹ thuật từng sân.

2. **Giao diện Thiết lập Bảng giá động (Pricing Rules):**
   - **Mô tả:** Cấu hình chính sách giá thuê sân linh hoạt.
   - **Thành phần chức năng:** Thiết lập khung giờ cao điểm (Peak hours), khung giờ thường (Off-peak hours), giá ngày thường từ thứ 2 đến thứ 6, giá ngày thứ 7 và Chủ nhật, giá các ngày nghỉ lễ.

3. **Giao diện Quản lý Nhân sự và Phân quyền:**
   - **Mô tả:** Quản lý tài khoản cán bộ nhân viên toàn hệ thống.
   - **Thành phần chức năng:** Tạo tài khoản nhân viên mới, phân công cơ sở trực, gán vai trò (`ADMIN`, `MANAGER`, `STAFF`), nút khóa hoặc kích hoạt tài khoản. Hiển thị ma trận phân quyền chi tiết.

4. **Giao diện Báo cáo tài chính và Thống kê chuyên sâu:**
   - **Mô tả:** Trung tâm số liệu kinh doanh của hệ thống sân.
   - **Thành phần chức năng:** Biểu đồ đường thể hiện xu hướng doanh thu theo tháng/năm, biểu đồ tròn phân tích tỷ trọng doanh thu (tiền sân, tiền nước uống, tiền dịch vụ), biểu đồ nhiệt (Heatmap) thể hiện khung giờ đông khách nhất. Nút bấm "Xuất Excel" cho phép tải toàn bộ sổ sách tài chính về máy tính.

---

## 3.3. XÂY DỰNG VÀ TRIỂN KHAI HỆ THỐNG

### 3.3.1. Cấu trúc mã nguồn theo kiến trúc Monorepo

Hệ thống được tổ chức theo mô hình **Monorepo** hiện đại, tách biệt rõ ràng các tầng ứng dụng nhưng chia sẻ chung cấu hình, giúp tối ưu hóa quy trình bảo trì và phát triển:

```
quan-ly-san-cau-long/
├── apps/
│   ├── backend/               # Ứng dụng Máy chủ (Node.js, Express, TypeScript, Prisma)
│   │   ├── prisma/            # Schema CSDL (schema.prisma, migrations, seed)
│   │   └── src/
│   │       ├── config/        # Cấu hình môi trường, CSDL, JWT, Email SMTP
│   │       ├── middleware/    # Middleware xác thực (auth.ts), bắt lỗi (error.ts)
│   │       ├── routes/        # Định tuyến RESTful API (booking, venue, invoice...)
│   │       ├── services/      # Tầng nghiệp vụ xử lý logic (booking, staff, chatbot...)
│   │       └── index.ts       # Điểm khởi chạy máy chủ Express
│   ├── frontend/              # Ứng dụng Web Quản trị & Cổng khách hàng (React 18, Vite)
│   │   └── src/
│   │       ├── components/    # Thành phần giao diện dùng chung (layout, modal, POS...)
│   │       ├── pages/         # Các trang chức năng (Dashboard, Calendar, Invoices...)
│   │       ├── services/      # Lớp gọi API qua Axios
│   │       ├── stores/        # Quản lý trạng thái toàn cục (Zustand)
│   │       └── App.tsx        # Định tuyến giao diện & Bộ lọc phân quyền (RoleGuard)
│   └── zalo-app/              # Ứng dụng Zalo Mini App (React, ZMP SDK)
│       └── src/
│           ├── pages/         # Màn hình đặt sân, lịch sử, chat AI trên Zalo
│           └── app.ts         # Khởi tạo Zalo Mini App SDK
├── docker/                    # Cấu hình đóng gói Docker và Web server Nginx
├── docs/                      # Tài liệu phân tích thiết kế hệ thống
├── package.json               # Cấu hình workspace Monorepo
└── README.md                  # Hướng dẫn cài đặt và vận hành hệ thống
```

---

### 3.3.2. Thiết lập cấu trúc biến môi trường (.env)

Hệ thống sử dụng các tệp cấu hình biến môi trường riêng biệt để bảo mật thông tin máy chủ và các khóa bí mật kết nối bên thứ ba:

#### Cấu hình Backend (`apps/backend/.env`):
```properties
# Cổng dịch vụ máy chủ và môi trường
PORT=3000
NODE_ENV=development

# Kết nối Cơ sở dữ liệu (Prisma ORM)
DATABASE_URL="file:./prisma/dev.db"

# Bảo mật JSON Web Token (JWT)
JWT_SECRET=super_secret_jwt_key_badminton_hce_2026
JWT_EXPIRES_IN=1d
REFRESH_TOKEN_EXPIRES_IN=7d

# Cổng thanh toán quốc gia VNPay Sandbox
VNP_TMN_CODE=TESTCODE01
VNP_HASH_SECRET=SECRETKEYVNPAY512HASH
VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_RETURN_URL=http://localhost:5173/portal/payment/vnpay-callback

# Cấu hình Email SMTP (Gửi OTP & Phiếu đặt sân)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=badminton.hce@gmail.com
SMTP_PASS=app_password_smtp_gmail

# Trợ lý ảo AI Google Gemini
GEMINI_API_KEY=AIzaSyBxxxxxx_Google_Gemini_Flash_Key
```

#### Cấu hình Frontend (`apps/frontend/.env`):
```properties
VITE_API_URL=http://localhost:3000/api
VITE_APP_TITLE="Hệ thống Quản lý Sân Cầu Lông ĐH Kinh tế Huế"
```

---

### 3.3.3. Thuật toán giải quyết xung đột lịch đặt sân (Slot Lock Transaction)

Để đảm bảo tính nhất quán dữ liệu và loại trừ tuyệt đối nguy cơ trùng lịch (Double Booking), hệ thống áp dụng cơ chế khóa phân tán trong một Transaction cơ sở dữ liệu:

```typescript
// Trích đoạn thuật toán kiểm tra xung đột và khóa giữ chỗ tạm thời (Slot Lock)
// trong apps/backend/src/services/booking-request.service.ts

export async function createBookingRequestWithLock(data: CreateBookingInput) {
    return await prisma.$transaction(async (tx) => {
        // Bước 1: Kiểm tra xem sân có đang đóng bảo trì trong khung giờ này không
        const isUnderMaintenance = await tx.maintenanceClosure.findFirst({
            where: {
                courtId: data.courtId,
                startDate: { lte: data.date },
                endDate: { gte: data.date },
                startTime: { lte: data.endTime },
                endTime: { gte: data.startTime }
            }
        });
        if (isUnderMaintenance) {
            throw new AppError(400, "Sân đang trong thời gian bảo trì, vui lòng chọn sân khác");
        }

        // Bước 2: Kiểm tra lịch chính thức đã được xác nhận (Booking)
        const conflictingBooking = await tx.booking.findFirst({
            where: {
                courtId: data.courtId,
                date: data.date,
                status: { in: ['CONFIRMED', 'IN_PROGRESS'] },
                startTime: { lt: data.endTime },
                endTime: { gt: data.startTime }
            }
        });
        if (conflictingBooking) {
            throw new AppError(400, "Khung giờ này đã có người đặt, vui lòng chọn khung giờ khác");
        }

        // Bước 3: Kiểm tra yêu cầu giữ chỗ tạm thời đang còn hạn 15 phút (Slot Lock)
        const activeHoldingRequest = await tx.bookingRequest.findFirst({
            where: {
                courtId: data.courtId,
                date: data.date,
                status: 'PENDING',
                expiresAt: { gt: new Date() }, // Chưa hết hạn 15 phút
                startTime: { lt: data.endTime },
                endTime: { gt: data.startTime }
            }
        });
        if (activeHoldingRequest) {
            throw new AppError(400, "Khung giờ này đang có người khác thực hiện thanh toán giữ chỗ");
        }

        // Bước 4: Tạo phiên giữ chỗ tạm thời với thời gian hết hạn sau 15 phút
        const lockExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 phút
        const newRequest = await tx.bookingRequest.create({
            data: {
                venueId: data.venueId,
                courtId: data.courtId,
                customerId: data.customerId,
                date: data.date,
                startTime: data.startTime,
                endTime: data.endTime,
                totalPrice: data.totalPrice,
                status: 'PENDING',
                paymentStatus: 'PENDING',
                paymentAmount: data.depositAmount,
                expiresAt: lockExpiresAt
            }
        });

        return newRequest;
    });
}
```

---

### 3.3.4. Triển khai tác vụ nền tự động (Background Scheduler)

Để hệ thống tự vận hành mà không cần sự can thiệp thủ công của con người, hệ thống thiết lập tác vụ nền chạy ngầm định kỳ mỗi 60 giây (`node-cron`):
- **Tự động giải phóng sân:** Quét các bản ghi `BookingRequest` ở trạng thái `PENDING` có `expiresAt < new Date()` để cập nhật thành `CANCELLED`, lập tức mở khóa sân cho người khác đặt.
- **Tự động ghi nhận khách vắng mặt (No-show):** Quét các đơn đặt `Booking` đã quá 30 phút so với giờ bắt đầu mà khách chưa thực hiện quét mã QR Check-in để chuyển sang trạng thái `NO_SHOW`, gửi email thông báo nhắc nhở và phạt điểm uy tín tài khoản.

---
*Tài liệu Chương III được thiết kế và biên soạn bám sát 100% cấu trúc quy chuẩn Khóa luận tốt nghiệp của Khoa Hệ thống Thông tin Kinh tế - Trường Đại học Kinh tế, Đại học Huế.*
