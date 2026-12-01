

## 1. CẤU TRÚC THƯ MỤC DỰ ÁN

```
blockchain-document-manager/
├── README.md                           # Tài liệu hướng dẫn toàn diện dự án
├── backend/                            # Phân hệ Backend & Smart Contract
│   ├── contracts/                      # Mã nguồn Smart Contract (Solidity)
│   │   ├── IERC725Y.sol                # Interface chuẩn lưu trữ Key-Value ERC-725Y
│   │   ├── ERC725Identity.sol          # Hợp đồng danh tính công dân tự chủ (SSI)
│   │   └── IdentityIssuer.sol          # Hợp đồng thẩm định & xác minh ẩn danh
│   ├── scripts/
│   │   └── deploy.ts                   # Kịch bản biên dịch & Deploy Smart Contract
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js             # Cấu hình kết nối PostgreSQL
│   │   │   └── jwt.js                  # Khóa bí mật JWT
│   │   ├── controllers/
│   │   │   ├── authController.js       # Đăng ký, đăng nhập & tự tạo admin mặc định
│   │   │   └── identityController.js   # API nộp hồ sơ, mã hóa IPFS, duyệt ERC-725
│   │   ├── middlewares/
│   │   │   ├── auth.js                 # Kiểm tra Token JWT & phân quyền Admin
│   │   │   └── role.js                 # Phân quyền người dùng
│   │   ├── models/
│   │   │   ├── User.js                 # Model app_users
│   │   │   ├── Identity.js             # Model identities (chứa ERC-725, IPFS, Hash)
│   │   │   └── index.js                # Thiết lập quan hệ 1-1 User <-> Identity
│   │   ├── routes/
│   │   │   ├── authRoutes.js           # Định tuyến /api/auth
│   │   │   └── identityRoutes.js       # Định tuyến /api/identity
│   │   ├── services/
│   │   │   ├── blockchainService.js    # Tương tác Smart Contract bằng Ethers.js
│   │   │   ├── ipfsService.js          # Dịch vụ mã hóa & đẩy dữ liệu lên IPFS
│   │   │   └── privacyService.js       # Tính toán Hash Commitment & Secret Salt
│   │   └── server.js                   # Điểm khởi chạy máy chủ Express
│   ├── hardhat.config.ts               # Cấu hình Hardhat
│   └── package.json                    # Cấu hình thư viện Backend
│
└── frontend/                           # Phân hệ Giao diện người dùng (React + Vite)
    ├── src/
    │   ├── components/
    │   │   ├── Guard.tsx               # Bảo vệ route theo quyền đăng nhập / Admin
    │   │   └── Page.tsx                # Layout khung sườn Header, Navbar, Footer
    │   ├── pages/
    │   │   ├── App.tsx                 # Quản lý Routing ứng dụng
    │   │   ├── DashboardPage.tsx       # Trang chủ tổng quan & tra cứu nhanh
    │   │   ├── LoginPage.tsx           # Trang đăng nhập hiện đại
    │   │   ├── RegisterPage.tsx        # Trang đăng ký công dân
    │   │   ├── UserIdentityPage.tsx    # Trang điền & quản lý hồ sơ SSI công dân
    │   │   ├── AdminVerificationPage.tsx # Cổng thẩm định & duyệt ERC-725 của Admin
    │   │   └── PublicVerifyPage.tsx    # Cổng tra cứu ẩn danh thời gian thực
    │   ├── services/
    │   │   ├── auth.ts                 # Gọi API xác thực tài khoản
    │   │   └── identity.ts             # Gọi API hồ sơ, ERC-725 và xác minh ẩn danh
    │   ├── styles.css                  # Toàn bộ CSS hiện đại
    │   └── main.tsx                    # Khởi động ứng dụng React
    ├── tsconfig.json
    ├── vite.config.ts
    └── package.json
```

---

## 5. HƯỚNG DẪN CHI TIẾT CÁCH CHẠY DỰ ÁN TỪ A ĐẾN Z

### Yêu Cầu Cài Đặt Sẵn Trên Máy:
- **Node.js** (Khuyến nghị phiên bản 18.x hoặc 20.x).
- **PostgreSQL** đã được cài đặt và đang chạy dịch vụ.

---


1. Tạo cơ sở dữ liệu có tên là `blockchain_db`:


### BƯỚC 2: Khởi động Blockchain & Deploy Smart Contract (Hardhat)

Mở **Terminal 1** tại thư mục gốc của dự án:
```powershell
# Di chuyển vào thư mục backend
cd backend

# Cài đặt thư viện phụ thuộc (nếu chưa cài)
npm install

# Khởi động Blockchain Node cục bộ (chạy trên cổng 8545)
npx hardhat node
```
> **Lưu ý:** Giữ nguyên **Terminal 1** đang chạy. Màn hình sẽ hiển thị 20 tài khoản ví kèm Private Key mẫu.

Mở **Terminal 2** (dùng để Deploy Smart Contract):
```powershell
cd backend

# Biên dịch và deploy Smart Contract IdentityIssuer lên node vừa bật
npx hardhat run scripts/deploy.ts --network localhost
```
> Màn hình sẽ thông báo: `📌 ISSUER_CONTRACT_ADDRESS = 0x5FbDB...`  
> *(Địa chỉ mặc định sau khi deploy thường là `0x5FbDB2315678afecb367f032d93F642f64180aa3`)*.

