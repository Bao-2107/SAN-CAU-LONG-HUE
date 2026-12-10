# CHƯƠNG II: KHẢO SÁT VÀ PHÂN TÍCH BÀI TOÁN PHÁT TRIỂN HỆ THỐNG ĐẶT LỊCH VÀ QUẢN LÝ SÂN CẦU LÔNG TRỰC TUYẾN TẠI TRƯỜNG ĐẠI HỌC KINH TẾ HUẾ

---

## 2.1. PHÂN TÍCH CÁC HỆ THỐNG ĐẶT SÂN THỂ THAO TRỰC TUYẾN HIỆN CÓ

### 2.1.1. Giới thiệu một số nền tảng đặt sân phổ biến hiện nay

Trong bối cảnh phong trào tập luyện thể dục thể thao, đặc biệt là bộ môn cầu lông và pickleball bùng nổ mạnh mẽ tại Việt Nam trong những năm gần đây, nhu cầu số hóa quy trình quản lý sân bãi và kết nối người chơi ngày càng trở nên cấp thiết. Trên thị trường hiện nay đã xuất hiện một số nền tảng hỗ trợ đặt sân và quản lý câu lạc bộ thể thao tiêu biểu:

1. **Nền tảng Alo Sân (Alosan.vn):**
   - **Giới thiệu:** Là một trong những nền tảng kết nối trực tuyến giữa chủ sân thể thao (bóng đá, cầu lông, tennis, pickleball) và cộng đồng người chơi. Nền tảng cung cấp ứng dụng di động cho cả hai hệ điều hành Android và iOS cùng giao diện web.
   - **Tính năng chính:** Cho phép người dùng tìm kiếm cụm sân theo bán kính khu vực địa lý, xem thông tin số lượng sân, bảng giá niêm yết theo khung giờ, thực hiện đặt sân trực tuyến và thanh toán qua cổng trung gian hoặc chuyển khoản ngân hàng. Về phía chủ sân, hệ thống cung cấp giao diện quản lý lịch trống, quản lý danh sách đặt sân và thống kê doanh thu cơ bản.

2. **Nền tảng Sân Cầu Lông (Sancaulong.com / BadmitonHub):**
   - **Giới thiệu:** Nền tảng chuyên biệt hóa sâu cho bộ môn cầu lông, tập trung chủ yếu vào các đô thị lớn như Hà Nội, TP. Hồ Chí Minh và Đà Nẵng.
   - **Tính năng chính:** Hệ thống cung cấp thông tin chi tiết về từng sân (loại thảm trải sân tiêu chuẩn BWF, hệ thống đèn chống chói, dịch vụ tiện ích như bãi đỗ xe, phòng tắm nóng lạnh, cho thuê vợt). Người chơi có thể tra cứu lịch khả dụng theo dạng lưới thời gian và đặt cọc giữ chỗ. Đồng thời, nền tảng tích hợp tính năng kết nối câu lạc bộ, cho phép tìm nhóm giao lưu (ghép kèo) và tổ chức các giải đấu phong trào.

3. **Hệ thống phần mềm quản lý sân thể thao Vstation:**
   - **Giới thiệu:** Là giải pháp phần mềm dịch vụ (SaaS) tập trung vào công tác quản lý vận hành chuyên nghiệp tại các trung tâm thể dục thể thao quy mô vừa và lớn.
   - **Tính năng chính:** Cung cấp giải pháp quản lý bán hàng tại quầy (POS), quản lý kho nước uống, phụ kiện thể thao, quản lý lịch đặt cố định hàng tháng cho các cơ quan, đoàn thể và tích hợp thiết bị phần cứng kiểm soát ra vào (Turnstile) hoặc rơ-le tự động bật/tắt dàn đèn chiếu sáng theo đúng khung giờ khách đặt.

---

### 2.1.2. So sánh ưu điểm và hạn chế của các hệ thống hiện có

Dựa trên quá trình khảo sát thực tế và trải nghiệm các giải pháp hiện hành, bảng so sánh dưới đây tổng hợp các ưu điểm nổi bật cùng những hạn chế còn tồn tại:

**Bảng 2.1: So sánh ưu điểm và hạn chế của các hệ thống đặt sân hiện có**

| Tiêu chí so sánh | Nền tảng Alo Sân | Nền tảng Sân Cầu Lông | Phần mềm Vstation |
| :--- | :--- | :--- | :--- |
| **Giao diện & Trải nghiệm (UI/UX)** | - **Ưu điểm:** Giao diện trực quan, hỗ trợ bản đồ định vị GPS tìm sân gần nhất.<br/>- **Hạn chế:** Tốc độ tải dữ liệu lịch trống còn chậm trong khung giờ cao điểm; nhiều quảng cáo tích hợp gây rối mắt. | - **Ưu điểm:** Thiết kế hiện đại, thông tin sân chi tiết, phân loại thảm rõ ràng.<br/>- **Hạn chế:** Chưa tối ưu hóa tốt cho người dùng trên trình duyệt di động nếu không cài ứng dụng native. | - **Ưu điểm:** Giao diện quản trị quầy (POS) nhanh gọn, thiết kế dạng bảng lưới dòng thời gian (Timeline) dễ theo dõi.<br/>- **Hạn chế:** Không có cổng đặt sân công khai dành cho khách lẻ tự phục vụ. |
| **Cơ chế đặt lịch & Xử lý trùng sân** | - Cho phép đặt theo khung giờ 60 phút.<br/>- **Hạn chế:** Chưa có cơ chế khóa giữ chỗ tạm thời (Slot Lock), dễ phát sinh xung đột khi hai người cùng đặt một sân tại cùng một thời điểm. | - Hỗ trợ đặt lịch linh hoạt (đơn lẻ hoặc định kỳ hàng tuần).<br/>- **Hạn chế:** Quy trình xác nhận đơn vẫn phụ thuộc nhiều vào việc chủ sân gọi điện hoặc nhắn tin thủ công. | - Quản lý lịch chặt chẽ, hỗ trợ kiểm soát qua phần cứng IoT rơ-le đèn.<br/>- **Hạn chế:** Chi phí bản quyền và đầu tư thiết bị ban đầu rất cao, không phù hợp quy mô vừa và nhỏ. |
| **Hình thức thanh toán** | Tích hợp một số ví điện tử và chuyển khoản ngân hàng thủ công. | Chủ yếu yêu cầu chuyển khoản cọc và gửi ảnh chụp màn hình ủy nhiệm chi để chủ sân đối soát. | Hỗ trợ thanh toán tiền mặt tại quầy và quét mã QR ngân hàng tĩnh. |
| **Khả năng tùy biến theo đối tượng** | Áp dụng giá chung cho mọi đối tượng khách hàng, không hỗ trợ định danh đặc thù. | Có mã giảm giá chung theo sự kiện, chưa có phân hệ tích điểm thành viên sâu. | Phân nhóm khách hàng cơ bản (vãng lai, hội viên tháng), không hỗ trợ xác thực học đường. |
| **Hỗ trợ công nghệ mới (AI / Mini App)** | Chưa tích hợp Trợ lý ảo AI; chưa có phiên bản Mini App trên Zalo. | Chưa ứng dụng AI; chỉ tương tác qua khung chat cơ bản với quản trị viên. | Chưa ứng dụng AI trong chăm sóc khách hàng. |

---

### 2.1.3. Bài học kinh nghiệm và định hướng cho đề tài

Từ kết quả phân tích các giải pháp trên thị trường, đề tài rút ra những bài học kinh nghiệm cốt lõi để định hướng xây dựng hệ thống mới:

1. **Trải nghiệm người dùng phải tinh gọn và đa nền tảng:**
   Người chơi thể thao thường có thói quen tìm sân và đặt lịch nhanh chóng trên điện thoại thông minh. Do đó, bên cạnh phiên bản Web chuẩn Responsive, việc tích hợp **Zalo Mini App** là một bước đột phá chiến lược: tận dụng hệ sinh thái hơn 75 triệu người dùng của Zalo, khách hàng có thể đặt sân ngay trên Zalo mà không phải tải thêm ứng dụng tốn bộ nhớ điện thoại.
2. **Loại trừ tuyệt đối nguy cơ xung đột lịch đặt (Double Booking):**
   Hệ thống phải có thuật toán khóa giữ chỗ tạm thời (**Slot Lock trong 15 phút**) ngay khi khách hàng chọn giờ và tiến hành thanh toán, kết hợp cùng **Tác vụ nền tự động (Scheduler Worker)** giải phóng sân nếu khách bỏ dở thanh toán. Điều này đảm bảo tính toàn vẹn và độ tin cậy tuyệt đối của hệ thống.
3. **Quy trình Check-in không chạm (Touchless Check-in):**
   Thay vì phải đọc tên hoặc số điện thoại để nhân viên tra cứu sổ sách mất thời gian, hệ thống tự động sinh **Mã QR Code độc nhất** cho mỗi phiếu đặt sân. Khách đến sân chỉ cần quét mã tại quầy lễ tân để nhận sân ngay tức thì trong vòng 2 giây.
