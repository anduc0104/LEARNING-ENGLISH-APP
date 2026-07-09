# 🚀 LinguaLoop — Ứng Dụng Học Tiếng Anh Thông Minh & Cá Nhân Hóa

Chào mừng bạn đến với **LinguaLoop** (tên dự án: *English Learning App*), một nền tảng học tiếng Anh hiện đại giúp người dùng làm chủ từ vựng, ngữ pháp, mẫu câu và phát âm bằng phương pháp khoa học **Lặp lại ngắt quãng (Spaced Repetition System - SRS)** và **Chủ động gợi nhớ (Active Recall)**.

Hệ thống được thiết kế với giao diện cao cấp, trực quan, hỗ trợ nhiều loại thẻ học (flashcard) đa dạng từ từ vựng cơ bản đến bài tập trắc nghiệm phức tạp, giúp tối ưu hóa hiệu quả học tập mỗi ngày.

---

## 🗺️ 1. Tổng quan dự án

### 💡 Triết lý học tập cốt lõi
*   **Lặp lại ngắt quãng (Spaced Repetition)**: Tự động tính toán thời gian ôn tập tối ưu cho từng thẻ dựa trên câu trả lời của bạn, giúp ghi nhớ sâu và đưa kiến thức từ bộ nhớ ngắn hạn vào bộ nhớ dài hạn.
*   **Học tập đa phương thức (Multi-modal Learning)**: Không chỉ học mặt chữ, người dùng có thể luyện nghe (Web Speech API), luyện nói, thực hành điền từ vào chỗ trống, dịch thuật và làm bài trắc nghiệm.
*   **Tùy biến cao**: Dễ dàng tạo các bộ từ vựng cá nhân hoặc nhập hàng loạt từ vựng từ bên ngoài qua định dạng dữ liệu JSON tiêu chuẩn.

### 🎨 Ngôn ngữ thiết kế & Trải nghiệm người dùng
Ứng dụng sở hữu phong cách thiết kế **Premium Dark Mode & Glassmorphism**, đem lại trải nghiệm học tập lôi cuốn và hiện đại:
*   Các bảng điều khiển (panel) kính mờ tinh tế kết hợp hiệu ứng viền phát sáng nhẹ.
*   Giao diện responsive mượt mà trên cả desktop và mobile.
*   Các vi-hiệu ứng (micro-animations) sinh động khi tương tác với thẻ học.

---

## 🛠️ 2. Công nghệ sử dụng (Tech Stack)

### Frontend
*   **ReactJS** & **TypeScript**
*   **Vite** (công cụ build cực nhanh)
*   **Tailwind CSS** (hệ thống styling tiện lợi)
*   **Zustand** (quản lý state gọn nhẹ)
*   **React Router v7** (điều hướng trang)
*   **Web Speech API** (phát âm giọng đọc chuẩn bản xứ)

### Backend
*   **Node.js** & **Express.js** với **TypeScript**
*   **Sequelize ORM** (kết nối cơ sở dữ liệu)
*   **Zod** (validate dữ liệu đầu vào mạnh mẽ)
*   **JWT Authentication** (bảo mật đăng nhập)

### Database & DevOps
*   **MySQL** (hệ quản trị cơ sở dữ liệu quan hệ)
*   **Docker** & **Docker Compose** (đóng gói và chạy môi trường cô lập nhanh chóng)

---

## 📦 3. Hướng dẫn cài đặt & Khởi chạy nhanh

Để chạy dự án một cách nhanh chóng nhất, hãy sử dụng Docker Compose.

### 🐳 Chạy bằng Docker (Khuyến nghị)
1.  Đảm bảo bạn đã cài đặt Docker và Docker Compose trên máy tính.
2.  Mở terminal tại thư mục gốc của dự án và chạy lệnh:
    ```bash
    docker compose up -d --build
    ```
3.  Truy cập ứng dụng:
    *   **Frontend**: `http://localhost:3000`
    *   **Backend Health Check**: `http://localhost:5000/health`
4.  Tài khoản dùng thử có sẵn:
    *   **Tài khoản User**: `demo@example.com` / mật khẩu: `demo123`
    *   **Tài khoản Admin**: `admin@example.com` / mật khẩu: `admin123`

### 💻 Chạy thủ công cho Lập trình viên

#### Bước 1: Khởi chạy Backend
1.  Di chuyển vào thư mục backend:
    ```bash
    cd backend
    ```
2.  Cài đặt các thư viện liên quan:
    ```bash
    npm install
    ```
3.  Tạo file `.env` bằng cách copy từ `.env.example`:
    ```bash
    cp .env.example .env
    ```