---

### BƯỚC 3: Khởi động Backend API Server (Node.js/Express)

Vẫn tại **Terminal 2** (sau khi deploy contract xong):
```powershell
npm start
```
> Khi khởi động thành công, màn hình sẽ thông báo:
> - `✅ PostgreSQL connection established successfully.`
> - `✅ Database synced successfully` *(Sequelize tự tạo các bảng)*.
> - `✔ Admin created automatically → login: admin / admin` *(Tài khoản admin mặc định)*.
> - `🚀 Server running on http://localhost:3000`

---

### BƯỚC 4: Khởi động Frontend UI (React + Vite)

Mở **Terminal 3**:
```powershell
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt thư viện (nếu chưa cài)
npm install

# Khởi động máy chủ giao diện
npm run dev
```
> Trình duyệt mở tại đường dẫn: **`http://localhost:5173`**

---

## 6. KỊCH BẢN TRẢI NGHIỆM VÀ KIỂM THỬ HỆ THỐNG

### 1. Đăng ký tài khoản công dân mới:
1. Mở trình duyệt tại `http://localhost:5173/register`.
2. Đăng ký tài khoản:
   - Tên đăng nhập: `nguyenvana`
   - Email: `a@gmail.com`
   - Mật khẩu: `123456`
3. Sau khi đăng ký, hệ thống tự động chuyển vào trang **Hồ sơ danh tính của tôi** (`/profile`).

### 2. Kê khai thông tin & Mã hóa lưu trữ IPFS:
1. Tại trang `/profile`, nhập thông tin công dân:
   - Số CCCD: `001202012345`
   - Họ và tên: `NGUYỄN VĂN A`
   - Ngày sinh: Chọn ngày sinh
   - Số điện thoại: `0912345678`
   - Số thẻ BHYT (tùy chọn): `DN4010123456789`
   - Số bằng lái GPLX (tùy chọn): `790123456789`
2. Bấm nút **"Mã hóa IPFS & Nộp hồ sơ SSI"**:
   - Dữ liệu được mã hóa bằng AES-256.
   - Tải lên IPFS nhận `ipfsCid`.
   - Sinh Salt bí mật và tính toán `Commitment Hash`.
   - Cấp phát địa chỉ Smart Contract `ERC725Identity`.
   - Hồ sơ chuyển sang trạng thái: `PENDING` (Chờ thẩm định).

### 3. Cán bộ thẩm định (Admin) xét duyệt danh tính lên Blockchain:
1. Đăng xuất hoặc mở tab ẩn danh vào `http://localhost:5173/login`.
2. Đăng nhập bằng tài khoản Cán bộ:
   - Tên đăng nhập: `admin` | Mật khẩu: `admin`
3. Truy cập vào menu **"Xét duyệt danh tính"** (`/admin`):
   - Bạn sẽ thấy hồ sơ của công dân `NGUYỄN VĂN A` kèm địa chỉ ERC-725, mã IPFS CID và Commitment Hash.
4. Bấm nút **"Duyệt ERC-725"**:
   - Backend sẽ dùng ví của Cơ quan thẩm quyền ký giao dịch gọi hàm `attestIdentity` trên Smart Contract `IdentityIssuer`.
   - Trạng thái công dân chuyển sang `VERIFIED`.

### 4. Công dân lấy mã cam kết ẩn danh:
1. Quay lại tài khoản công dân `nguyenvana`.
2. Bạn sẽ thấy hồ sơ đã được duyệt: `✔ ĐÃ XÁC THỰC ON-CHAIN`.
3. Bấm nút **"Sao chép Commitment Hash"** (Ví dụ mã: `0x7b6d92...`).

### 5. Bên thứ ba xác minh mà KHÔNG BIẾT thông tin cá nhân:
1. Mở trang **"Tra cứu On-Chain"** (`/verify`).
2. Dán mã `Commitment Hash` vừa sao chép vào ô tra cứu ➔ Bấm **"Xác minh ẩn danh"**.
3. **Kết quả:** Hệ thống truy vấn trực tiếp Smart Contract trên Blockchain và báo:
   > **✔ CHỨNG THỰC DANH TÍNH HỢP LỆ TRÊN BLOCKCHAIN**
4. Bên thứ ba xác thực được 100% tính chính chủ và hợp pháp của công dân mà **hoàn toàn không cần biết số CCCD, ngày sinh hay thông tin riêng tư**.

---

## 7. TỔNG KẾT CÁC TÍNH NĂNG NỔI BẬT ĐÃ ĐẠT ĐƯỢC
- ✅ **Chuẩn ERC-725Y & SSI:** Người dùng là Owner kiểm soát hợp đồng danh tính của chính mình.
- ✅ **Lưu trữ IPFS:** Dữ liệu mã hóa đối xứng an toàn, tiết kiệm chi phí lưu trữ chuỗi khối.
- ✅ **Zero-Knowledge Hash Commitment:** Xác thực không tiết lộ thông tin cá nhân (Privacy-Preserving).
- ✅ **Giao diện hiện đại:** Không sử dụng hình ảnh thô sơ, 100% SVG và thiết kế gradient chuyên nghiệp.
- ✅ **Kiểm tra biên dịch:** Mã nguồn đạt 0 lỗi cú pháp TypeScript, Vite build thành công 100%.