4. **Tích hợp thanh toán trực tuyến tự động và chuẩn hóa:**
   Tích hợp trực tiếp **Cổng thanh toán quốc gia VNPay** (hỗ trợ ATM nội địa, thẻ quốc tế và VNPay-QR) kết hợp với **Chuyển khoản VietQR tự động**. Hệ thống xử lý thông báo thanh toán ngầm (IPN/Webhook) để tự động kích hoạt đơn hàng mà không cần nhân viên phải mở điện thoại kiểm tra số dư thủ công.
5. **Cơ chế ưu đãi đặc thù cho môi trường Đại học:**
   Xây dựng quy trình tự động xác thực danh tính Sinh viên / Cán bộ giảng viên thông qua mã OTP gửi về Email trường tên miền `@hce.edu.vn` để tự động áp dụng chính sách ưu đãi giảm 20% tiền sân, khuyến khích phong trào rèn luyện thể chất trong nhà trường.
6. **Ứng dụng Trí tuệ nhân tạo (Generative AI):**
   Tích hợp Trợ lý ảo AI sử dụng mô hình ngôn ngữ lớn **Google Gemini**, cho phép người dùng hỏi đáp bằng ngôn ngữ tự nhiên (ví dụ: *"Chiều mai từ 17h đến 19h còn sân nào trống không, giá bao nhiêu?"*) để nhận được câu trả lời chính xác và đường dẫn đặt sân trực tiếp.

---

## 2.2. KHẢO SÁT THỰC TRẠNG ĐẶT LỊCH VÀ QUẢN LÝ SÂN CẦU LÔNG TẠI TRƯỜNG ĐẠI HỌC KINH TẾ HUẾ

### 2.2.1. Giới thiệu cụm sân cầu lông tại Trường Đại học Kinh tế Huế

Trường Đại học Kinh tế - Đại học Huế (HCE), tọa lạc tại địa chỉ số 99 đường Hồ Đắc Di, phường An Cựu, thành phố Huế, là một trong những trung tâm đào tạo và nghiên cứu khoa học kinh tế hàng đầu khu vực miền Trung và Tây Nguyên. Bên cạnh hoạt động đào tạo chuyên môn, Nhà trường luôn chú trọng đẩy mạnh các hoạt động phong trào thể dục thể thao, nâng cao đời sống tinh thần và thể chất cho cán bộ, giảng viên và sinh viên.

Nhà thi đấu đa năng của Trường Đại học Kinh tế Huế sở hữu cụm sân cầu lông khang trang gồm **4 sân thi đấu tiêu chuẩn**, được trang bị:
- Thảm trải sàn chuyên dụng cao su tổng hợp chống trượt, giảm chấn thương.
- Hệ thống dàn đèn chiếu sáng LED chống lóa đạt tiêu chuẩn thi đấu thể thao học đường.
- Khán đài ngồi xem, khu vực ghế nghỉ vận động viên, hệ thống quạt thông gió công nghiệp.
- Quầy dịch vụ lễ tân phục vụ nước giải khát, ống cầu lông, cho thuê vợt và khu vực vệ sinh, thay đồ sạch sẽ.

Cụm sân phục vụ cho 3 nhóm đối tượng chính:
1. **Sinh viên Trường Đại học Kinh tế Huế:** Tập luyện hàng ngày, học các học phần Giáo dục thể chất và tổ chức các giải đấu cấp Khoa/Trường.
2. **Cán bộ, Giảng viên và Người lao động của Trường:** Sinh hoạt câu lạc bộ thể thao sau giờ làm việc hành chính.
3. **Các câu lạc bộ và người dân đam mê cầu lông trên địa bàn thành phố Huế:** Thuê sân thi đấu giao lưu vào các buổi tối và ngày cuối tuần.

---

### 2.2.2. Quy trình đặt sân, thu tiền cọc và vận hành thực tế hiện nay

Qua khảo sát trực tiếp tại Nhà thi đấu Trường Đại học Kinh tế Huế, quy trình vận hành và quản lý hiện tại vẫn được tiến hành theo phương thức truyền thống:

```mermaid
flowchart TD
    A[Khách hàng có nhu cầu thuê sân] --> B[Gọi điện thoại hoặc nhắn tin Zalo cho quản lý sân]
    B --> C[Quản lý lật sổ ghi chép kiểm tra xem giờ đó có ai đặt chưa]
    C --> D{Khung giờ còn trống không?}
    D -- Đã kín --> E[Thông báo hết sân, hẹn dịp khác]
    D -- Còn trống --> F[Quản lý đọc số tài khoản ngân hàng cá nhân]
    F --> G[Khách chuyển khoản cọc 50.000đ - 100.000đ và chụp màn hình gửi qua Zalo]
    G --> H[Quản lý kiểm tra tin nhắn biến động số dư và ghi tay vào sổ]
    H --> I[Khách đến sân, đọc tên/SĐT để nhân viên quầy dò sổ]
    I --> J[Khách chơi xong, thanh toán tiền mặt tiền sân còn lại + tiền nước]
    J --> K[Nhân viên tính nhẩm hoặc bấm máy tính bỏ túi, thu tiền]
```

Cụ thể các bước diễn ra như sau:
- **Bước 1: Liên hệ tra cứu:** Khách hàng khi có nhu cầu thuê sân phải gọi điện trực tiếp hoặc nhắn tin Zalo cho người quản lý nhà thi đấu để hỏi giờ trống.
- **Bước 2: Đối soát thủ công:** Người quản lý mở cuốn sổ nhật ký đặt sân hoặc mở file Excel trên máy tính cá nhân để tra cứu xem khung giờ đó sân số mấy còn trống.
- **Bước 3: Thu cọc:** Nếu còn sân, quản lý nhắn số tài khoản ngân hàng cá nhân và yêu cầu khách chuyển khoản tiền đặt cọc (thường từ 50.000đ đến 100.000đ/ca). Khách chụp ảnh màn hình giao dịch chuyển khoản gửi lại qua tin nhắn Zalo.
- **Bước 4: Ghi nhận:** Quản lý đối soát thông báo biến động số dư của ngân hàng, sau đó lấy bút dạ ghi tên khách, số điện thoại và số tiền cọc vào ô giờ tương ứng trong cuốn sổ theo dõi.
- **Bước 5: Tiếp đón tại sân:** Khi đến giờ chơi, khách đến quầy lễ tân gặp nhân viên trực sân, xưng tên hoặc số điện thoại. Nhân viên lật sổ tìm dòng ghi chú để chỉ định sân số 1, 2, 3 hoặc 4 và bật đèn sân.
- **Bước 6: Mua hàng và Thanh toán:** Khách có nhu cầu uống nước hoặc mua cầu lông sẽ lấy tại quầy và ghi nợ theo số sân. Kết thúc giờ chơi, nhân viên cộng nhẩm tiền giờ chơi, trừ đi tiền cọc đã đóng, cộng thêm tiền nước uống và thu tiền mặt hoặc đưa mã QR ngân hàng cá nhân để khách quét.

---

### 2.2.3. Những bất cập cần giải quyết

Phương thức vận hành thủ công như trên bộc lộ rất nhiều hạn chế và bất cập nghiêm trọng đối với cả khách hàng, nhân viên và ban giám hiệu nhà trường:

1. **Thường xuyên xảy ra tình trạng trùng sân (Overbooking):**
   Do có nhiều người cùng gọi điện hoặc nhắn tin hỏi sân qua các kênh khác nhau (Zalo, gọi điện thoại, hỏi trực tiếp tại quầy), người quản lý rất dễ ghi sót hoặc cùng lúc nhận lời cho 2 nhóm khách đặt cùng một sân trong cùng một khung giờ. Hậu quả là khi khách đến sân cùng lúc gây ra tranh cãi, ảnh hưởng nghiêm trọng đến uy tín của nhà trường.
2. **Khách hàng thiếu thông tin minh bạch, mất thời gian chờ đợi:**
   Người chơi không thể chủ động biết được hiện tại sân nào đang trống, sân nào đã kín để lên kế hoạch thi đấu. Mỗi lần muốn đặt sân đều phải nhắn tin chờ người quản lý phản hồi, gây cảm giác phiền hà và bất tiện.
3. **Sinh viên HCE gặp khó khăn trong việc thụ hưởng chính sách ưu đãi:**
   Nhà trường có chủ trương giảm giá sân cho sinh viên và giảng viên của trường, tuy nhiên việc đối soát thẻ sinh viên hoặc thẻ cán bộ tại quầy diễn ra rất rườm rà. Nhiều trường hợp sinh viên quên mang thẻ cứng thì không được giảm giá, hoặc ngược lại có người mượn thẻ sinh viên để trục lợi chính sách ưu đãi của trường.
4. **Rủi ro thất thoát doanh thu và khó khăn trong quyết toán:**
   Tiền cọc và tiền nước uống hàng ngày chảy vào tài khoản cá nhân hoặc thu tiền mặt rải rác. Cuối tháng, nhân viên phải ngồi đối soát từng dòng ghi chép bằng tay trong sổ với lịch sử ngân hàng, rất dễ xảy ra nhầm lẫn, mất mát hóa đơn và thiếu minh bạch tài chính đối với ban quản lý cơ sở vật chất của nhà trường.
