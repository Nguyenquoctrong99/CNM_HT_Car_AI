# Thiết Kế Hệ Thống: Sơ đồ Lớp (Class Diagram)

Khác với mô hình ERD tập trung vào lưu trữ dữ liệu Database, **Sơ đồ Lớp (Class Diagram)** tập trung vào góc nhìn Lập trình Hướng đối tượng (OOP). Nó mô tả các đối tượng trong hệ thống, bao gồm **Thuộc tính (Attributes)** và **Phương thức hành động (Methods/Functions)** của chúng.

Dưới đây là Sơ đồ Class Diagram tổng quan cho hệ thống Định giá và Mua bán xe của bạn.

## 1. Sơ đồ Class Diagram (Mermaid)

```mermaid
classDiagram
    %% Định nghĩa các lớp (Classes)
    class User {
        -String _id
        -String name
        -String email
        -String phone
        -String password
        -String role
        +dangKy(name, email, phone, password) User
        +dangNhap(email, password) Token
        +capNhatThongTin(data) Boolean
        +doiMatKhau(newPassword) Boolean
    }

    class CarListing {
        -String _id
        -String brand
        -String model
        -Number year
        -Number mileage
        -Number desiredPrice
        -Number suggestedPrice
        -String status
        -Object technicalData
        +taoHoSoXe(data, userId) CarListing
        +layDanhSachXeDangBan(filters) List~CarListing~
        +capNhatTrangThai(status, note) Boolean
        +themDanhGiaKyThuat(data, technicianId) Boolean
    }

    class Transaction {
        -String _id
        -Number price
        -String paymentMethod
        -String status
        +taoGiaoDich(carId, sellerId, buyerId) Transaction
        +xuLyThanhToan() Boolean
        +hoanTatGiaoDich() Boolean
    }

    class AICrawlerService {
        -String sourceUrls
        -Number crawlInterval
        +batDauTienTrinhCaoDuLieu() void
        +caoDuLieuBonBanh() List~RawData~
        +caoDuLieuChoTot() List~RawData~
        +lamSachDuLieu(rawData) MarketCar
    }

    class AIPricingService {
        -String modelVersion
        -Number confidenceScore
        +duDoanGia(carFeatures, marketData) Number
        +huanLuyenLaiMoHinh(historicalData) Boolean
        +tinhKhauHao(year, mileage) Number
    }

    %% Quan hệ giữa các lớp (Relationships)
    User "1" -- "*" CarListing : creates >
    User "1" -- "*" CarListing : inspects >
    User "1" -- "*" Transaction : participates >
    CarListing "1" -- "1" Transaction : generates >
    
    %% Dependency (Phụ thuộc)
    AIPricingService ..> CarListing : evaluates
    AICrawlerService ..> AIPricingService : feeds market data
```

## 2. Giải thích Chi tiết các Lớp (Classes)

### 2.1. Lớp `User` (Người dùng)
- **Thuộc tính (Dấu `-` là private):** Chứa thông tin cá nhân cơ bản và phân quyền `role` (Admin, Khách hàng, Kỹ thuật viên...).
- **Phương thức (Dấu `+` là public):** 
  - `dangKy()`, `dangNhap()`: Dùng cho Authentication (Xác thực JWT).
  - `capNhatThongTin()`: Khách hàng cập nhật thông tin cá nhân.
  - `doiMatKhau()`: Thay đổi mật khẩu an toàn.

### 2.2. Lớp `CarListing` (Hồ sơ Xe)
- **Thuộc tính:** Chứa thông tin xe (Hãng, dòng, odo, giá) và trạng thái hiện tại (`pending`, `inspected`, `published`).
- **Phương thức:**
  - `taoHoSoXe()`: Khách hàng tạo yêu cầu định giá/bán xe mới.
  - `layDanhSachXeDangBan()`: Truy xuất danh sách xe đang bán ra trang chủ (có bộ lọc).
  - `themDanhGiaKyThuat()`: Kỹ thuật viên nhập kết quả đánh giá 150 điểm.
  - `capNhatTrangThai()`: Cập nhật luồng xử lý xe (từ chờ duyệt sang đang bán...).

### 2.3. Lớp `Transaction` (Giao dịch)
- **Thuộc tính:** Lưu trữ số tiền chốt bán, phương thức thanh toán, trạng thái giao dịch.
- **Phương thức:** 
  - `taoGiaoDich()`: Sinh ra khi một chiếc xe được đánh dấu là `sold`.
  - `xuLyThanhToan()`, `hoanTatGiaoDich()`: Chốt hợp đồng và ghi nhận doanh thu.

### 2.4. Lớp `AIPricingService` (Dịch vụ Định giá AI)
- Đây không phải là bảng lưu trữ Database mà là một **Service (Lớp xử lý Logic)**.
- **Phương thức:**
  - `duDoanGia()`: Nhận đầu vào là thông số xe (Năm, Odo, Hãng) và trả ra giá tiền đề xuất.
  - `huanLuyenLaiMoHinh()`: Lấy dữ liệu giao dịch cũ để huấn luyện lại Model AI cho chính xác hơn.
  - `tinhKhauHao()`: Thuật toán tính khấu hao dựa trên số km và năm tuổi.

### 2.5. Lớp `AICrawlerService` (Tiến trình thu thập dữ liệu)
- **Phương thức:**
  - `batDauTienTrinhCaoDuLieu()`: Lên lịch hẹn giờ tự động cào dữ liệu.
  - `caoDuLieuBonBanh()`, `caoDuLieuChoTot()`: Cào dữ liệu thô từ các chợ xe cũ.
  - `lamSachDuLieu()`: Làm sạch dữ liệu (Xóa ký tự thừa, quy đổi triệu đồng về VNĐ chuẩn) trước khi đưa vào cơ sở dữ liệu thị trường.

---
**💡 Mẹo vẽ trên Visual Paradigm / Draw.io:**
Khi vẽ biểu đồ này, bạn hãy vẽ các hình chữ nhật chia làm 3 ngăn: 
- **Ngăn 1 (Trên cùng):** Tên Class (VD: `User`)
- **Ngăn 2 (Giữa):** Thuộc tính (VD: `- name: String`)
- **Ngăn 3 (Dưới cùng):** Phương thức (VD: `+ dangNhap(email, password)`)