4.  Khởi chạy server backend ở chế độ phát triển:
    ```bash
    npm run dev
    ```

#### Bước 2: Khởi chạy Frontend
1.  Di chuyển vào thư mục frontend:
    ```bash
    cd frontend
    ```
2.  Cài đặt thư viện:
    ```bash
    npm install
    ```
3.  Khởi chạy dev server:
    ```bash
    npm run dev
    ```
4.  Mở trình duyệt truy cập địa chỉ hiển thị trên terminal (mặc định là `http://localhost:5173` hoặc `http://localhost:3000`).

---

## 📖 4. Hướng dẫn sử dụng từng bước (Step-by-Step User Guide)

### 📈 Bước 1: Xem Dashboard tiến độ học tập
Sau khi đăng nhập thành công, bạn sẽ được đưa đến trang Dashboard chính. 
*   **Xem thống kê trực quan**: Theo dõi chuỗi ngày học liên tục (Streak), tổng số từ đã học, số lượng từ đã thành thạo (Mastered), và biểu đồ phân bổ các từ vựng cần ôn tập.
*   **Lịch ôn tập hôm nay**: Nhìn thấy ngay số lượng thẻ học đến hạn cần học và review trong ngày.

![Dashboard Interface](images/dashboard_mockup.png)

---

### 📂 Bước 2: Quản lý & Tạo bộ từ vựng (Decks)
Để học từ vựng, bạn cần gom chúng vào các bộ từ vựng (Decks) theo chủ đề.
1.  Nhấp vào danh mục **Danh sách bộ thẻ** (Decks) trên thanh điều hướng.
2.  Nhấp vào nút **Tạo bộ thẻ mới** và nhập các thông tin: Tiêu đề bộ thẻ, chủ đề (Topic), trình độ (Level - A1, B2, C1...), và mô tả ngắn.
3.  Nhấp vào bộ thẻ đã tạo để mở trang chi tiết bộ thẻ. Tại đây bạn có thể thêm thẻ thủ công bằng cách chọn loại thẻ (`cardType`) và điền các trường nội dung tương ứng.

---

### 🎴 Bước 3: Học và Ôn tập với Flashcard (SRS)
Khi có các từ vựng đến hạn học hoặc ôn tập:
1.  Nhấp nút **Học thẻ mới** (Learn) hoặc **Ôn tập** (Review).
2.  Hệ thống sẽ hiển thị mặt trước của thẻ học:
    *   Đối với từ vựng: Bạn sẽ thấy từ tiếng Anh, phiên âm IPA, và nút loa phát âm chuẩn.
    *   Đối với câu hỏi trắc nghiệm hoặc điền vào chỗ trống: Bạn sẽ thực hiện chọn đáp án trực tiếp.
3.  Nhấp chuột vào thẻ để lật ra mặt sau: Xem định nghĩa tiếng Việt, loại từ, ví dụ thực tế và giải thích chi tiết.
4.  **Đánh giá mức độ ghi nhớ**: Dựa trên độ khó của từ, hãy click chọn một trong các mức độ:
    *   **Chưa nhớ (Again)**: Thẻ sẽ quay lại sau 5 phút.
    *   **Khó (Hard)**: Hẹn ôn lại sau 1 ngày.
    *   **Bình thường (Good)**: Hẹn ôn lại sau 3 ngày.
    *   **Dễ (Easy)**: Hẹn ôn lại sau 7 ngày.
    *   **Rất dễ (Super Easy)**: Hẹn ôn lại sau 14 ngày.

![Flashcard Learning](images/flashcard_mockup.png)

---

## 📥 5. Cách nhập dữ liệu JSON hàng loạt (JSON Import Guide)

Dự án hỗ trợ tính năng vô cùng mạnh mẽ giúp người dùng hoặc admin import hàng trăm thẻ học cùng một lúc thông qua một chuỗi dữ liệu JSON đơn giản.

### 📝 Quy trình import từng bước:
1.  **Chuẩn bị dữ liệu JSON**: Soạn thảo chuỗi dữ liệu JSON theo đúng cấu trúc của ứng dụng (xem mẫu ở phần dưới).
2.  **Mở trang bộ thẻ**: Truy cập vào bộ thẻ (Deck) bạn muốn thêm thẻ học.
3.  **Dán dữ liệu**: Cuộn xuống mục **Nhập JSON hàng loạt** (Bulk JSON Importer). Dán chuỗi JSON đã chuẩn bị vào khung văn bản.
4.  **Kiểm tra trước (Preview)**: 
    *   Nhấp vào nút **Kiểm tra trước** (Preview).
    *   Hệ thống sẽ chạy bộ lọc kiểm tra cú pháp JSON, kiểm tra các trường bắt buộc (như `cardType`, `frontContent`, `backContent`).
    *   Nếu có lỗi (ví dụ: dòng số 3 thiếu trường `frontContent`), hệ thống sẽ chỉ rõ dòng bị lỗi để bạn chỉnh sửa.