5. **Tình trạng khách đặt miệng rồi bỏ cọc (No-show):**
   Nhiều trường hợp khách quen gọi điện hẹn miệng giữ sân giờ vàng (17h - 19h) nhưng không đến, quản lý vì nể nang không thu cọc trước dẫn đến sân bị bỏ trống, trong khi từ chối nhiều người chơi khác có nhu cầu thực sự, gây lãng phí tài nguyên sân bãi.
6. **Công tác thống kê báo cáo chậm trễ:**
   Không có số liệu báo cáo tự động về tỷ lệ lấp đầy sân, khung giờ nào đông khách nhất, mặt hàng nước uống nào tiêu thụ chạy nhất để lên kế hoạch nhập hàng và điều phối nhân sự trực sân hợp lý.

👉 **Kết luận:** Việc xây dựng một **Hệ thống đặt lịch và quản lý sân cầu lông trực tuyến đồng bộ từ Web đến Zalo Mini App** cho Trường Đại học Kinh tế Huế là một đòi hỏi vô cùng cấp thiết, mang lại giá trị thực tiễn cao cho công tác chuyển đổi số trong nhà trường.

---

## 2.3. BÀI TOÁN PHÁT TRIỂN HỆ THỐNG ĐẶT LỊCH VÀ QUẢN LÝ SÂN CẦU LÔNG TRỰC TUYẾN TẠI TRƯỜNG ĐẠI HỌC KINH TẾ HUẾ

### 2.3.1. Mô tả bài toán theo nhóm người dùng

Hệ thống được xây dựng nhằm tin học hóa và tự động hóa toàn diện quy trình vận hành, kinh doanh và đặt sân thể thao tại Cụm sân cầu lông Trường Đại học Kinh tế - Đại học Huế. Dựa trên khảo sát thực tế và phân tích nghiệp vụ, bài toán được mô tả chi tiết thông qua các nhóm người dùng (tác nhân) tham gia vào hệ thống như sau:

#### 2.3.1.1. Quản trị viên hệ thống (Admin)
Quản trị viên (QTV) là người nắm giữ quyền hạn cao nhất trong hệ thống, chịu trách nhiệm điều hành, cấu hình và giám sát toàn bộ hoạt động vận hành trên nền tảng:
- QTV đảm bảo nền tảng Website và Zalo Mini App luôn hoạt động ổn định, thông suốt, an toàn và bảo mật dữ liệu.
- QTV có thể quản lý danh sách tài khoản người dùng, bao gồm nhân viên quản lý cơ sở, nhân viên trực sân và khách hàng thành viên.
- QTV có thể xem chi tiết thông tin, phân quyền vai trò (Admin, Manager, Staff, Customer), kích hoạt hoặc tạm khóa tài khoản khi có vi phạm.
- QTV có thể quản lý danh mục cụm cơ sở (Cơ sở 1 - 99 Hồ Đắc Di, Cơ sở 2 - 123 Hùng Vương) và thông tin chi tiết từng sân đấu (loại thảm, dàn đèn, tình trạng hoạt động).
- QTV có thể thiết lập bảng giá thuê sân linh hoạt theo từng khung giờ thường (05:00 - 16:00), giờ cao điểm (16:00 - 22:00), ngày thường và ngày cuối tuần/ngày lễ.
- QTV có thể cấu hình lịch bảo trì, tạm dừng nhận đặt chỗ đối với các sân đang sửa chữa, nâng cấp.
- QTV có thể giám sát toàn bộ lịch đặt sân, duyệt hoặc hủy các đơn đặt chỗ và theo dõi tình trạng thanh toán cọc/hoàn tất trên toàn hệ thống.
- QTV có thể quản lý mã giảm giá (Voucher), chính sách tích điểm thưởng và cấu hình ưu đãi tự động giảm 20% riêng cho sinh viên, cán bộ Trường Đại học Kinh tế Huế qua xác thực Email trường.
- QTV có thể quản lý danh mục hàng hóa, dịch vụ tiện ích tại sân (nước giải khát, ống cầu lông, cho thuê vợt, phụ kiện) và kiểm soát lượng hàng tồn kho.
- QTV có thể tạo, chỉnh sửa hoặc xóa các bài viết trong mục tin tức, sự kiện thể thao và hướng dẫn kỹ thuật tại mục Khám phá.
- QTV có thể theo dõi biểu đồ thống kê báo cáo doanh thu theo từng cơ sở, tần suất sử dụng sân, tỷ lệ lấp đầy theo khung giờ và xuất dữ liệu báo cáo ra file Excel theo thời gian thực.

#### 2.3.1.2. Quản lý cơ sở / Trưởng sân (Manager)
Quản lý cơ sở (Manager) là người chịu trách nhiệm trực tiếp điều phối toàn bộ hoạt động tại cụm sân được phân công:
- Giám sát lịch trình hoạt động: Theo dõi bảng điều khiển trực quan (Dashboard) thể hiện tình trạng hoạt động của các sân theo thời gian thực (trống, đang có người chơi, đã được đặt trước, đang bảo trì).
- Kiểm duyệt yêu cầu đặt sân trực tuyến: Xem xét và phê duyệt hoặc từ chối các yêu cầu đặt sân của khách hàng; tiếp nhận và phê duyệt yêu cầu dời giờ, đổi sân hoặc hủy lịch từ phía khách hàng (hệ thống tự động tính toán tiền hoàn cọc theo quy định).
- Quản lý bảo trì sân (`Maintenance Closure`): Chủ động thiết lập lịch đóng sân đột xuất khi có sự cố kỹ thuật (hỏng lưới, sàn trơn trượt, bảo dưỡng dàn đèn) để ngăn chặn khách đặt vào khung giờ đó.
- Quản lý kho hàng và dịch vụ tại chỗ: Quản lý danh mục nước uống đóng chai, ống cầu lông, dịch vụ cho thuê vợt, đan vợt; theo dõi số lượng tồn kho và cập nhật số lượng nhập/xuất trong ca trực.
- Báo cáo giao ca: Theo dõi tổng số lượt khách phục vụ, tổng doanh thu tiền mặt và tiền chuyển khoản phát sinh trong ca để bàn giao tài chính chính xác.

#### 2.3.1.3. Nhân viên trực sân / Thu ngân (Staff)
Nhân viên trực sân (Staff) là lực lượng vận hành trực tiếp tại quầy lễ tân của nhà thi đấu:
- Đón tiếp và Check-in khách vào sân: Sử dụng máy quét hoặc camera điện thoại quét mã QR Check-in trên phiếu đặt sân của khách hàng, hệ thống tự động đối soát thông tin và chuyển trạng thái sân sang "Đang diễn ra" (IN_PROGRESS).
- Phục vụ đặt sân nhanh tại quầy: Tiếp nhận các yêu cầu thuê sân trực tiếp từ khách vãng lai, tra cứu nhanh lịch trống trên sơ đồ trực quan và tạo lịch đặt ngay tại chỗ.
- Bán lẻ dịch vụ và hàng hóa phụ trợ (POS): Bán nước uống giải khát, cầu lông, cho thuê giày/vợt; gộp chung các chi phí này vào hóa đơn lượt chơi.
- Lập hóa đơn và thanh toán (Billing): Kiểm tra thời gian sử dụng sân thực tế, tính toán tiền giờ (trừ đi số tiền khách đã đặt cọc trước đó), áp dụng điểm thưởng nếu khách yêu cầu, thu tiền mặt hoặc xuất mã VietQR động để khách quét thanh toán, in hóa đơn giấy giao cho khách.

#### 2.3.1.4. Khách hàng thành viên (Customer)
Khách hàng thành viên (Customer) là người chơi đã đăng ký và kích hoạt tài khoản trên hệ thống Web hoặc Zalo Mini App:
- Quản lý tài khoản cá nhân: Cập nhật thông tin họ tên, số điện thoại, đổi mật khẩu.
- Xác thực định danh Sinh viên/Cán bộ HCE: Nhập email trường (`...f@hce.edu.vn` hoặc `...cb@hce.edu.vn`) để nhận mã xác thực OTP gửi qua email. Sau khi xác thực thành công, tài khoản tự động được gắn huy hiệu "HCE Member" và tự động giảm 20% khi đặt sân.
- Tra cứu và đặt lịch sân trực quan: Xem sơ đồ sân theo dòng thời gian (Timeline/Calendar); chọn cơ sở, ngày chơi, sân và khung giờ mong muốn; hệ thống tự động tính toán bảng giá chính xác.
- Đặt lịch định kỳ (Recurring Booking): Cho phép các câu lạc bộ, nhóm sinh viên đặt cố định các khung giờ trong tuần theo tháng.
- Thanh toán tiền cọc: Lựa chọn hình thức chuyển khoản qua mã VietQR tự động hoặc thanh toán trực tuyến qua cổng VNPay; hệ thống tạm giữ chỗ trong 15 phút chờ hoàn tất thanh toán.
- Quản lý lịch sử và đổi/hủy lịch: Theo dõi trạng thái đơn đặt sân (Chờ duyệt, Đã duyệt, Đang diễn ra, Hoàn thành, Đã hủy); nhận phiếu đặt sân kèm mã QR Check-in; gửi yêu cầu đổi giờ hoặc hủy lịch nếu có việc đột xuất.
- Tích điểm và đánh giá: Tích lũy điểm thưởng sau mỗi lượt chơi hoàn tất để quy đổi giảm giá cho lần đặt tiếp theo; viết đánh giá và chấm điểm chất lượng sân.
- Tư vấn thông minh qua Trợ lý ảo AI: Trò chuyện với Chatbot AI tích hợp Google Gemini để hỏi đáp nhanh tình trạng sân trống, biểu phí, hướng dẫn đường đi và gợi ý khung giờ phù hợp.

