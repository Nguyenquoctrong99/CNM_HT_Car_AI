# MỤC LỤC CHI TIẾT BÁO CÁO TỐT NGHIỆP

---

## TÊN ĐỀ TÀI: XÂY DỰNG HỆ THỐNG ĐỊNH GIÁ VÀ THU MUA XE Ô TÔ CŨ
*(Ứng dụng mô hình tính toán giá tự động và thu thập dữ liệu thị trường)*

---

### LỜI CẢM ƠN
### TÓM TẮT (Tiếng Việt)
### ABSTRACT (Tiếng Anh)
### DANH MỤC TỪ VIẾT TẮT
### DANH MỤC HÌNH ẢNH
### DANH MỤC BẢNG BIỂU

---

### Chương 1. GIỚI THIỆU
* **1.1. Lý do chọn đề tài:** (Thực trạng thị trường xe ô tô cũ đang phát triển, những hạn chế trong quy trình định giá thủ công, cảm tính tại các đại lý thu mua; nhu cầu ứng dụng công nghệ để chuẩn hóa và minh bạch hóa quy trình).
* **1.2. Mục tiêu nghiên cứu:**
    * 1.2.1. Mục tiêu tổng quát (Xây dựng thành công hệ thống phần mềm hỗ trợ định giá xe khách quan dựa trên dữ liệu thị trường).
    * 1.2.2. Mục tiêu cụ thể (Tự động thu thập dữ liệu từ các sàn giao dịch; xây dựng thuật toán định giá động; số hóa quy trình thẩm định nội bộ).
* **1.3. Phạm vi nghiên cứu:** (Tập trung vào xe ô tô con tại thị trường Việt Nam; dữ liệu tham khảo từ các nền tảng phổ biến như Bonbanh, Chotot; hệ thống phục vụ nội bộ cho công ty/đại lý thu mua).
* **1.4. Đối tượng và phương pháp nghiên cứu:** (Nghiên cứu kỹ thuật Web Scraping, phương pháp định giá theo khấu hao và thị trường, công nghệ phát triển Web hiện đại).

### Chương 2. CƠ SỞ LÝ THUYẾT
* **2.1. Tổng quan về thị trường và quy trình định giá xe cũ:**
    * 2.1.1. Các tiêu chí ảnh hưởng đến giá trị xe (Năm sản xuất, ODO, tình trạng pin/động cơ, thương hiệu, độ hiếm, mức độ ưa chuộng).
    * 2.1.2. Quy trình thẩm định và thu mua truyền thống tại các đại lý.
* **2.2. Các phương pháp định giá xe ô tô:** (Định giá dựa trên khấu hao, định giá so sánh thị trường, yếu tố điều chỉnh động).
* **2.3. Tổng quan về kỹ thuật Web Scraping:** (Thu thập dữ liệu tự động, vai trò của dữ liệu lớn trong định giá).
* **2.4. Các hệ thống tương tự trên thị trường:** (Đánh giá giải pháp của các nền tảng hiện có và sự khác biệt của đề tài).

### Chương 3. PHÂN TÍCH YÊU CẦU
* **3.1. Phân tích hiện trạng và quy trình nghiệp vụ mới:** (Quy trình thẩm định có sự hỗ trợ của hệ thống đề xuất giá).
* **3.2. Phân tích yêu cầu chức năng:**
    * 3.2.1. Nhóm chức năng dành cho **Nhân viên thẩm định** (Nhập thông số xe, nhận đề xuất giá từ hệ thống, xem khoảng giá thị trường tham chiếu, xem lịch sử định giá).
    * 3.2.2. Nhóm chức năng dành cho **Quản lý** (Xem báo cáo thống kê Analytics tổng quan, quản lý danh mục xe/bảng giá gốc, quản trị người dùng, theo dõi lịch sử truy vấn).
    * 3.2.3. Nhóm chức năng **Hệ thống ngầm (Background Jobs)** (Tự động cào dữ liệu từ Bonbanh, Chotot; làm sạch và chuẩn hóa dữ liệu; cập nhật thông kê).
* **3.3. Phân tích yêu cầu phi chức năng:** (Độ chính xác của thuật toán, hiệu năng thu thập dữ liệu, bảo mật xác thực người dùng, giao diện Responsive thân thiện).

