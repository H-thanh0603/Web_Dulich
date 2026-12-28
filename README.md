# BảnMây Travel

Website giới thiệu xe cabin, homestay, xe máy và lịch trình săn mây, với API nhận đơn và trang quản trị dùng chung cơ sở dữ liệu SQLite.

## Đất & Lửa

Chạy `pnpm dev` và mở `/dat-va-lua/` trên địa chỉ Vite in ra để xem website đặt lịch làm gốm. Lịch và giá là dữ liệu mẫu. Lượt đặt thử chỉ lưu trên trình duyệt hiện tại.

## Chạy dự án

1. Cài Node.js 26.15.1 trở lên và pnpm. Chạy `pnpm install --frozen-lockfile`.
2. Chạy `pnpm admin:key`. Cất khóa quản trị trong trình quản lý mật khẩu, rồi lưu dòng `BANMAY_ADMIN_KEY_SHA256=…` do lệnh in ra vào tệp `.env`. Tệp này được Git bỏ qua.
3. Chạy `pnpm dev`, mở địa chỉ localhost Vite in ra. Nhân viên đăng nhập tại `/admin` bằng khóa ở bước 2. SQLite mặc định nằm tại `.data/banmay.sqlite`.
4. Chạy `pnpm test`, `pnpm exec oxlint --format json` và `pnpm build` trước khi giao bản dựng. Dùng `pnpm start` để kiểm tra bản dựng cùng API tại `http://127.0.0.1:4173`.

## Triển khai có đơn thật

Chạy một tiến trình Node trên máy chủ có ổ đĩa bền vững. Dùng reverse proxy HTTPS chuyển tiếp trang và `/api/*` về cổng nội bộ của cùng tiến trình.

```dotenv
NODE_ENV=production
BANMAY_ORIGIN=https://travel.example.com
BANMAY_DB=/srv/banmay-data/banmay.sqlite
BANMAY_ADMIN_KEY_SHA256=gia_tri_tu_lenh_admin_key
PORT=4173
```

Để ô tìm nhanh (Ctrl+K) dùng Jev AI, thêm `TYPESAFE_API_KEY=…` vào `.env`. Khóa chỉ nằm trên máy chủ. Không có khóa thì ô tìm vẫn chạy bằng bộ luật từ khóa. Máy chủ giới hạn 5.000 lượt hỏi Jev mỗi ngày.

Chatbot ở góc phải dưới trả lời bằng Claude khi có `ANTHROPIC_API_KEY=…` trong `.env` (mô hình `claude-opus-5-6`, cần lưu dữ liệu 30 ngày). Không có khóa này thì chatbot dùng Jev và câu trả lời soạn sẵn. Giới hạn 300 tin nhắn mỗi ngày cho cả trang.

Sau khi thiết lập biến môi trường, chạy `pnpm build` rồi `pnpm start`. Nếu proxy đặt lại `X-Real-IP` từ địa chỉ kết nối và là đường vào duy nhất, bật `BANMAY_TRUST_PROXY=1` để giới hạn yêu cầu theo IP. Giữ SQLite ngoài thư mục `dist` và chỉ cấp quyền đọc/ghi cho người chạy dịch vụ. Cấu hình hosting tĩnh trong repo chỉ phục vụ frontend. Để nhận đơn trên một tên miền đang dùng hosting tĩnh, cần chuyển sang máy chủ Node cùng origin hoặc cấu hình proxy `/api/*` về API có ổ đĩa bền vững.

## Bàn giao vận hành

1. Xác nhận danh mục, giá, sức chứa, tuyến xe và thông tin liên hệ với khách hàng trước khi mở nhận đơn. Trang quản trị dùng mục **Homestay & Dịch vụ** để quản lý sức chứa theo ngày và giá. Giá mới được áp dụng cho gói hiện tại theo phần chênh lệch.
2. Kiểm tra bằng hai trình duyệt độc lập. Khách gửi yêu cầu, nhận mã rồi tra cứu bằng mã cùng số điện thoại. Nhân viên mở **Đơn đặt chỗ**, kiểm tra với nhà cung cấp và xác nhận hoặc hủy.
3. Giữ chỗ nội bộ cho dịch vụ có sức chứa và khoang đã chọn hết hạn sau 24 giờ nếu chưa xác nhận. Combo theo tuyến, lịch trình riêng, phụ dịch vụ và đơn thủ công cần được nhân viên đối chiếu với nhà cung cấp. Dự báo biển mây được ghi là mô phỏng. Website tiếp nhận yêu cầu và hỗ trợ xác nhận thủ công.
4. Duyệt đánh giá trong trang quản trị trước khi đăng. Xác nhận nội dung trang **Quyền riêng tư**, thời hạn giữ dữ liệu và quy trình xóa với người vận hành.
5. Sao lưu SQLite định kỳ bằng công cụ backup của SQLite. Bản JSON trong quản trị dùng để đối soát, có chứa thông tin khách và cần được lưu riêng. Nếu từng nhận đơn thật trên bản cũ, hãy đối soát dữ liệu từ trình duyệt gốc trước khi thay bản triển khai và nhập lại các đơn cần xử lý qua **Tạo đơn thủ công**. Bản mới không tự gửi dữ liệu cũ trong trình duyệt lên máy chủ.