#### 2.3.1.5. Khách hàng vãng lai (Guest)
Người dùng truy cập vào hệ thống nhưng chưa thực hiện đăng nhập tài khoản:
- Xem thông tin giới thiệu về cụm sân cầu lông HCE, nội quy sân bãi, bảng giá tiêu chuẩn.
- Tra cứu tình trạng sân trống theo ngày và khung giờ để tham khảo.
- Đọc các bài viết tin tức, hướng dẫn kỹ thuật cầu lông trong mục Khám phá.
- Trò chuyện với Trợ lý ảo AI để hỏi đáp thông tin cơ bản.
- Thực hiện đăng ký tài khoản mới hoặc đăng nhập để tiến hành đặt lịch giữ chỗ.

---

### 2.3.2. Xác định yêu cầu của hệ thống

#### 2.3.2.1. Yêu cầu chức năng

Dựa trên phân tích mô tả bài toán, hệ thống phải đáp ứng đầy đủ các nhóm yêu cầu chức năng sau:

1. **Phân hệ Quản lý tài khoản và Xác thực (Authentication & RBAC):**
   - Đăng ký tài khoản khách hàng, đăng nhập bằng Email/Mật khẩu.
   - Quản lý phiên làm việc bằng JSON Web Token (JWT) với cơ chế Access Token và Refresh Token an toàn.
   - Cơ chế quên mật khẩu và khôi phục thông qua liên kết bảo mật gửi qua Email SMTP.
   - Phân quyền nghiêm ngặt dựa trên vai trò (Role-Based Access Control): `ADMIN`, `MANAGER`, `STAFF`, `CUSTOMER`.
   - Chức năng xác thực sinh viên/cán bộ HCE bằng mã OTP 6 số gửi về hộp thư điện tử nội bộ trường.

2. **Phân hệ Tra cứu và Đặt sân trực tuyến:**
   - Tra cứu tình trạng sân trống trực quan theo ngày, khung giờ và loại sân.
   - Cơ chế khóa giữ chỗ tạm thời (Slot Lock): Khi khách hàng bắt đầu thanh toán, khung giờ đó được tạm khóa trong vòng 15 phút, ngăn chặn tuyệt đối tình trạng hai người cùng đặt một sân cùng lúc.
   - Tự động giải phóng sân nếu sau 15 phút khách hàng không hoàn tất việc thanh toán hoặc chuyển khoản cọc.
   - Cho phép đặt sân linh hoạt: Đặt đơn lẻ theo giờ hoặc đặt lịch cố định hàng tuần (lịch sinh hoạt CLB).

3. **Phân hệ Thanh toán trực tuyến và Đặt cọc:**
   - Hỗ trợ thanh toán đặt cọc linh hoạt: Tối thiểu 30% - 50% hoặc thanh toán toàn bộ 100% tiền sân.
   - Tích hợp Cổng thanh toán trực tuyến **VNPay Sandbox/Live**: Xử lý giao dịch thẻ ATM nội địa, thẻ quốc tế và VNPay-QR; xử lý tự động tín hiệu phản hồi IPN/Webhook từ VNPay để cập nhật trạng thái đơn hàng ngay tức thì.
   - Tích hợp Chuyển khoản ngân hàng tự động (VietQR): Tạo mã QR chuyển khoản chuẩn Napas247 chứa sẵn nội dung chuyển khoản mã đơn đặt; nhân viên có thể xác thực giao dịch qua bằng chứng ủy nhiệm chi.

4. **Phân hệ Vận hành tại quầy (Lễ tân - POS):**
   - Quét mã QR Check-in: Sử dụng camera thiết bị để giải mã mã check-in của khách, kiểm tra tính hợp lệ và tự động ghi nhận giờ vào sân.
   - Bán hàng tại quầy: Quản lý bán các sản phẩm nước khoáng, nước ngọt, phụ kiện cầu lông, dịch vụ thuê vợt; hỗ trợ quét mã vạch Barcode sản phẩm.
   - Lập hóa đơn và thanh toán linh hoạt: Tự động cộng dồn tiền giờ chơi thực tế, tiền hàng hóa phát sinh, trừ đi số tiền đã đặt cọc trước, áp dụng mã voucher hoặc trừ điểm thưởng; xuất hóa đơn và hỗ trợ in hóa đơn nhiệt.

5. **Phân hệ Quản lý cơ sở, Sân bãi và Bảng giá:**
   - Quản lý thông tin chi tiết từng cơ sở, danh sách từng sân đấu.
   - Thiết lập bảng giá theo khung giờ động: Khung giờ thường (05:00 - 16:00), khung giờ vàng/cao điểm (16:00 - 22:00); giá ngày thường và giá cuối tuần/ngày lễ.
   - Quản lý lịch đóng sân bảo trì đột xuất: Tạm ngưng nhận lịch trên sân cụ thể trong khoảng thời gian xác định.

6. **Phân hệ Chăm sóc khách hàng và Tương tác AI:**
   - Tích hợp Trợ lý ảo AI thông minh sử dụng **Google Gemini API**: Trả lời tự động, hiểu ngữ cảnh câu hỏi của người dùng để tư vấn sân trống, hướng dẫn giá vé và nội quy.
   - Hệ thống đánh giá và nhận xét chất lượng sân sau mỗi lượt chơi hoàn tất.
   - Quản lý chương trình khách hàng thân thiết: Tự động tích lũy 5% - 10% giá trị hóa đơn thành điểm thưởng, hỗ trợ trừ điểm trực tiếp vào hóa đơn tiếp theo.

7. **Phân hệ Báo cáo và Thống kê:**
   - Thống kê doanh thu theo thời gian (ngày, tuần, tháng, năm), theo từng sân và từng cơ sở.
   - Thống kê tỷ lệ lấp đầy sân (công suất sử dụng theo các khung giờ trong ngày).
   - Xuất dữ liệu thống kê ra file định dạng Excel.

#### 2.3.2.2. Yêu cầu phi chức năng

- **Tính bảo mật (Security):**
  - Toàn bộ mật khẩu người dùng phải được mã hóa một chiều bằng thuật toán `bcrypt` với muối băm (salt rounds) an toàn.
  - Sử dụng giao thức HTTPS trong toàn bộ các kết nối mạng; cấu hình bảo mật HTTP Header với thư viện `Helmet`.
  - Phân quyền chặt chẽ thông qua Middleware xác thực JWT; ngăn chặn tấn công giả mạo yêu cầu chéo trang (CORS, CSRF) và giới hạn tần suất truy vấn (Rate Limiting).
- **Tính toàn vẹn và tính nhất quán của dữ liệu (Data Consistency):**
  - Nghiệp vụ đặt sân, thanh toán và trừ kho hàng phải được thực thi trong một Transaction của Cơ sở dữ liệu (`Prisma $transaction`) nhằm đảm bảo tính toán nguyên tố (ACID), loại trừ hoàn toàn nguy cơ trùng sân (Overbooking).
- **Hiệu năng và Tốc độ đáp ứng (Performance):**
  - Thời gian phản hồi của hệ thống đối với các truy vấn đọc dữ liệu (xem lịch, xem thông tin sân) không vượt quá 500ms trong điều kiện mạng bình thường.
  - Sử dụng cấu trúc Monorepo tối ưu hóa mã nguồn, công nghệ Vite tối ưu đóng gói bundle Frontend, các API truy vấn danh sách đều hỗ trợ phân trang (Pagination).
- **Tính khả dụng và Tương thích đa nền tảng (Usability & Cross-platform):**
  - Giao diện người dùng Web phản hồi linh hoạt (Responsive UI) tương thích tốt trên cả máy tính bàn, máy tính bảng và điện thoại di động thông minh.
  - Tích hợp thêm phiên bản Zalo Mini App chạy trực tiếp trên nền tảng Zalo giúp người dùng không cần cài đặt thêm ứng dụng mới mà vẫn thao tác mượt mà.
- **Tính tự động hóa và Độ tin cậy (Reliability & Automation):**
  - Tác vụ nền (Background Worker / Scheduler) chạy định kỳ mỗi 60 giây để tự động rà soát các đơn đặt cọc quá hạn 15 phút, tự động mở khóa sân cho người khác đặt và ghi nhận khách vắng (No-show).

---

## 2.4. PHÂN TÍCH VÀ MÔ HÌNH HÓA HỆ THỐNG

### 2.4.1. Xác định các tác nhân (Actors) của hệ thống

Căn cứ vào khảo sát bài toán và cơ chế phân quyền kiểm soát truy cập (RBAC), hệ thống xác định các tác nhân chính tham gia tương tác:

**Bảng 2.2: Các tác nhân sử dụng hệ thống**

