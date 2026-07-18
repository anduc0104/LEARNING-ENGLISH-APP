# 🚀 LinguaLoop Tiếng Pháp — Ứng Dụng Học Tiếng Pháp Thông Minh & Cá Nhân Hóa

Chào mừng bạn đến với **LinguaLoop French**, phiên bản học tiếng Pháp được thiết kế độc lập giúp bạn làm chủ từ vựng bằng phương pháp khoa học **Lặp lại ngắt quãng (Spaced Repetition System - SRS)** và **Chủ động gợi nhớ (Active Recall)**.

Hệ thống được chạy trên các container Docker riêng biệt để không gây ảnh hưởng đến tiến trình học tiếng Anh của bạn.

---

## 🗺️ 1. Hướng dẫn chạy nhanh (Docker Compose)

Để khởi chạy phiên bản tiếng Pháp, hãy chạy lệnh Docker Compose sau tại thư mục gốc của dự án:

```bash
docker compose -f docker-compose.french.yml up -d --build
```

### 📡 Thông tin kết nối & Cổng dịch vụ:
*   **Giao diện người dùng (Frontend)**: `http://localhost:3002`
*   **Cổng API (Backend Health Check)**: `http://localhost:5002/health`
*   **Cơ sở dữ liệu (MySQL)**: Cổng `3309` (Tên DB: `french_learning_app`)
*   **Redis Cache**: Cổng `6380`

### 💻 Tài khoản dùng thử mặc định:
*   **Tài khoản User**: `demo@example.com` / mật khẩu: `demo123`
*   **Tài khoản Admin**: `admin@example.com` / mật khẩu: `admin123`

Để dừng ứng dụng tiếng Pháp:
```bash
docker compose -f docker-compose.french.yml down
```

---

## 📋 2. Định dạng JSON mẫu cho thẻ học từ vựng tiếng Pháp

Hệ thống hiện tại hỗ trợ tốt nhất loại thẻ học từ vựng (`vocabulary`) cho màn hình học từ mới. Dưới đây là mẫu JSON tiếng Pháp chuẩn để bạn nhập hàng loạt (Bulk Import):

```json
[
  {
    "cardType": "vocabulary",
    "frontContent": {
      "word": "Apprendre",
      "phonetic": "/ap.ʁɑ̃dʁ/"
    },
    "backContent": {
      "meaning": "học, học hỏi",
      "partOfSpeech": "verb",
      "example": "J'aime apprendre le français chaque jour.",
      "exampleMeaning": "Tôi thích học tiếng Pháp mỗi ngày."
    }
  },
  {
    "cardType": "vocabulary",
    "frontContent": {
      "word": "Bienveillant",
      "phonetic": "/bjɛ̃.vɛ.jɑ̃/"
    },
    "backContent": {
      "meaning": "nhân từ, rộng lượng, thân thiện",
      "partOfSpeech": "adjective",
      "example": "Notre professeur est très bienveillant avec les élèves.",
      "exampleMeaning": "Giáo viên của chúng tôi rất nhân từ với học sinh."
    }
  }
]
```

---

## 🤖 3. Prompt AI để tự tạo thêm dữ liệu thẻ học tiếng Pháp mới

> [!TIP]
> Bạn có thể sao chép đoạn prompt tiếng Pháp dưới đây và gửi cho các mô hình AI (như ChatGPT, Gemini, Claude) để yêu cầu tạo nhanh các bộ từ vựng chuẩn chỉnh dưới dạng JSON để import trực tiếp vào ứng dụng học tập.

```text
Bạn là một trợ lý AI chuyên gia biên soạn học liệu tiếng Pháp xuất sắc. Hãy thiết kế danh sách các thẻ học tiếng Pháp dưới dạng JSON mảng (Array of Objects) để tôi import vào ứng dụng học tập cá nhân.

Yêu cầu chi tiết:
1. Chủ đề bài học: [NHẬP CHỦ ĐỀ Ở ĐÂY - Ví dụ: Tiếng Pháp giao tiếp cơ bản / Từ vựng DELF B2 / Từ vựng ẩm thực Pháp...]
2. Số lượng thẻ: [NHẬP SỐ LƯỢNG - Ví dụ: 10 thẻ]
3. Trình độ học viên: [NHẬP CẤP ĐỘ - Ví dụ: A2 / B1 / B2...]
4. Định dạng đầu ra: CHỈ trả về một chuỗi JSON hợp lệ chứa một mảng các đối tượng thẻ học nằm trong một block code duy nhất. KHÔNG giải thích gì thêm ngoài block code JSON này.
5. Cấu trúc mỗi đối tượng thẻ học trong mảng phải tuân thủ nghiêm ngặt theo cấu trúc cardType dưới đây (chỉ tạo các thẻ từ vựng):

### Từ vựng ("cardType": "vocabulary")
- "cardType": "vocabulary"
- "frontContent": { "word": "[Từ/Cụm từ tiếng Pháp]", "phonetic": "[Phiên âm quốc tế IPA tiếng Pháp]" }
- "backContent": { "meaning": "[Nghĩa tiếng Việt]", "partOfSpeech": "[Loại từ: noun/verb/adjective/adverb/phrase...]", "example": "[Ví dụ tiếng Pháp sử dụng từ này]", "exampleMeaning": "[Dịch nghĩa ví dụ sang tiếng Việt]" }

LƯU Ý QUAN TRỌNG: Hãy đảm bảo cú pháp JSON hoàn toàn chuẩn xác, không bị lỗi cú pháp, các dấu ngoặc đóng mở đầy đủ và không thừa dấu phẩy ở cuối phần tử cuối cùng của mảng hoặc đối tượng để quá trình import tự động không gặp lỗi.
```
