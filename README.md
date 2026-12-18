# In thẻ giá ShopDunk

- `public/index.html`: trang in thẻ giá (ảnh, dữ liệu dự phòng đã nhúng sẵn).
- `api/sd.js`: hàm đọc tên, giá, màu mới nhất từ trang sản phẩm shopdunk.com (`/api/sd?slug=...`). Chỉ đọc shopdunk.com.
- `src/`: mẫu trang và script build (`python3 build.py products.csv tpl.html out.html <thư mục ảnh> <thư mục img> inline`).

Vercel tự đưa lên mỗi khi có thay đổi trên nhánh `main`.

## Bộ đếm lượt truy cập

`api/count.js` cộng 1 lượt cho mỗi phiên trình duyệt, lưu trong Upstash Redis (Vercel Storage, gói Free). Biến môi trường: `KV_REST_API_URL`, `KV_REST_API_TOKEN`. Sau khi đổi biến môi trường cần triển khai lại.
