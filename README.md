# Read-Da-NovelApp

Ứng dụng đọc tiểu thuyết online và offline, tách rõ `backend` Express + Prisma + SQL Server và `frontend` Expo React Native bằng JavaScript thuần.

## Stack sử dụng

- Backend: Node.js, Express.js, Prisma ORM, SQL Server, JWT, bcrypt, Helmet, CORS, express-rate-limit, express-validator
- Frontend: React Native, Expo, React Navigation, Axios, Expo SecureStore, AsyncStorage
- Tooling: ESLint, Prettier

## Cấu trúc thư mục

```text
Read-Da-NovelApp/
├── backend/
├── docs/
│   └── superpowers/
├── frontend/
└── README.md
```

## Hướng dẫn cài backend

1. Mở terminal tại `Read-Da-NovelApp/backend`
2. Chạy `npm install`
3. Copy `.env.example` thành `.env`
4. Cập nhật `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
5. Chạy `npm run prisma:generate`
6. Chạy `npm run prisma:migrate`
7. Chạy `npm run prisma:seed`
8. Chạy `npm run dev`

## Hướng dẫn cài frontend

1. Mở terminal tại `Read-Da-NovelApp/frontend`
2. Chạy `npm install`
3. Nếu cần, tạo biến `EXPO_PUBLIC_API_BASE_URL`
4. Chạy `npm run start`
5. Dùng `npm run android`, `npm run ios`, hoặc `npm run web` khi cần

## Hướng dẫn tạo database SQL Server

1. Cài SQL Server và SQL Server Management Studio
2. Tạo database tên `NovelReaderDB`
3. Tài khoản ví dụ trong `.env.example` dùng user `sa`
4. Đảm bảo connection string bật `trustServerCertificate=true`

## Cấu hình `.env`

File mẫu đã có tại [backend/.env.example](D:\Read-Da-NovelApp\backend\.env.example).

## Prisma generate, migrate, seed

- `npm run prisma:generate`
- `npm run prisma:migrate`
- `npm run prisma:seed`

## Chạy backend Express

- `cd backend`
- `npm run dev`

## Chạy frontend Expo

- `cd frontend`
- `npm run start`

## Tài khoản mặc định

- Admin:
  - email: `admin@novelapp.com`
  - password: `Admin@123`
- User:
  - email: `user@novelapp.com`
  - password: `User@123`

## Test API bằng Postman

- Health: `GET /api/health`
- Auth: `register`, `login`, `refresh-token`, `me`
- Novels: `featured`, `latest`, `popular`, `search`, `detail`
- User flow: `favorites`, `histories`, `comments`, `ratings`, `reports`, `downloads`

Trong môi trường development, `forgot-password` có thể trả `resetToken` để test `reset-password` khi chưa tích hợp email service.

## Cách fix lỗi Prisma SQL Server thường gặp

- Kiểm tra `DATABASE_URL` có đúng host, port, database, user, password
- Chạy lại `npm run prisma:generate` sau khi thay schema
- Nếu migrate lỗi quyền, thử bằng tài khoản SQL Server có quyền tạo bảng
- Nếu client cũ, xóa `node_modules/.prisma` rồi generate lại

## Checklist chức năng

- Auth: đăng ký, đăng nhập, đăng xuất, refresh token, me, forgot or reset password
- Truyện: danh sách, nổi bật, mới cập nhật, phổ biến, tìm kiếm, lọc
- Đọc: chi tiết truyện, danh sách chương, đọc chương, chuyển chương, lưu tiến độ
- Cá nhân: yêu thích, lịch sử, hồ sơ, chỉnh sửa hồ sơ, đổi cài đặt đọc
- Offline: tải chương, đọc offline, xóa dữ liệu offline
- Cộng đồng: bình luận, đánh giá, báo cáo
- Quản trị: user list, block user, CRUD truyện, chương, thể loại, reports

## Checklist bảo mật

- Hash password bằng `bcrypt`
- JWT access và refresh token
- Lưu refresh token dạng hash
- Middleware auth, role, sanitize, validate, error handler
- `helmet`, `cors`, rate-limit cho auth
- Không trả password trong response

## Checklist lint và format

- Backend: `cd backend && npm run lint`
- Frontend: `cd frontend && npm run lint`
- Backend format: `cd backend && npm run format`
- Frontend format: `cd frontend && npm run format`

## Tài liệu liên quan

- Spec: [2026-06-02-read-da-novel-app-design.md](D:\Read-Da-NovelApp\docs\superpowers\specs\2026-06-02-read-da-novel-app-design.md)
- Plan: [2026-06-02-read-da-novel-app.md](D:\Read-Da-NovelApp\docs\superpowers\plans\2026-06-02-read-da-novel-app.md)
