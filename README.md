# English Learning App — PRD & Technical Overview

## 1. Mục tiêu phần mềm

Phần mềm học tiếng Anh giúp người dùng học từ vựng, ngữ pháp, làm bài tập, luyện phát âm và ghi nhớ từ vựng bằng phương pháp **lặp lại ngắt quãng**.

Ứng dụng phù hợp cho người tự học tiếng Anh, học sinh, sinh viên hoặc người đi làm muốn cải thiện từ vựng, ngữ pháp và phát âm hằng ngày.

---

## 2. Tech Stack

### Frontend

* ReactJS
* TypeScript
* Vite
* React Router
* Zustand hoặc Redux Toolkit
* Tailwind CSS
* Axios
* Web Speech API hoặc tích hợp dịch vụ Speech-to-Text

### Backend

* Node.js
* Express.js
* TypeScript
* JWT Authentication
* RESTful API

### Database

* MySQL
* Sequelize hoặc Prisma ORM

### DevOps

* Docker
* Docker Compose
* Nginx
* MySQL container
* Node.js container
* React container

---

## 3. Đối tượng người dùng

### Người học tiếng Anh cơ bản

* Muốn học từ vựng theo chủ đề
* Muốn luyện phát âm
* Muốn làm bài tập ngữ pháp đơn giản

### Người học nâng cao

* Muốn import bộ từ vựng riêng
* Muốn theo dõi tiến độ học
* Muốn ôn tập theo thuật toán lặp lại ngắt quãng

### Giáo viên hoặc quản trị viên

* Quản lý danh sách từ vựng
* Tạo bài tập
* Tạo bộ từ vựng theo chủ đề
* Import dữ liệu bằng JSON

---

## 4. Chức năng chính

## 4.1. Authentication

### Chức năng

* Đăng ký
* Đăng nhập
* Đăng xuất
* Quên mật khẩu
* Đổi mật khẩu
* Cập nhật thông tin cá nhân

### Role

* User
* Admin

---

## 4.2. Quản lý từ vựng

### Người dùng có thể học từ vựng với các thông tin:

* Từ tiếng Anh
* Nghĩa tiếng Việt
* Phiên âm
* Loại từ
* Ví dụ tiếng Anh
* Dịch nghĩa ví dụ
* Chủ đề
* Độ khó
* Audio phát âm
* Ghi chú cá nhân

### Ví dụ từ vựng

```json
{
  "word": "improve",
  "meaning": "cải thiện",
  "phonetic": "/ɪmˈpruːv/",
  "partOfSpeech": "verb",
  "example": "I want to improve my English speaking skills.",
  "exampleMeaning": "Tôi muốn cải thiện kỹ năng nói tiếng Anh.",
  "topic": "Daily English",
  "level": "A2"
}
```

---

## 4.3. Import từ vựng bằng JSON

### Mục tiêu

Người dùng hoặc admin có thể import nhiều từ vựng cùng lúc bằng chuỗi JSON.

### Ví dụ JSON import

```json
[
  {
    "word": "learn",
    "meaning": "học",
    "phonetic": "/lɜːrn/",
    "partOfSpeech": "verb",
    "example": "I learn English every day.",
    "exampleMeaning": "Tôi học tiếng Anh mỗi ngày.",
    "topic": "Basic Verbs",
    "level": "A1"
  },
  {
    "word": "practice",
    "meaning": "luyện tập",
    "phonetic": "/ˈpræk.tɪs/",
    "partOfSpeech": "verb",
    "example": "You should practice speaking English.",
    "exampleMeaning": "Bạn nên luyện nói tiếng Anh.",
    "topic": "Basic Verbs",
    "level": "A1"
  }
]
```

### Validate khi import

* Không được thiếu `word`
* Không được thiếu `meaning`
* Không import trùng từ trong cùng bộ từ
* Kiểm tra đúng định dạng JSON
* Báo lỗi rõ dòng nào sai
* Cho phép preview trước khi import

---

## 4.4. Bộ từ vựng

### Chức năng

* Tạo bộ từ vựng
* Sửa bộ từ vựng
* Xóa bộ từ vựng
* Thêm từ vào bộ
* Import JSON vào bộ
* Gán topic và level cho bộ từ

### Ví dụ bộ từ

* 100 động từ thông dụng
* Từ vựng giao tiếp hằng ngày
* Từ vựng IELTS
* Từ vựng công việc
* Từ vựng du lịch

---

## 4.5. Học từ vựng bằng flashcard

### Cách học

Người dùng học bằng thẻ từ vựng:

Mặt trước:

* Từ tiếng Anh
* Audio phát âm
* Phiên âm

Mặt sau:

* Nghĩa tiếng Việt
* Ví dụ
* Dịch nghĩa ví dụ
* Loại từ

### Hành động

* Biết rồi
* Chưa nhớ
* Khó nhớ
* Rất dễ
* Nghe phát âm
* Luyện phát âm