5.  **Thực hiện Nhập dữ liệu (Import)**: 
    *   Khi thông báo kiểm tra hiển thị không lỗi, nhấp nút **Nhập dữ liệu** (Import).
    *   Các thẻ mới sẽ được lưu vào cơ sở dữ liệu ngay lập tức và đồng bộ vào tiến trình học của bộ thẻ.

![JSON Bulk Importer](images/json_import_mockup.png)

---

## 📋 6. Định dạng JSON mẫu cho các loại thẻ học

Hệ thống hỗ trợ nhập nhiều loại thẻ học khác nhau trong cùng một mảng JSON. Dưới đây là mẫu JSON đầy đủ với các loại thẻ phổ biến:

```json
[
  {
    "cardType": "vocabulary",
    "frontContent": {
      "word": "Procrastinate",
      "phonetic": "/prəˈkræs.tɪ.neɪt/"
    },
    "backContent": {
      "meaning": "trì hoãn, chần chừ",
      "partOfSpeech": "verb",
      "example": "Don't procrastinate! Start studying for your exam now.",
      "exampleMeaning": "Đừng trì hoãn nữa! Hãy bắt đầu ôn thi ngay bây giờ đi."
    }
  },
  {
    "cardType": "grammar",
    "frontContent": {
      "topic": "Present Perfect Tense",
      "formula": "Subject + have/has + Past Participle (V3)",
      "explanation": "Dùng để diễn tả một hành động đã xảy ra trong quá khứ và vẫn còn tiếp tục hoặc có ảnh hưởng đến hiện tại."
    },
    "backContent": {
      "examples": [
        "I have lived in London for three years.",
        "She has already finished her homework."
      ],
      "usageNote": "Thường đi kèm với các từ nhận biết như: since, for, already, yet, just, ever, never."
    }
  },
  {
    "cardType": "fill_blank",
    "frontContent": {
      "sentence": "He is very interested in _______ English.",
      "options": ["learning", "learn", "to learn"]
    },
    "backContent": {
      "correctAnswer": "learning",
      "explanation": "Sau giới từ 'in' ta sử dụng động từ thêm đuôi -ing (V-ing)."
    }
  },
  {
    "cardType": "multiple_choice",
    "frontContent": {
      "question": "Which of the following is a synonym of 'Assistance'?",
      "options": ["Help", "Hindrance", "Obstacle", "Delay"]
    },
    "backContent": {
      "correctAnswer": "Help",
      "explanation": "'Assistance' có nghĩa là sự trợ giúp, đồng nghĩa với 'Help'. Các từ còn lại mang nghĩa cản trở hoặc trì hoãn."
    }
  },
  {
    "cardType": "sentence",
    "frontContent": {
      "sentence": "Could you please speak a bit slower?"
    },
    "backContent": {
      "explanation": "Bạn có thể vui lòng nói chậm lại một chút được không? (Mẫu câu giao tiếp lịch sự khi muốn nhờ vả)"
    }
  }
]
```

---

## 🤖 7. Prompt AI để tự tạo thêm dữ liệu thẻ học mới

> [!TIP]
> Bạn có thể sao chép đoạn prompt dưới đây và gửi cho các mô hình AI (như ChatGPT, Gemini, Claude) để yêu cầu tạo nhanh các bộ từ vựng chuẩn chỉnh dưới dạng JSON để import trực tiếp vào LinguaLoop.