| STT | Tên tác nhân | Mô tả | Ý nghĩa, chức năng của tác nhân |
|:---:|:---|:---:|:---|
| 1 | **Quản trị viên (Admin)** | Quản trị viên hệ thống | Nắm giữ quyền hạn cao nhất trong hệ thống. Quản lý danh mục cơ sở, danh sách sân đấu, thiết lập bảng giá động, phân quyền nhân sự (Manager, Staff), cấu hình chính sách ưu đãi sinh viên HUE (-20%), kiểm duyệt bài viết và xem báo cáo tài chính toàn diện. |
| 2 | **Quản lý cơ sở (Manager)** | Quản lý / Trưởng sân | Chịu trách nhiệm vận hành tại cơ sở cụ thể. Phê duyệt hoặc từ chối các đơn đặt sân online, xử lý yêu cầu dời lịch / hủy sân của khách, lập lịch đóng sân bảo trì đột xuất, quản lý nhập/xuất kho dịch vụ và theo dõi doanh thu giao ca. |
| 3 | **Nhân viên trực sân (Staff)** | Nhân viên trực lễ tân quầy | Trực quầy đón khách: Quét mã QR Check-in khách vào sân, tạo lịch đặt sân nhanh cho khách vãng lai, bán lẻ nước uống/phụ kiện và dịch vụ thuê vợt, lập hóa đơn và thu tiền thanh toán hoàn tất lượt chơi. |
| 4 | **Khách hàng thành viên (Customer)** | Người dùng đã đăng nhập | Tra cứu lịch trống, đặt lịch chơi đơn lẻ hoặc định kỳ, xác thực email sinh viên HCE nhận ưu đãi giảm giá 20%, thanh toán cọc qua VNPay/VietQR, nhận mã QR Check-in, gửi yêu cầu đổi/hủy lịch, tích điểm thưởng và hỏi đáp Trợ lý ảo AI. |
| 5 | **Khách hàng vãng lai (Guest)** | Người dùng chưa đăng nhập | Xem thông tin giới thiệu cụm sân, nội quy, bảng giá niêm yết, tra cứu lịch trống tham khảo, đọc bài viết tin tức, hỏi đáp thông tin cơ bản với Trợ lý ảo AI và thực hiện đăng ký/đăng nhập tài khoản. |
| 6 | **Cổng thanh toán (VNPay / Ngân hàng)** | Dịch vụ thanh toán bên ngoài | Tiếp nhận yêu cầu thanh toán cọc trực tuyến từ hệ thống, xử lý giao dịch an toàn và phản hồi kết quả (IPN/Webhook) tự động về cho máy chủ Backend. |

---

### 2.4.2. Biểu đồ ca sử dụng (Use Case Diagram) và đặc tả Use Case

#### 2.4.2.1. Biểu đồ Use Case Tổng quát

```mermaid
flowchart LR
    Admin((Quản trị viên))
    Manager((Quản lý cơ sở))
    Staff((Nhân viên quầy))
    Customer((Khách hàng))
    Guest((Khách vãng lai))
    VNPay((Cổng VNPay))

    subgraph System["HỆ THỐNG QUẢN LÝ VÀ ĐẶT SÂN CẦU LÔNG TRỰC TUYẾN"]
        UC_Auth["Quản lý Tài khoản & Định danh HCE"]
        UC_Booking["Tra cứu, Đặt sân & Thanh toán cọc"]
        UC_ManageBooking["Duyệt đơn & Xử lý Đổi / Hủy lịch"]
        UC_POS["Vận hành Check-in QR & Bán hàng POS"]
        UC_CourtPricing["Quản lý Sân, Bảng giá & Lịch bảo trì"]
        UC_ExploreAI["Tin tức, Đánh giá & Trợ lý ảo AI"]
        UC_Report["Thống kê, Báo cáo & Xuất Excel"]
    end

    Guest --> UC_Auth
    Guest --> UC_Booking
    Guest --> UC_ExploreAI

    Customer --> UC_Auth
    Customer --> UC_Booking
    Customer --> UC_ExploreAI
    UC_Booking <--> VNPay

    Staff --> UC_Auth
    Staff --> UC_POS
    Staff --> UC_Booking

    Manager --> UC_Auth
    Manager --> UC_ManageBooking
    Manager --> UC_CourtPricing
    Manager --> UC_POS
    Manager --> UC_Report

    Admin --> UC_Auth
    Admin --> UC_CourtPricing
    Admin --> UC_ManageBooking
    Admin --> UC_ExploreAI
    Admin --> UC_Report
```

---

#### 2.4.2.2. Biểu đồ Use Case Tra cứu sân trống, Đặt lịch sân và Thanh toán cọc

```mermaid
flowchart LR
    Customer((Khách hàng))
    VNPay((Cổng VNPay))

    subgraph UC_Group1["Phân hệ Đặt sân & Thanh toán"]
        UC_Search["Tra cứu sân trống"]
        UC_LockSlot["Chọn khung giờ & Khóa giữ chỗ tạm thời"]
        UC_VerifyHCE["Áp dụng ưu đãi sinh viên HUE (-20%)"]
        UC_ApplyVoucher["Áp dụng Voucher / Điểm thưởng"]
        UC_PayDeposit["Thanh toán cọc"]
        UC_PayVNPay["Thanh toán qua VNPay"]
        UC_PayQR["Chuyển khoản VietQR"]
        UC_GetQR["Nhận mã QR Check-in qua Web/Email"]
    end

    Customer --> UC_Search
    Customer --> UC_LockSlot
    UC_LockSlot -.->|<<extend>>| UC_VerifyHCE
    UC_LockSlot -.->|<<extend>>| UC_ApplyVoucher
    UC_LockSlot --> UC_PayDeposit
    UC_PayDeposit --> UC_PayVNPay
    UC_PayDeposit --> UC_PayQR
    UC_PayVNPay <--> VNPay
    UC_PayDeposit -.->|<<include>>| UC_GetQR
```

**Bảng 2.3: Đặc tả Use Case Đặt lịch sân và Thanh toán cọc**

| Thuộc tính | Chi tiết đặc tả |
|:---|:---|
| **Tên Use Case** | Đặt lịch sân và Thanh toán tiền cọc |
| **Tác nhân chính** | Khách hàng thành viên (`Customer`), Cổng thanh toán `VNPay` |
| **Mục đích** | Cho phép khách hàng chọn sân, giữ chỗ tạm thời và thanh toán cọc qua mạng để hoàn tất giữ lịch. |
| **Điều kiện tiên quyết** | Khách hàng đã đăng nhập tài khoản hợp lệ trên Web hoặc Zalo Mini App. |
| **Kích hoạt** | Khách hàng chọn khung giờ trên sơ đồ sân và bấm "Tiến hành đặt sân". |
| **Luồng sự kiện chính** | **1.** Khách hàng chọn cơ sở, ngày chơi và xem sơ đồ sân trống theo khung giờ.<br/>**2.** Khách hàng bấm chọn một hoặc nhiều khung giờ trống trên sân mong muốn.<br/>**3.** Hệ thống kiểm tra điều kiện khả dụng và tiến hành tạo phiên giữ chỗ tạm thời trong 15 phút (Slot Lock).<br/>**4.** Khách hàng kiểm tra tóm tắt đơn đặt (nếu là Sinh viên HCE đã xác thực, hệ thống tự động giảm 20%; có thể nhập thêm mã Voucher hoặc dùng điểm tích lũy).<br/>**5.** Khách hàng chọn phương thức thanh toán: "Cổng thanh toán VNPay" hoặc "Chuyển khoản VietQR".<br/>**6.** Nếu chọn VNPay: Khách hàng được chuyển hướng sang cổng VNPay, thực hiện xác thực thẻ/quét QR; VNPay phản hồi thành công về máy chủ hệ thống.<br/>**7.** Hệ thống xác nhận thanh toán, cập nhật trạng thái đơn thành "Đã đặt cọc/Chờ duyệt", cấp mã Check-in QR và gửi thông báo xác nhận qua Email. |
| **Luồng ngoại lệ (Rẽ nhánh)** | **A1: Khung giờ đã bị người khác chọn trước:** Hệ thống báo lỗi "Khung giờ vừa được đặt, vui lòng chọn lại".<br/>**A2: Quá thời gian 15 phút không thanh toán:** Scheduler tự động hủy đơn, giải phóng khung giờ trở về trạng thái trống cho người khác đặt.<br/>**A3: Thanh toán VNPay thất bại/Khách hủy giao dịch:** Hệ thống hiển thị thông báo lỗi thanh toán và cho phép khách thử lại trong thời gian giữ chỗ còn hiệu lực. |

---

#### 2.4.2.3. Biểu đồ Use Case Quản lý lịch đặt sân, Duyệt đơn và Xử lý Đổi/Hủy lịch