---

## 4.6. Lặp lại ngắt quãng

### Mục tiêu

Giúp người dùng ôn lại từ đúng thời điểm trước khi quên.

### Trạng thái học từ

* New
* Learning
* Review
* Mastered

### Gợi ý thuật toán đơn giản

| Mức độ      | Lần ôn tiếp theo |
| ----------- | ---------------- |
| Chưa nhớ    | 5 phút           |
| Khó nhớ     | 1 ngày           |
| Bình thường | 3 ngày           |
| Dễ          | 7 ngày           |
| Rất dễ      | 14 ngày          |

### Dữ liệu cần lưu

* user_id
* vocabulary_id
* status
* ease_factor
* interval_days
* repetition_count
* next_review_at
* last_reviewed_at
* correct_count
* wrong_count

---

## 4.7. Luyện phát âm

### Chức năng

Người dùng có thể:

* Nghe phát âm mẫu
* Bấm ghi âm giọng đọc
* Hệ thống chấm điểm phát âm
* Hiển thị mức độ chính xác
* Gợi ý đọc lại từ sai

### Luồng luyện phát âm

1. Người dùng chọn từ cần luyện
2. Bấm nghe phát âm mẫu
3. Bấm ghi âm
4. Hệ thống chuyển giọng nói thành text
5. So sánh với từ gốc
6. Trả về điểm phát âm

### Ví dụ kết quả

```json
{
  "word": "practice",
  "recognizedText": "practice",
  "score": 92,
  "result": "Good pronunciation"
}
```

### Công nghệ gợi ý

* Web Speech API cho MVP
* Google Speech-to-Text cho bản nâng cao
* Azure Pronunciation Assessment nếu muốn chấm phát âm chi tiết

---

## 4.8. Học ngữ pháp

### Nội dung ngữ pháp

* Thì hiện tại đơn
* Thì hiện tại tiếp diễn
* Thì quá khứ đơn
* Thì tương lai đơn
* Danh từ
* Động từ
* Tính từ
* Trạng từ
* Câu điều kiện
* Câu bị động
* Mệnh đề quan hệ

### Mỗi bài ngữ pháp gồm

* Tiêu đề
* Mô tả ngắn
* Công thức
* Cách dùng
* Ví dụ
* Lưu ý
* Bài tập liên quan

---

## 4.9. Làm bài tập

### Loại bài tập

* Chọn đáp án đúng
* Điền từ vào chỗ trống
* Sắp xếp câu
* Dịch câu
* Nghe và chọn đáp án
* Chọn nghĩa đúng của từ
* Chọn từ đúng theo ngữ cảnh

### Ví dụ bài tập

```json
{
  "question": "She ___ English every day.",
  "type": "multiple_choice",
  "options": ["learn", "learns", "learning", "learned"],
  "correctAnswer": "learns",
  "explanation": "Chủ ngữ 'She' dùng động từ thêm s/es ở thì hiện tại đơn."
}
```

---

## 4.10. Dashboard học tập

### Hiển thị

* Số từ đã học
* Số từ cần ôn hôm nay
* Số ngày học liên tiếp
* Điểm phát âm trung bình
* Số bài tập đã làm
* Tỷ lệ đúng/sai
* Tiến độ theo từng topic

---

## 4.11. Reminder học tập

### Chức năng

* Nhắc học từ mới mỗi ngày
* Nhắc ôn tập từ đến hạn
* Nhắc luyện phát âm
* Nhắc hoàn thành streak

---

# 5. Database Design

## 5.1. users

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

## 5.2. vocabulary_sets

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

## 5.3. vocabularies

```sql
CREATE TABLE vocabularies (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  set_id BIGINT,
  word VARCHAR(255) NOT NULL,
  meaning TEXT NOT NULL,
  phonetic VARCHAR(255),
  part_of_speech VARCHAR(100),
  example TEXT,
  example_meaning TEXT,
  audio_url TEXT,
  level VARCHAR(50),
  topic VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (set_id) REFERENCES vocabulary_sets(id)
);
```

## 5.4. user_vocabulary_progress

```sql
CREATE TABLE user_vocabulary_progress (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  vocabulary_id BIGINT NOT NULL,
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
  FOREIGN KEY (vocabulary_id) REFERENCES vocabularies(id)
);
```

## 5.5. grammar_lessons