```text
Bạn là một trợ lý AI chuyên gia biên soạn học liệu tiếng Anh xuất sắc. Hãy thiết kế danh sách các thẻ học tiếng Anh dưới dạng JSON mảng (Array of Objects) để tôi import vào ứng dụng học tập cá nhân.

Yêu cầu chi tiết:
1. Chủ đề bài học: [NHẬP CHỦ ĐỀ Ở ĐÂY - Ví dụ: English for IT / Phrasal Verbs / IELTS 7.5 Vocabulary...]
2. Số lượng thẻ: [NHẬP SỐ LƯỢNG - Ví dụ: 10 thẻ]
3. Trình độ học viên: [NHẬP CẤP ĐỘ - Ví dụ: B2 / C1...]
4. Định dạng đầu ra: CHỈ trả về một chuỗi JSON hợp lệ chứa một mảng các đối tượng thẻ học nằm trong một block code duy nhất. KHÔNG giải thích gì thêm ngoài block code JSON này.
5. Cấu trúc mỗi đối tượng thẻ học trong mảng phải tuân thủ nghiêm ngặt theo các cấu trúc cardType dưới đây (hãy phối hợp đa dạng các loại thẻ phù hợp với chủ đề):

### Loại 1: Từ vựng ("cardType": "vocabulary")
- "cardType": "vocabulary"
- "frontContent": { "word": "[Từ tiếng Anh]", "phonetic": "[Phiên âm IPA]" }
- "backContent": { "meaning": "[Nghĩa tiếng Việt]", "partOfSpeech": "[Loại từ: noun/verb/adjective/adverb...]", "example": "[Ví dụ tiếng Anh sử dụng từ này]", "exampleMeaning": "[Dịch nghĩa ví dụ sang tiếng Việt]" }

### Loại 2: Điền vào chỗ trống ("cardType": "fill_blank")
- "cardType": "fill_blank"
- "frontContent": { "sentence": "[Câu tiếng Anh có chỗ trống dạng ____, ví dụ: She is ____ a book.]", "options": ["[Đáp án đúng]", "[Đáp án nhiễu 1]", "[Đáp án nhiễu 2]"] }
- "backContent": { "correctAnswer": "[Đáp án chính xác]", "explanation": "[Giải thích quy tắc ngữ pháp hoặc ngữ cảnh bằng tiếng Việt]" }

### Loại 3: Trắc nghiệm câu hỏi ("cardType": "multiple_choice")
- "cardType": "multiple_choice"
- "frontContent": { "question": "[Câu hỏi trắc nghiệm bằng tiếng Anh]", "options": ["[Đáp án đúng]", "[Đáp án nhiễu 1]", "[Đáp án nhiễu 2]", "[Đáp án nhiễu 3]"] }
- "backContent": { "correctAnswer": "[Đáp án chính xác giống hệt một trong các options]", "explanation": "[Giải thích vì sao đáp án đó đúng bằng tiếng Việt]" }

### Loại 4: Mẫu câu giao tiếp ("cardType": "sentence")
- "cardType": "sentence"
- "frontContent": { "sentence": "[Mẫu câu tiếng Anh thông dụng]" }
- "backContent": { "explanation": "[Dịch nghĩa tiếng Việt và giải thích ngữ cảnh sử dụng mẫu câu này]" }

LƯU Ý QUAN TRỌNG: Hãy đảm bảo cú pháp JSON hoàn toàn chuẩn xác, không bị lỗi cú pháp, các dấu ngoặc đóng mở đầy đủ và không thừa dấu phẩy ở cuối phần tử cuối cùng của mảng hoặc đối tượng để quá trình import tự động không gặp lỗi.
```

---

## 🗄️ 8. Thiết kế cơ sở dữ liệu chi tiết

Hệ thống sử dụng hệ quản trị cơ sở dữ liệu quan hệ MySQL với cấu trúc bảng dưới đây:

### 8.1. Bảng `users` (Quản lý người dùng)
```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  avatar_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 8.2. Bảng `vocabulary_sets` (Bộ thẻ học - Decks)
```sql
CREATE TABLE vocabulary_sets (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  topic VARCHAR(100),
  level VARCHAR(50),
  is_public BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 8.3. Bảng `learning_cards` (Thẻ học - Flashcards)
```sql
CREATE TABLE learning_cards (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  deck_id BIGINT,
  card_type VARCHAR(50) NOT NULL, -- vocabulary, grammar, sentence, fill_blank, etc.
  front_content JSON NOT NULL,    -- Lưu cấu trúc linh hoạt cho mặt trước
  back_content JSON NOT NULL,     -- Lưu cấu trúc linh hoạt cho mặt sau
  difficulty INT DEFAULT 0,
  audio_url TEXT,
  image_url TEXT,
  metadata JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (deck_id) REFERENCES vocabulary_sets(id) ON DELETE CASCADE
);
```

### 8.4. Bảng `user_vocabulary_progress` (Theo dõi tiến độ lặp lại ngắt quãng)
```sql
CREATE TABLE user_vocabulary_progress (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  learning_card_id BIGINT NOT NULL,
  status ENUM('new', 'learning', 'review', 'mastered') DEFAULT 'new',
  ease_factor FLOAT DEFAULT 2.5,
  interval_days INT DEFAULT 0,
  repetition_count INT DEFAULT 0,
  correct_count INT DEFAULT 0,
  wrong_count INT DEFAULT 0,
  last_reviewed_at DATETIME,
  next_review_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (learning_card_id) REFERENCES learning_cards(id) ON DELETE CASCADE
);
```

---

## 📡 9. Thiết kế API Hệ thống (API Design)

### Xác thực người dùng (Authentication)
```txt
POST /api/auth/register      - Đăng ký tài khoản mới
POST /api/auth/login         - Đăng nhập hệ thống (trả về JWT)
POST /api/auth/logout        - Đăng xuất
GET  /api/auth/me            - Lấy thông tin user hiện tại
PUT  /api/auth/profile       - Cập nhật thông tin hồ sơ
```

### Bộ thẻ học (Vocabulary Sets / Decks)
```txt
GET    /api/decks            - Lấy danh sách bộ thẻ truy cập được
POST   /api/decks            - Tạo bộ thẻ học mới
GET    /api/decks/:id        - Xem chi tiết bộ thẻ (kèm danh sách thẻ học)
PUT    /api/decks/:id        - Sửa đổi thông tin bộ thẻ
DELETE /api/decks/:id        - Xóa bộ thẻ học
POST   /api/decks/:id/import - Import hàng loạt thẻ học bằng chuỗi JSON (hỗ trợ preview: true)
```

### Thẻ học (Learning Cards)
```txt
POST   /api/cards            - Thêm thẻ học mới thủ công vào bộ
PUT    /api/cards/:id        - Cập nhật nội dung thẻ học
DELETE /api/cards/:id        - Xóa thẻ học khỏi hệ thống
```

### Tiến trình học tập & SRS (Learning & Review)
```txt
GET  /api/learning/due-today  - Lấy danh sách thẻ học đến hạn ôn tập hôm nay
POST /api/learning/review     - Cập nhật tiến độ thẻ sau khi người dùng chấm điểm ghi nhớ (SRS)
GET  /api/learning/stats      - Lấy dữ liệu thống kê tổng thể hiển thị lên Dashboard
```

---

## 📁 10. Cấu trúc thư mục dự án

### Frontend
```txt
frontend/
├── src/
│   ├── app/                - Cấu hình chung cho App
│   ├── components/         - Các UI component dùng chung (AppLayout, PageHeader...)
│   ├── features/           - Các module tính năng chính
│   │   ├── admin/          - Bảng điều khiển quản trị
│   │   ├── auth/           - Đăng ký, đăng nhập
│   │   ├── exercise/       - Quản lý đề thi và làm bài tập
│   │   ├── grammar/        - Danh sách bài học ngữ pháp
│   │   ├── learning/       - Giao diện học flashcard & review SRS
│   │   └── vocabulary/     - Quản lý bộ thẻ và xem chi tiết
│   ├── hooks/              - Các React Custom Hooks
│   ├── services/           - Gọi API (sử dụng Axios)
│   ├── store/              - Quản lý State bằng Zustand
│   ├── types/              - Khai báo kiểu dữ liệu TypeScript
│   └── main.tsx            - Entry point của ứng dụng
```

### Backend
```txt
backend/
├── src/
│   ├── config/             - Cấu hình database, sequelize
│   ├── controllers/        - Xử lý logic API
│   ├── middlewares/        - Middleware xác thực JWT, bắt lỗi
│   ├── models/             - Định nghĩa database model (Sequelize)
│   ├── routes/             - Định tuyến các API endpoints
│   ├── services/           - Lớp xử lý nghiệp vụ & phân quyền
│   ├── validators/         - Schema validation đầu vào (Zod)
│   ├── utils/              - Các hàm bổ trợ dùng chung
│   └── server.ts           - Khởi tạo Express Server
```

---

## 🎯 11. Kế hoạch phát triển sản phẩm (Roadmap)

### Phase 1 — Học tập thông minh (Hiện tại)
*   Quản lý bộ thẻ học đa dạng thể loại.
*   Import hàng loạt qua định dạng JSON.
*   Học và ôn tập thông minh với thuật toán lặp lại ngắt quãng (SRS).
*   Làm đề kiểm tra trắc nghiệm và xem giải thích chi tiết.
*   Dashboard theo dõi học tập trực quan.

### Phase 2 — Trí tuệ nhân tạo (AI Integration)
*   **AI Auto-Generate**: Tự động sinh thẻ học, ví dụ mới và câu hỏi trắc nghiệm dựa trên danh sách từ khóa mà người học cung cấp.
*   **AI Pronunciation Feedback**: Phân tích phát âm sâu hơn và chỉ ra chính xác âm tiết người dùng đọc sai (sử dụng Azure AI / OpenAI Whisper).
*   **AI Explanation Bot**: Chatbot giải thích trực tiếp ngữ pháp, thành ngữ hoặc sắc thái biểu đạt của từ vựng ngay khi học.