```mermaid
flowchart LR
    Manager((Quản lý cơ sở))
    Customer((Khách hàng))

    subgraph UC_Group2["Phân hệ Xử lý Lịch đặt"]
        UC_ViewRequests["Xem danh sách đơn đặt sân"]
        UC_Approve["Duyệt / Từ chối đơn đặt sân"]
        UC_ReqCancel["Gửi yêu cầu hủy lịch / đổi ca"]
        UC_ReviewCancel["Xem xét lý do & Phê duyệt hủy/đổi"]
        UC_Refund["Tính toán hoàn trả tiền cọc"]
    end

    Customer --> UC_ReqCancel
    Manager --> UC_ViewRequests
    Manager --> UC_Approve
    Manager --> UC_ReviewCancel
    UC_ReviewCancel -.->|<<include>>| UC_Refund
```

**Bảng 2.4: Đặc tả Use Case Duyệt đơn và Xử lý Đổi / Hủy lịch**

| Thuộc tính | Chi tiết đặc tả |
|:---|:---|
| **Tên Use Case** | Duyệt đơn và Xử lý yêu cầu Đổi / Hủy lịch |
| **Tác nhân chính** | Quản lý cơ sở (`Manager`), Khách hàng (`Customer`) |
| **Mục đích** | Quản lý xem xét các đơn đặt trực tuyến và xử lý linh hoạt yêu cầu dời lịch hoặc hủy sân của khách. |
| **Luồng sự kiện chính** | **1.** Khách hàng vào mục lịch sử đơn đặt, bấm "Yêu cầu đổi lịch" (chọn ngày/giờ mới) hoặc "Yêu cầu hủy lịch" (nhập lý do cụ thể).<br/>**2.** Hệ thống ghi nhận trạng thái yêu cầu chờ duyệt và thông báo đến Quản lý cơ sở.<br/>**3.** Quản lý cơ sở truy cập trang "Yêu cầu đặt sân", xem danh sách và chi tiết lý do của khách.<br/>**4.** Quản lý chọn "Chấp thuận" hoặc "Từ chối".<br/>**5.** Nếu chấp thuận đổi lịch: Hệ thống tự động chuyển lịch sang khung giờ mới và giải phóng khung giờ cũ.<br/>**6.** Nếu chấp thuận hủy lịch: Hệ thống tự động tính toán số tiền cọc được hoàn dựa theo chính sách (ví dụ hủy trước 12 tiếng được hoàn 100%, hủy sát giờ phạt cọc).<br/>**7.** Hệ thống gửi email thông báo kết quả phê duyệt cho khách hàng. |

---

#### 2.4.2.4. Biểu đồ Use Case Check-in bằng mã QR, Bán phụ kiện/nước uống và Xuất hóa đơn

```mermaid
flowchart LR
    Staff((Nhân viên trực sân))
    Customer((Khách hàng))

    subgraph UC_Group3["Phân hệ Vận hành Lễ tân (POS)"]
        UC_ScanQR["Quét mã QR Check-in vào sân"]
        UC_QuickBook["Tạo lịch đặt nhanh tại quầy"]
        UC_AddItems["Bán nước khoáng, phụ kiện & Thuê vợt"]
        UC_CreateInvoice["Lập hóa đơn thanh toán tổng hợp"]
        UC_CollectPayment["Thu tiền cọc còn lại (Tiền mặt / VietQR)"]
        UC_PrintInvoice["In hóa đơn nhiệt"]
    end

    Customer -.->|Xuất trình mã QR| UC_ScanQR
    Staff --> UC_ScanQR
    Staff --> UC_QuickBook
    Staff --> UC_AddItems
    Staff --> UC_CreateInvoice
    UC_CreateInvoice -.->|<<include>>| UC_CollectPayment
    UC_CreateInvoice -.->|<<extend>>| UC_PrintInvoice
```

**Bảng 2.5: Đặc tả Use Case Check-in QR và Thanh toán tại quầy**

| Thuộc tính | Chi tiết đặc tả |
|:---|:---|
| **Tên Use Case** | Check-in bằng mã QR và Thanh toán dịch vụ tại quầy |
| **Tác nhân chính** | Nhân viên trực sân (`Staff`), Khách hàng (`Customer`) |
| **Mục đích** | Đón tiếp khách, đối soát mã đặt chỗ, phục vụ dịch vụ phụ trợ và thanh toán hoàn tất lượt chơi. |
| **Luồng sự kiện chính** | **1.** Khách hàng xuất trình mã QR trên điện thoại khi đến quầy lễ tân.<br/>**2.** Nhân viên dùng thiết bị quét mã QR; hệ thống kiểm tra đối soát tính hợp lệ của mã đặt, hiển thị thông tin sân và đổi trạng thái sang "Đang sử dụng".<br/>**3.** Trong quá trình chơi, khách hàng mua thêm nước giải khát hoặc thuê vợt, nhân viên ghi nhận sản phẩm vào tài khoản lượt chơi của khách.<br/>**4.** Khi kết thúc giờ chơi, nhân viên bấm "Lập hóa đơn": Hệ thống tự động tổng hợp tiền sân, tiền dịch vụ, trừ đi tiền cọc ban đầu.<br/>**5.** Khách hàng chọn thanh toán phần tiền còn lại bằng Tiền mặt hoặc Quét mã VietQR động tại quầy.<br/>**6.** Nhân viên xác nhận hoàn tất hóa đơn, hệ thống cập nhật giải phóng sân, tích điểm thưởng cho tài khoản khách và in phiếu hóa đơn giao khách. |

---

#### 2.4.2.5. Biểu đồ Use Case Quản lý cơ sở, Sân bãi, Lịch bảo trì và Thiết lập bảng giá động

```mermaid
flowchart LR
    Admin((Quản trị viên))
    Manager((Quản lý cơ sở))

    subgraph UC_Group4["Phân hệ Cấu hình Cơ sở & Giá"]
        UC_CrudVenue["Quản lý thông tin Cơ sở & Ngân hàng"]
        UC_CrudCourt["Thêm / Sửa / Khóa sân cầu lông"]
        UC_SetPrice["Thiết lập bảng giá động theo giờ & ngày"]
        UC_SetMaintenance["Lập lịch đóng sân bảo trì sự cố"]
    end

    Admin --> UC_CrudVenue
    Admin --> UC_CrudCourt
    Admin --> UC_SetPrice
    Manager --> UC_SetMaintenance
    Manager --> UC_CrudCourt
```

---

#### 2.4.2.6. Biểu đồ Use Case Quản lý khách hàng, Ưu đãi sinh viên HUE, Voucher và Điểm thưởng

```mermaid
flowchart LR
    Admin((Quản trị viên))
    Customer((Khách hàng))

    subgraph UC_Group5["Phân hệ Khách hàng & Chính sách Ưu đãi"]
        UC_SendOTP["Gửi yêu cầu xác thực Email sinh viên HCE"]
        UC_VerifyEmail["Nhập mã OTP xác minh nhận -20%"]
        UC_ManageCustomer["Quản lý danh sách tài khoản khách hàng"]
        UC_CrudVoucher["Tạo và cấu hình mã Voucher giảm giá"]
        UC_LoyaltyPoints["Tích lũy và quy đổi điểm thưởng"]
    end

    Customer --> UC_SendOTP
    UC_SendOTP -.->|<<include>>| UC_VerifyEmail
    Customer --> UC_LoyaltyPoints
    Admin --> UC_ManageCustomer
    Admin --> UC_CrudVoucher
```

---

#### 2.4.2.7. Biểu đồ Use Case Quản lý bài viết Khám phá, Đánh giá sân và Thống kê báo cáo

```mermaid
flowchart LR
    Admin((Quản trị viên))
    Manager((Quản lý cơ sở))
    Customer((Khách hàng))

    subgraph UC_Group6["Phân hệ Nội dung & Báo cáo"]
        UC_PostArticle["Đăng và quản lý bài viết Khám phá"]
        UC_Rating["Gửi nhận xét và chấm điểm chất lượng sân"]
        UC_ModerateRating["Kiểm duyệt nhận xét của khách hàng"]
        UC_RevenueReport["Xem biểu đồ báo cáo doanh thu & Dòng tiền"]
        UC_ExportExcel["Xuất báo cáo tài chính ra file Excel"]
    end

    Customer --> UC_Rating
    Admin --> UC_PostArticle
    Admin --> UC_ModerateRating
    Admin --> UC_RevenueReport
    Admin --> UC_ExportExcel
    Manager --> UC_RevenueReport
```

---

#### 2.4.2.8. Biểu đồ Use Case Tư vấn lịch trống và Hỗ trợ đặt sân qua Trợ lý ảo AI

```mermaid
flowchart LR
    Customer((Khách hàng))
    Guest((Khách vãng lai))
    GeminiAPI((Google Gemini AI))

    subgraph UC_Group7["Phân hệ Trợ lý ảo AI"]
        UC_ChatAI["Gửi câu hỏi tự nhiên về sân bãi / giá cả"]
        UC_ProcessAI["Xử lý ngôn ngữ tự nhiên & Đối soát dữ liệu"]
        UC_SuggestSlot["Gợi ý khung giờ trống và cơ sở phù hợp"]
    end

    Guest --> UC_ChatAI
    Customer --> UC_ChatAI
    UC_ChatAI --> UC_ProcessAI
    UC_ProcessAI <--> GeminiAPI
    UC_ProcessAI -.->|<<include>>| UC_SuggestSlot
```

---

### 2.4.3. Biểu đồ hoạt động (Activity Diagram) các quy trình nghiệp vụ cốt lõi