```sql
CREATE TABLE grammar_lessons (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  formula TEXT,
  usage_note TEXT,
  examples JSON,
  level VARCHAR(50),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 5.6. exercises

```sql
CREATE TABLE exercises (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  grammar_lesson_id BIGINT NULL,
  vocabulary_id BIGINT NULL,
  question TEXT NOT NULL,
  type VARCHAR(100),
  options JSON,
  correct_answer TEXT,
  explanation TEXT,
  level VARCHAR(50),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (grammar_lesson_id) REFERENCES grammar_lessons(id),
  FOREIGN KEY (vocabulary_id) REFERENCES vocabularies(id)
);
```

## 5.7. pronunciation_attempts

```sql
CREATE TABLE pronunciation_attempts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  vocabulary_id BIGINT NOT NULL,
  recognized_text TEXT,
  score INT,
  audio_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (vocabulary_id) REFERENCES vocabularies(id)
);
```

---

# 6. API Design

## Auth API

```txt
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
PUT  /api/auth/profile
```

## Vocabulary Set API

```txt
GET    /api/vocabulary-sets
POST   /api/vocabulary-sets
GET    /api/vocabulary-sets/:id
PUT    /api/vocabulary-sets/:id
DELETE /api/vocabulary-sets/:id
```

## Vocabulary API

```txt
GET    /api/vocabularies
POST   /api/vocabularies
POST   /api/vocabularies/import-json
GET    /api/vocabularies/:id
PUT    /api/vocabularies/:id
DELETE /api/vocabularies/:id
```

## Learning API

```txt
GET  /api/learning/due-today
POST /api/learning/review
GET  /api/learning/progress
GET  /api/learning/stats
```

## Grammar API

```txt
GET    /api/grammar-lessons
POST   /api/grammar-lessons
GET    /api/grammar-lessons/:id
PUT    /api/grammar-lessons/:id
DELETE /api/grammar-lessons/:id
```

## Exercise API

```txt
GET  /api/exercises
POST /api/exercises/submit
GET  /api/exercises/history
```

## Pronunciation API

```txt
POST /api/pronunciation/attempt
GET  /api/pronunciation/history
```

---

# 7. Frontend Pages

## Public Pages

```txt
/login
/register
/forgot-password
```

## User Pages

```txt
/dashboard
/vocabulary-sets
/vocabulary-sets/:id
/learn/flashcards
/review/today
/grammar
/grammar/:id
/exercises
/pronunciation
/profile
/settings
```

## Admin Pages

```txt
/admin/dashboard
/admin/users
/admin/vocabulary-sets
/admin/vocabularies
/admin/grammar-lessons
/admin/exercises
```

---

# 8. Folder Structure

## Frontend

```txt
frontend/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── auth/
│   │   ├── vocabulary/
│   │   ├── learning/
│   │   ├── grammar/
│   │   ├── exercise/
│   │   └── pronunciation/
│   ├── hooks/
│   ├── services/
│   ├── types/
│   ├── utils/
│   └── main.tsx
```

## Backend

```txt
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── utils/
│   └── server.ts
```

---

# 9. Docker Setup

## docker-compose.yml

```yaml
version: "3.9"

services:
  mysql:
    image: mysql:8.0
    container_name: english_app_mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: english_learning_app
      MYSQL_USER: english_user
      MYSQL_PASSWORD: english_password
    ports:
      - "3307:3306"
    volumes:
      - mysql_data:/var/lib/mysql

  backend:
    build: ./backend
    container_name: english_app_backend
    restart: always
    ports:
      - "5000:5000"
    environment:
      DB_HOST: mysql
      DB_PORT: 3306
      DB_NAME: english_learning_app
      DB_USER: english_user
      DB_PASSWORD: english_password
      JWT_SECRET: super_secret_key
    depends_on:
      - mysql

  frontend:
    build: ./frontend
    container_name: english_app_frontend
    restart: always
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  mysql_data:
```

---

# 10. MVP Phase

## Phase 1 — MVP

* Đăng ký, đăng nhập
* Tạo bộ từ vựng
* Import từ vựng bằng JSON
* Học flashcard
* Ôn tập theo lặp lại ngắt quãng
* Dashboard cơ bản
* Làm bài tập trắc nghiệm
* Luyện phát âm bằng Web Speech API

## Phase 2 — Advanced Learning

* Chấm phát âm nâng cao
* Tạo bài tập tự động
* Gợi ý từ cần học
* Thống kê chi tiết
* Streak học tập
* Reminder

## Phase 3 — AI Features

* AI tạo bài tập từ danh sách từ vựng
* AI giải thích lỗi sai
* AI tạo ví dụ mới cho từ vựng
* AI gợi ý lịch học cá nhân hóa
* AI chatbot luyện hội thoại

---

# 11. Điểm nổi bật của sản phẩm

* Học từ vựng bằng flashcard
* Import nhanh bằng JSON
* Lặp lại ngắt quãng giúp nhớ lâu
* Luyện phát âm trực tiếp trong app
* Có ngữ pháp và bài tập đi kèm
* Dashboard theo dõi tiến độ
* Phù hợp để mở rộng thành app học tiếng Anh cá nhân hóa bằng AI

---

# 12. Tên gợi ý cho phần mềm

* LinguaLoop
* WordMaster
* FluentPath
* EchoEnglish
* LexiFlow
* DailyEnglish
* SpeakUp
* VocaLoop
