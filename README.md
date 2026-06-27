# STORECar - Hệ thống Định giá và Mua Bán Xe Ô Tô Cũ Bằng AI

STORECar là một nền tảng thương mại điện tử chuyên biệt dành cho thị trường xe ô tô cũ. Hệ thống tích hợp công nghệ trí tuệ nhân tạo (AI) để tự động định giá xe dựa trên dữ liệu thu thập theo thời gian thực từ thị trường, kết hợp cùng quy trình thẩm định 150 điểm chuẩn xác, mang lại trải nghiệm minh bạch và tối ưu nhất cho cả người mua lẫn người bán.

## 🚀 Các Tính năng Cốt lõi (Core Features)

### 1. Định giá xe tự động (Dynamic AI Pricing)
- **Thu thập dữ liệu thông minh (Web Crawler):** Hệ thống được tích hợp một Microservice Crawler tự động cào dữ liệu xe cũ từ các chợ xe lớn (Bonbanh, Chotot).
- **Bộ lọc & Làm sạch dữ liệu (ETL Pipeline):** Dữ liệu thô được tự động chuẩn hóa, loại bỏ nhiễu và chuyển đổi về định dạng chuẩn làm kho dữ liệu tham chiếu (Market Data).
- **Thuật toán định giá:** Sử dụng dữ liệu tham chiếu kết hợp hệ số khấu hao năm, hao mòn ODO và tình trạng kỹ thuật thực tế để xuất ra **Giá Đề Xuất** sát với giá thị trường nhất.

### 2. Quy trình Quản lý Nghiệp vụ chuyên sâu (ERP Pipeline)
Luồng bán xe/định giá được số hóa thành quy trình 8 bước chuyên nghiệp:
`Pending` -> `Contacted` -> `Inspecting` -> `Pricing` -> `Approved` -> `Published` -> `Sold` -> `Transaction`

### 3. Hệ thống Phân quyền Đa người dùng (RBAC)
Hỗ trợ 5 vai trò (Roles) với các Dashboard chuyên biệt:
- **Khách hàng (Customer):** Đăng bán xe, xem tiến độ định giá, quản lý hồ sơ bảo mật.
- **Kỹ thuật viên (Technician):** Chịu trách nhiệm kiểm tra, đánh giá 150 điểm kỹ thuật của xe.
- **Nhân viên thu mua (Purchasing Staff):** Chốt giá cuối cùng dựa trên đề xuất của AI và Kỹ thuật viên.
- **Quản lý (Manager):** Duyệt giá và quyết định đăng bán (Publish) lên sàn.
- **Quản trị viên (Admin):** Quản lý toàn bộ nhân sự, người dùng, xem báo cáo thống kê doanh thu (Analytics).

### 4. Tối ưu hóa SEO (Search Engine Optimization)
- Tích hợp **React Helmet Async** để thay đổi thẻ Meta Description, Open Graph (OG) linh hoạt theo từng chiếc xe cụ thể.
- Hệ thống backend tự động sinh file **Sitemap.xml** thời gian thực (Real-time) cho các xe trạng thái đang bán (`published`) giúp Google Bot lập chỉ mục dễ dàng.

### 5. Hạ tầng và Bảo mật chuẩn Doanh nghiệp
- Tách biệt tiến trình Crawler thành luồng xử lý độc lập để không gây nghẽn Web Server API.
- Hỗ trợ chạy ứng dụng bằng **PM2 Cluster Mode** để tận dụng tối đa sức mạnh đa luồng CPU.
- Giới hạn kích thước tải trọng (Payload Limit) xuống 5MB chống tấn công tràn bộ nhớ.
- Bảo mật xác thực qua JSON Web Token (JWT) và mã hóa mật khẩu bằng Bcrypt.

---

## 🛠 Ngăn xếp Công nghệ (Tech Stack)

### Frontend (Client)
- **Framework:** React.js (Sử dụng Vite để Build nhanh).
- **Styling:** Tailwind CSS (Responsive Design cực chuẩn).
- **Routing:** React Router v6.
- **Biểu đồ:** Recharts.
- **Khác:** Lucide React (Icons), React Hot Toast, React Helmet Async.

### Backend (Server)
- **Runtime:** Node.js.
- **Framework:** Express.js (RESTful API).
- **Database:** MongoDB (Sử dụng Mongoose ODM).
- **Background Tasks:** Node-Cron (Hẹn giờ cào dữ liệu).
- **Scraping Tool:** Cheerio / Axios.

---

## 💻 Cài đặt & Vận hành (Local Development)

### Yêu cầu trước khi cài đặt:
- Cài đặt Node.js (Phiên bản 18+ khuyến nghị).
- Cài đặt MongoDB (Hoặc sử dụng chuỗi kết nối MongoDB Atlas).

### Bước 1: Khởi động Backend
```bash
cd backend
npm install
# Tạo file .env và cấu hình PORT, MONGO_URI, JWT_SECRET
npm run dev
```

### Bước 2: Khởi động Frontend
```bash
cd frontend
npm install
npm run dev
```

> **Lưu ý triển khai thực tế (Production):** Nên sử dụng lệnh `pm2 start server.js -i max` cho Backend để chạy ở chế độ Cluster.

---