### Chương 4. THIẾT KẾ HỆ THỐNG
* **4.1. Thiết kế kiến trúc tổng thể:** (Mô hình Client-Server, kiến trúc hệ thống gồm Crawler - Backend API - Frontend Dashboard).
* **4.2. Thiết kế dữ liệu:**
    * 4.2.1. Mô hình ERD (Các thực thể: User, MarketCar, CarPriceList, PriceHistory, AITrainingData, Analytics...).
    * 4.2.2. Thiết kế NoSQL (Cấu trúc Document trong MongoDB, lợi ích khi lưu trữ dữ liệu cào không đồng nhất).
* **4.3. Thiết kế Ca sử dụng (Use Case):**
    * 4.3.1. Biểu đồ Use Case tổng quát.
    * 4.3.2. Đặc tả các Use Case cốt lõi (UC Định giá xe động, UC Quản lý dữ liệu thị trường, UC Xem thống kê).
* **4.4. Thiết kế logic định giá (Dynamic Pricing Engine):** (Sơ đồ khối thuật toán tính giá dựa trên giá niêm yết, hao mòn năm, phạt ODO, và các hệ số điều chỉnh).
* **4.5. Thiết kế giao diện (UI/UX):** (Mockup các màn hình: Dashboard định giá, Lịch sử, Báo cáo thống kê).

### Chương 5. GIẢI PHÁP CÔNG NGHỆ
* **5.1. Công nghệ Frontend:** (React.js kết hợp Tailwind CSS cho giao diện động và responsive).
* **5.2. Công nghệ Backend:** (Node.js, Express.js để xây dựng RESTful API hiệu năng cao).
* **5.3. Công nghệ Cơ sở dữ liệu:** (MongoDB & Mongoose ODB - phù hợp với dữ liệu phi cấu trúc từ web scraping).
* **5.4. Công nghệ Web Scraping & Background Tasks:** (Cheerio để bóc tách HTML, node-cron để lập lịch tự động cào dữ liệu).

### Chương 6. HIỆN THỰC VÀ TRIỂN KHAI
* **6.1. Hiện thực Pipeline thu thập dữ liệu thị trường:** (Chi tiết module cào dữ liệu từ Bonbanh/Chotot, bộ lọc làm sạch dữ liệu `cleanPipeline`).
* **6.2. Hiện thực module Định giá xe tự động:** (Triển khai logic `pricingCalculator` và kết hợp tra cứu dữ liệu xe tương tự từ DB).
* **6.3. Hiện thực REST API và bảo mật:** (Áp dụng JWT để xác thực, phân quyền theo Role).
* **6.4. Hiện thực Frontend Dashboard:** (Giao diện React tương tác, hiển thị biểu đồ thống kê Analytics).

### Chương 7. ĐÁNH GIÁ VÀ THẢO LUẬN
* **7.1. Kịch bản kiểm thử (Testing):**
    * 7.1.1. Kiểm thử thuật toán định giá (Đánh giá mức độ hợp lý của giá đề xuất so với thực tế ở các kịch bản khác nhau).
    * 7.1.2. Kiểm thử luồng dữ liệu Crawler (Kiểm tra khả năng lấy và chuẩn hóa dữ liệu khi cấu trúc web nguồn thay đổi).
* **7.2. Kết quả đạt được:** (Hệ thống hoạt động ổn định, cung cấp giá tham chiếu sát với thị trường, hỗ trợ tốt cho nhân viên).
* **7.3. Hạn chế của hệ thống:** (Chưa tích hợp Machine Learning phức tạp mà vẫn dùng Rule-based/Heuristic, phụ thuộc vào cấu trúc HTML của các trang web bên thứ 3).

### Chương 8. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN
* **8.1. Tóm tắt kết quả nghiên cứu.**
* **8.2. Hướng phát triển tương lai:** (Huấn luyện mô hình Machine Learning - Random Forest/XGBoost từ tập dữ liệu `AITrainingData` đã thu thập, phát triển ứng dụng di động cho nhân viên đi hiện trường, tích hợp AI nhận diện tình trạng xe qua hình ảnh).

---
### TÀI LIỆU THAM KHẢO
### PHỤ LỤC (Nếu có, ví dụ: Hướng dẫn cài đặt, một số đoạn code quan trọng)