#### 2.4.3.1. Quy trình đặt sân trực tuyến, giữ chỗ tạm thời và tự động giải phóng sân khi quá hạn

```mermaid
flowchart TD
    Start([Khách hàng bắt đầu]) --> Step1[Chọn cơ sở, ngày chơi và khung giờ trên sơ đồ]
    Step1 --> Step2{Khung giờ còn trống không?}
    Step2 -- Không --> Step3[Thông báo khung giờ đã có người đặt] --> Step1
    Step2 -- Có --> Step4[Hệ thống kích hoạt Slot Lock: Tạm giữ chỗ trong 15 phút]
    Step4 --> Step5[Chọn phương thức thanh toán cọc: VNPay hoặc VietQR]
    Step5 --> Step6{Khách hoàn tất thanh toán trong 15 phút?}
    Step6 -- Không / Hết thời gian --> Step7[Scheduler tự động hủy phiên giữ chỗ]
    Step7 --> Step8[Giải phóng khung giờ trở lại trạng thái Trống] --> EndCancel([Kết thúc đơn])
    Step6 -- Có thành công --> Step9[Cập nhật trạng thái: Đã đặt cọc / Chờ duyệt]
    Step9 --> Step10[Hệ thống tự động sinh mã QR Check-in]
    Step10 --> Step11[Gửi thông báo xác nhận và phiếu đặt về Email khách] --> EndSuccess([Đặt sân thành công])
```

---

#### 2.4.3.2. Quy trình xác thực OTP email nhận ưu đãi sinh viên/cán bộ Đại học Kinh tế Huế

```mermaid
flowchart TD
    Start([Bắt đầu xác thực]) --> Step1[Khách hàng nhập Email trường: ...@hce.edu.vn]
    Step1 --> Step2{Email có đúng đuôi tên miền @hce.edu.vn?}
    Step2 -- Sai định dạng --> Step3[Báo lỗi: Yêu cầu sử dụng đúng email trường cấp] --> Step1
    Step2 -- Hợp lệ --> Step4[Hệ thống sinh mã ngẫu nhiên OTP 6 chữ số có hạn 5 phút]
    Step4 --> Step5[Gửi mã xác thực qua SMTP về hộp thư sinh viên]
    Step5 --> Step6[Khách hàng mở mail và nhập mã OTP vào hệ thống]
    Step6 --> Step7{Mã OTP chính xác và còn trong 5 phút?}
    Step7 -- Không hợp lệ / Hết hạn --> Step8[Báo lỗi mã xác thực không hợp lệ] --> Step6
    Step7 -- Khớp thành công --> Step9[Gán nhãn xác thực tài khoản: HCE Member]
    Step9 --> Step10[Kích hoạt chính sách tự động giảm giá 20% tiền sân vĩnh viễn] --> End([Hoàn tất])
```

---

#### 2.4.3.3. Quy trình Check-in bằng mã QR, Check-out thanh toán và tích lũy điểm thưởng

```mermaid
flowchart TD
    Start([Khách đến sân]) --> Step1[Khách hàng xuất trình mã QR trên điện thoại]
    Step1 --> Step2[Nhân viên quầy dùng camera quét mã QR]
    Step2 --> Step3{Mã QR có hợp lệ và đúng ngày/giờ?}
    Step3 -- Sai mã / Đã sử dụng --> Step4[Báo lỗi mã không hợp lệ trên màn hình POS] --> EndFail([Từ chối nhận sân])
    Step3 -- Hợp lệ --> Step5[Đổi trạng thái lịch sang 'Đang diễn ra', mở đèn sân]
    Step5 --> Step6[Khách sử dụng sân & gọi thêm nước uống/dịch vụ]
    Step6 --> Step7[Nhân viên ghi nhận các mặt hàng bán thêm vào hóa đơn]
    Step7 --> Step8[Kết thúc ca chơi: Nhân viên bấm lập hóa đơn thanh toán]
    Step8 --> Step9[Hệ thống tính tổng tiền = Tiền giờ + Tiền dịch vụ - Tiền cọc]
    Step9 --> Step10[Khách thanh toán phần còn lại qua Tiền mặt hoặc VietQR]
    Step10 --> Step11[Cập nhật trạng thái sân 'Hoàn thành' & Giải phóng sân]
    Step11 --> Step12[Tự động cộng 5% điểm thưởng tích lũy vào tài khoản khách]
    Step12 --> Step13[In hóa đơn giao khách] --> EndSuccess([Kết thúc lượt chơi])
```

---

#### 2.4.3.4. Quy trình gửi yêu cầu và duyệt đổi lịch / hủy sân

```mermaid
flowchart TD
    Start([Khách muốn thay đổi]) --> Step1[Truy cập Lịch sử đặt sân trên Web/Mini App]
    Step1 --> Step2{Chọn loại yêu cầu?}
    Step2 -- Đổi lịch chơi --> Step3[Chọn ngày và khung giờ mới muốn chuyển sang]
    Step2 -- Hủy đặt sân --> Step4[Nhập lý do xin hủy sân]
    Step3 --> Step5[Gửi yêu cầu lên hệ thống]
    Step4 --> Step5
    Step5 --> Step6[Quản lý cơ sở nhận thông báo và xem xét lý do]
    Step6 --> Step7{Quản lý chấp thuận hay từ chối?}
    Step7 -- Từ chối --> Step8[Gửi email thông báo từ chối kèm lý do phản hồi] --> End([Kết thúc])
    Step7 -- Phê duyệt Đổi lịch --> Step9[Hệ thống dời lịch sang giờ mới, giải phóng giờ cũ] --> Step11[Gửi phiếu đặt sân và mã QR mới qua Email] --> End
    Step7 -- Phê duyệt Hủy sân --> Step10[Tính tiền hoàn cọc theo chính sách, giải phóng sân cũ] --> Step12[Thực hiện hoàn tiền qua tài khoản & gửi email] --> End
```

---

### 2.4.4. Biểu đồ tuần tự (Sequence Diagram)

#### 2.4.4.1. Biểu đồ tuần tự Đăng nhập và Phân quyền người dùng

```mermaid
sequenceDiagram
    actor User as Người dùng (Admin / Manager / Staff / Customer)
    participant Client as Ứng dụng Web / Zalo Mini App
    participant Route as Auth Route & Controller
    participant Service as Staff / User Service
    participant DB as Cơ sở dữ liệu (Prisma / SQLite)

    Note over User, Client: XỬ LÝ MÁY KHÁCH (CLIENT)
    User->>Client: Nhập Email và Mật khẩu, bấm "Đăng nhập"
    Client->>Client: Kiểm tra định dạng Email và độ dài mật khẩu

    Note over Client, DB: XỬ LÝ MÁY CHỦ (SERVER)
    Client->>Route: POST /api/auth/login (email, password)
    Route->>Service: authenticateUser(email, password)
    Service->>DB: findUnique User by email
    DB-->>Service: Trả về thông tin người dùng & mật khẩu băm
    
    alt Trường hợp tài khoản không tồn tại hoặc bị khóa
        Service-->>Route: Throw AppError(401, "Tài khoản không hợp lệ hoặc đã bị khóa")
        Route-->>Client: HTTP 401 Unauthorized
        Client-->>User: Hiển thị thông báo lỗi đăng nhập
    else Tài khoản tồn tại
        Service->>Service: So khớp mật khẩu với bcrypt.compare()
        alt Mật khẩu không chính xác
            Service-->>Route: Throw AppError(401, "Mật khẩu không chính xác")
            Route-->>Client: HTTP 401 Unauthorized
            Client-->>User: Hiển thị thông báo sai mật khẩu
        else Mật khẩu chính xác
            Service->>Service: Khởi tạo Access Token (JWT) & Refresh Token kèm Vai trò (Role)
            Service->>DB: Lưu Refresh Token vào CSDL
            Service-->>Route: Trả về { user, accessToken, refreshToken }
            Route-->>Client: HTTP 200 OK kèm Token & Thông tin phân quyền
            
            Note over User, Client: XỬ LÝ MÁY KHÁCH (CLIENT)
            Client->>Client: Lưu accessToken vào localStorage
            Client->>Client: Điều hướng giao diện dựa theo Role (Admin/Manager/Staff vào Admin Layout, Customer vào Portal)
            Client-->>User: Hiển thị giao diện làm việc tương ứng
        end
    end
```

**Bảng 2.6: Mô tả biểu đồ tuần tự Đăng nhập và Phân quyền**

