# In thẻ giá ShopDunk

- `site/index.html`: trang in thẻ giá (ảnh, dữ liệu dự phòng đã nhúng sẵn).
- `netlify/functions/sd.mjs`: hàm đọc tên, giá, màu mới nhất từ trang sản phẩm shopdunk.com (`/api/sd?slug=...`). Chỉ đọc shopdunk.com.
- `src/`: mẫu trang và script build (`python3 build.py products.csv tpl.html out.html <thư mục ảnh> <thư mục img> inline`).

Netlify tự đưa lên mỗi khi có thay đổi trên nhánh `main`.