| Thành phần | Nội dung chi tiết |
|:---|:---|
| **Tên chức năng** | Đăng nhập và Phân quyền người dùng |
| **Tác nhân** | Quản trị viên, Quản lý cơ sở, Nhân viên trực sân, Khách hàng |
| **Điều kiện đầu vào** | Người dùng đã có tài khoản trên hệ thống. |
| **Luồng sự kiện chính** | **1.** Người dùng nhập Email và Mật khẩu trên giao diện và bấm Đăng nhập.<br/>**2.** Client gửi yêu cầu HTTP POST tới API `/api/auth/login`.<br/>**3.** Backend kiểm tra sự tồn tại của Email trong CSDL và so khớp chuỗi băm mật khẩu bằng thư viện `bcrypt`.<br/>**4.** Nếu thông tin chính xác, Backend tạo cặp khóa JWT (Access Token & Refresh Token) mang thông tin `userId` và `role`.<br/>**5.** Client nhận Token, lưu trữ vào bộ nhớ cục bộ (`localStorage`) và tự động kích hoạt bộ định tuyến hiển thị menu chức năng đúng theo quyền hạn. |
| **Luồng rẽ nhánh** | **A1: Tài khoản không tồn tại hoặc đã bị khóa:** Hệ thống trả về mã lỗi 401, hiển thị thông báo "Tài khoản không hợp lệ hoặc đã bị vô hiệu hóa".<br/>**A2: Nhập sai mật khẩu:** Hệ thống trả về mã lỗi 401, hiển thị thông báo "Mật khẩu không chính xác, vui lòng thử lại". |

---

#### 2.4.4.2. Biểu đồ tuần tự Đặt lịch sân và Thanh toán cọc qua VNPay / VietQR

```mermaid
sequenceDiagram
    actor Customer as Khách hàng
    participant Web as Web Portal / Mini App
    participant BookingAPI as Booking Request Service
    participant VNPayGateway as Cổng thanh toán VNPay
    participant DB as Cơ sở dữ liệu (Prisma)

    Note over Customer, Web: XỬ LÝ MÁY KHÁCH (CLIENT)
    Customer->>Web: Chọn sân, ngày, khung giờ & Bấm "Đặt sân"
    
    Note over Web, DB: XỬ LÝ MÁY CHỦ (SERVER)
    Web->>BookingAPI: POST /api/booking-requests/public (courtId, timeSlot, ...)
    BookingAPI->>DB: Kiểm tra xung đột lịch và tình trạng sân
    
    alt Khung giờ đã bị trùng
        DB-->>BookingAPI: Đã có đơn đặt đang hoạt động
        BookingAPI-->>Web: HTTP 400 Bad Request ("Khung giờ đã được giữ")
        Web-->>Customer: Báo lỗi khung giờ bị trùng
    else Khung giờ hợp lệ
        BookingAPI->>DB: Tạo bản ghi BookingRequest trạng thái PENDING (Slot Lock 15p)
        DB-->>BookingAPI: Lưu thành công
        BookingAPI-->>Web: Trả về thông tin đơn & Yêu cầu thanh toán cọc
        
        Customer->>Web: Chọn phương thức thanh toán "VNPay"
        Web->>BookingAPI: POST /api/vnpay/create-payment (orderId, depositAmount)
        BookingAPI->>BookingAPI: Sinh chữ ký bảo mật checksum HMAC-SHA512 & URL VNPay
        BookingAPI-->>Web: Trả về liên kết vnpayPaymentUrl
        
        Web->>VNPayGateway: Chuyển hướng trình duyệt sang cổng thanh toán VNPay
        Customer->>VNPayGateway: Nhập thông tin thẻ / Quét mã QR VNPay để thanh toán
        
        VNPayGateway->>BookingAPI: Gửi tín hiệu ngầm IPN Webhook (vnp_ResponseCode, vnp_TxnRef)
        BookingAPI->>BookingAPI: Kiểm tra tính hợp lệ của chữ ký Checksum
        alt Giao dịch VNPay thành công (ResponseCode = 00)
            BookingAPI->>DB: Cập nhật PaymentStatus = 'PAID', sinh mã CheckInToken
            DB-->>BookingAPI: Đã cập nhật
            BookingAPI-->>VNPayGateway: Phản hồi RspCode 00 (Xác nhận thành công)
            VNPayGateway-->>Web: Chuyển hướng khách về trang kết quả thành công
            Web-->>Customer: Hiển thị phiếu đặt sân kèm mã QR Check-in & gửi Email
        else Giao dịch VNPay thất bại / Khách hủy
            BookingAPI->>DB: Cập nhật PaymentStatus = 'FAILED'
            VNPayGateway-->>Web: Chuyển hướng về trang báo lỗi thanh toán
            Web-->>Customer: Hiển thị thông báo thất bại, cho phép chọn lại hình thức thanh toán
        end
    end
```

---

#### 2.4.4.3. Biểu đồ tuần tự Nhân viên duyệt yêu cầu đặt sân và cấp mã QR Check-in

```mermaid
sequenceDiagram
    actor Staff as Nhân viên / Quản lý
    participant UI as Giao diện Quản trị
    participant BookingService as Booking Service
    participant EmailService as Notification Service (SMTP)
    participant DB as CSDL Prisma

    Staff->>UI: Truy cập trang "Yêu cầu đặt sân", lọc đơn PENDING
    UI->>BookingService: GET /api/booking-requests?status=PENDING
    BookingService->>DB: Truy vấn danh sách đơn kèm thông tin khách và thanh toán
    DB-->>BookingService: Trả về danh sách đơn
    BookingService-->>UI: Hiển thị danh sách trên bảng điều khiển

    Staff->>UI: Kiểm tra bằng chứng thanh toán & bấm "Phê duyệt"
    UI->>BookingService: PUT /api/booking-requests/:id/status (status: 'APPROVED')
    
    BookingService->>DB: Chuyển trạng thái đơn sang APPROVED
    BookingService->>DB: Tạo bản ghi Lịch đặt chính thức (Booking) & Cấp mã QR CheckInToken
    DB-->>BookingService: Lưu thành công
    
    BookingService->>EmailService: Gửi email tự động xác nhận đặt sân kèm hình ảnh QR Code
    EmailService-->>BookingService: Đã gửi email thành công
    BookingService-->>UI: HTTP 200 OK ("Duyệt đơn và cấp mã thành công")
    UI-->>Staff: Cập nhật danh sách trên màn hình
```

---

#### 2.4.4.4. Biểu đồ tuần tự Tương tác và Tra cứu qua Trợ lý ảo AI Gemini

```mermaid
sequenceDiagram
    actor Customer as Khách hàng / Khách vãng lai
    participant ChatWidget as Hộp thoại Trợ lý ảo (Frontend)
    participant ChatbotAPI as Chatbot Route & Controller
    participant Gemini as Google Gemini 1.5 Flash API
    participant DB as CSDL Prisma

    Customer->>ChatWidget: Nhập câu hỏi (Ví dụ: "Chiều mai từ 17h đến 19h sân nào còn trống không?")
    ChatWidget->>ChatbotAPI: POST /api/chatbot/ask (message)
    
    ChatbotAPI->>DB: Lấy dữ liệu ngữ cảnh (Danh sách cơ sở, bảng giá, trạng thái sân chiều mai)
    DB-->>ChatbotAPI: Trả về dữ liệu thực tế tại thời điểm hiện tại
    
    ChatbotAPI->>ChatbotAPI: Chuẩn bị System Prompt gắn kèm dữ liệu ngữ cảnh thời gian thực
    ChatbotAPI->>Gemini: Gửi Prompt và lịch sử chat qua SDK Google GenAI
    Gemini-->>ChatbotAPI: Phản hồi câu trả lời tự nhiên, gợi ý sân trống cụ thể và giá tiền
    
    ChatbotAPI-->>ChatWidget: HTTP 200 OK (Nội dung tin nhắn trả lời)
    ChatWidget-->>Customer: Hiển thị câu trả lời và đường dẫn đặt sân nhanh
```

---

#### 2.4.4.5. Biểu đồ tuần tự Lập hóa đơn dịch vụ POS và Kết chuyển doanh thu

```mermaid
sequenceDiagram
    actor Staff as Nhân viên thu ngân
    participant POS as Giao diện Bán hàng POS
    participant InvoiceAPI as Invoice Service
    participant DB as CSDL Prisma

    Staff->>POS: Bấm "Thanh toán lượt chơi" cho Sân đang sử dụng
    POS->>InvoiceAPI: Lấy thông tin thời gian chơi và các mặt hàng phụ trợ đã dùng
    InvoiceAPI->>DB: Truy vấn Booking & Chi tiết mặt hàng
    DB-->>InvoiceAPI: Trả về dữ liệu
    InvoiceAPI-->>POS: Hiển thị bảng kê chi tiết hóa đơn (Tiền giờ + Hàng hóa - Tiền cọc)
    
    Staff->>POS: Thêm các sản phẩm mua thêm lúc về (nước, cầu) & Chọn "Hoàn tất thanh toán"
    Staff->>POS: Chọn phương thức thu phần còn lại: "Tiền mặt" hoặc "VietQR"
    
    POS->>InvoiceAPI: POST /api/invoices (bookingId, items, paymentMethod, finalAmount)
    InvoiceAPI->>DB: $transaction: Tạo Hóa đơn (Invoice), Trừ kho hàng, Đổi trạng thái Booking = COMPLETED
    DB-->>InvoiceAPI: Ghi nhận thành công
    
    InvoiceAPI->>DB: Tính 5% tổng hóa đơn -> Cộng điểm thưởng Loyalty vào tài khoản khách
    DB-->>InvoiceAPI: Đã cộng điểm thưởng
    
    InvoiceAPI-->>POS: Trả về hóa đơn hoàn tất kèm mã in
    POS-->>Staff: Mở giao diện in phiếu thanh toán nhiệt cho khách
```
