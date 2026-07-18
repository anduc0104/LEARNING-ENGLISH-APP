# Hướng Dẫn Thêm Các Dạng Đề Luyện Tập Tiếng Anh

Tài liệu này dùng để tạo file `.json` import trực tiếp vào màn hình **Luyện đề thi tiếng Anh** của app. Mỗi đề hiện tại có 3 kiểu câu hỏi được UI hỗ trợ:

- `multiple_choice`: trắc nghiệm, cần có `options`; `correctAnswer` phải trùng khớp 100% với một lựa chọn trong `options`.
- `fill_blank`: điền từ/cụm từ vào chỗ trống; câu hỏi nên có `_____`; `correctAnswer` là đáp án chuẩn.
- `essay`: câu trả lời ngắn, dịch câu, viết lại câu; hiện tại hệ thống vẫn chấm bằng so khớp chuỗi, nên nên dùng cho đáp án ngắn/cố định. Nếu muốn chấm bài viết dài theo ý nghĩa, cần nâng cấp logic chấm điểm AI.

## 1. Cấu Trúc JSON Chung

```json
{
  "title": "Tên đề luyện tập",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Nội dung câu hỏi",
      "options": ["A. Lựa chọn 1", "B. Lựa chọn 2", "C. Lựa chọn 3", "D. Lựa chọn 4"],
      "correctAnswer": "B. Lựa chọn 2",
      "explanation": "Giải thích bằng tiếng Việt."
    }
  ]
}
```

Quy ước quan trọng:

- `timeLimit` tính bằng giây. Ví dụ: `600` là 10 phút, `900` là 15 phút, `1200` là 20 phút.
- `id` tăng dần từ 1.
- `questions` là mảng câu hỏi.
- Nên viết `explanation` bằng tiếng Việt để học viên hiểu vì sao đáp án đúng.
- Với `fill_blank`, hạn chế đáp án có nhiều biến thể. Hệ thống hiện tại không chấp nhận nhiều đáp án đúng cho cùng một câu.

## 2. Bảng Thời Gian Gợi Ý

| Dạng đề | Số câu gợi ý | Thời gian/câu | `timeLimit` gợi ý |
| --- | ---: | ---: | ---: |
| Từ vựng theo chủ đề | 10-20 | 45-60 giây | 600-1200 |
| Ngữ pháp | 10-20 | 60-90 giây | 900-1500 |
| Đọc hiểu ngắn | 5-10 | 90-120 giây, cộng 3-5 phút đọc bài | 900-1500 |
| Cloze test/điền khuyết | 8-15 | 60-90 giây | 900-1200 |
| Viết lại câu | 5-10 | 90-150 giây | 900-1500 |
| Dịch câu | 5-10 | 90-180 giây | 900-1800 |
| Tìm lỗi sai | 8-15 | 60-90 giây | 900-1200 |
| Collocation/phrasal verbs | 10-20 | 45-75 giây | 600-1200 |
| TOEIC Reading mini | 10-20 | 60-90 giây | 900-1800 |
| IELTS Reading mini | 8-14 | 90-150 giây | 1200-2400 |
| Listening qua transcript | 5-12 | 60-120 giây | 900-1500 |
| Writing prompt ngắn | 1-3 | 8-20 phút/câu | 900-3600 |

## 3. Dạng Đề Từ Vựng Theo Chủ Đề

Dạng đề này kiểm tra nghĩa từ, cách dùng từ, từ loại, collocation cơ bản và khả năng đặt từ vào ngữ cảnh.

Nên có:

- Câu hỏi chọn nghĩa đúng.
- Câu hỏi điền từ vào câu.
- Câu hỏi chọn từ đồng nghĩa/trái nghĩa.
- Giải thích kèm ví dụ ngắn.

Thời gian gợi ý: 10 câu trong 8-10 phút, tức `timeLimit` khoảng `600`.

### Mẫu JSON

```json
{
  "title": "Từ vựng B1 - Travel",
  "timeLimit": 600,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "What does the word itinerary mean?",
      "options": ["A. A travel plan", "B. A type of luggage", "C. A hotel receipt", "D. A train station"],
      "correctAnswer": "A. A travel plan",
      "explanation": "Itinerary là lịch trình hoặc kế hoạch di chuyển trong một chuyến đi."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "You need a valid _____ before you can enter some countries.",
      "correctAnswer": "visa",
      "explanation": "Visa là thị thực, giấy phép cho phép nhập cảnh vào một quốc gia."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "Choose the best synonym for destination.",
      "options": ["A. Journey", "B. Place to go", "C. Ticket", "D. Backpack"],
      "correctAnswer": "B. Place to go",
      "explanation": "Destination là điểm đến, nơi mà người nói muốn tới."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Bạn là giáo viên tiếng Anh. Hãy tạo một đề từ vựng theo chủ đề [CHỦ_ĐỀ] cho trình độ [TRÌNH_ĐỘ].

Yêu cầu:
- Số câu: [SỐ_CÂU].
- Chỉ dùng 3 type: multiple_choice, fill_blank, essay.
- Ưu tiên multiple_choice và fill_blank.
- Mỗi câu có explanation bằng tiếng Việt.
- correctAnswer của multiple_choice phải trùng khớp 100% với một phần tử trong options.
- timeLimit tính bằng giây, chọn thời gian hợp lý 45-60 giây/câu.
- Trả về duy nhất một JSON hợp lệ, không markdown, không giải thích ngoài JSON.
```

## 4. Dạng Đề Ngữ Pháp

Dạng đề này kiểm tra thì, câu điều kiện, bị động, mệnh đề quan hệ, giới từ, mạo từ, so sánh, modal verbs hoặc một chủ điểm ngữ pháp cụ thể.

Nên có:

- Câu hỏi chọn đáp án đúng trong ngữ cảnh.
- Câu hỏi điền dạng đúng của động từ/cụm từ.
- Câu hỏi viết lại câu ngắn nếu đáp án có thể cố định.
- Giải thích quy tắc ngữ pháp.

Thời gian gợi ý: 12 câu trong 12-15 phút, tức `timeLimit` khoảng `900`.

### Mẫu JSON

```json
{
  "title": "Ngữ pháp B1 - Present Perfect vs Past Simple",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "I _____ this movie three times.",
      "options": ["A. saw", "B. have seen", "C. see", "D. am seeing"],
      "correctAnswer": "B. have seen",
      "explanation": "Dùng present perfect khi nói về trải nghiệm tính đến hiện tại, không nhấn mạnh thời điểm cụ thể."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "She _____ to London in 2021.",
      "correctAnswer": "moved",
      "explanation": "Có mốc thời gian cụ thể in 2021 nên dùng past simple."
    },
    {
      "id": 3,
      "type": "essay",
      "question": "Rewrite using present perfect: I started learning English in 2020 and I still learn it now.",
      "correctAnswer": "I have learned English since 2020.",
      "explanation": "Dùng have learned với since 2020 để diễn tả hành động bắt đầu trong quá khứ và tiếp tục đến hiện tại."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề ngữ pháp tiếng Anh về chủ điểm [CHỦ_ĐIỂM_NGỮ_PHÁP] cho trình độ [TRÌNH_ĐỘ].

Yêu cầu:
- Số câu: [SỐ_CÂU].
- Kết hợp multiple_choice, fill_blank và một vài essay dạng viết lại câu ngắn.
- Mỗi explanation phải nêu quy tắc ngữ pháp bằng tiếng Việt.
- Đáp án fill_blank chỉ nên là một từ hoặc một cụm ngắn.
- correctAnswer của multiple_choice phải trùng với options.
- Trả về JSON có title, timeLimit, questions.
```

## 5. Dạng Đề Đọc Hiểu Ngắn

Dạng đề này đưa một đoạn văn ngắn, email, thông báo, bài blog hoặc mẩu tin rồi hỏi về ý chính, chi tiết, suy luận, từ vựng trong ngữ cảnh.

Nên có:

- Một passage ngắn 120-250 từ.
- Câu hỏi main idea.
- Câu hỏi detail.
- Câu hỏi inference.
- Câu hỏi vocabulary in context.

Thời gian gợi ý: 1 bài đọc 5 câu trong 12-15 phút, tức `timeLimit` khoảng `900`.

### Mẫu JSON

```json
{
  "title": "Reading B1 - A Community Garden",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Read the passage: A group of neighbors started a small community garden last spring. At first, only five families joined, but by summer more than twenty people were helping every weekend. The garden now provides fresh vegetables for local residents and teaches children how plants grow. What is the main idea of the passage?",
      "options": ["A. A garden project became popular and useful", "B. Children dislike gardening", "C. The neighbors sold their houses", "D. The garden closed in summer"],
      "correctAnswer": "A. A garden project became popular and useful",
      "explanation": "Đoạn văn nói về việc khu vườn cộng đồng phát triển từ nhóm nhỏ thành dự án có ích cho cư dân."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "According to the passage, when did the neighbors start the garden?",
      "options": ["A. Last winter", "B. Last spring", "C. This summer", "D. Every weekend"],
      "correctAnswer": "B. Last spring",
      "explanation": "Thông tin nằm ngay câu đầu: started a small community garden last spring."
    },
    {
      "id": 3,
      "type": "fill_blank",
      "question": "The garden provides fresh _____ for local residents.",
      "correctAnswer": "vegetables",
      "explanation": "Câu trong bài viết: provides fresh vegetables for local residents."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề đọc hiểu tiếng Anh cho trình độ [TRÌNH_ĐỘ] về chủ đề [CHỦ_ĐỀ].

Yêu cầu:
- Tạo 1 passage dài [SỐ_TỪ] từ.
- Tạo [SỐ_CÂU] câu hỏi dựa trên passage.
- Câu 1 nên chứa passage trong trường question.
- Các câu sau có thể bắt đầu bằng According to the passage...
- Gồm main idea, detail, inference và vocabulary in context.
- Dùng multiple_choice và fill_blank.
- Giải thích đáp án bằng tiếng Việt.
- Trả về duy nhất JSON hợp lệ.
```

## 6. Dạng Đề Cloze Test/Điền Khuyết

Dạng đề này đưa một đoạn văn có nhiều chỗ trống, học viên điền từ, giới từ, liên từ, dạng động từ hoặc chọn đáp án phù hợp.

Nên có:

- Đoạn văn ngắn, mỗi câu hỏi tập trung vào một chỗ trống.
- Đáp án là một từ/cụm từ ngắn.
- Giải thích dựa trên ngữ pháp hoặc ngữ nghĩa.

Thời gian gợi ý: 10 chỗ trống trong 12-15 phút, tức `timeLimit` khoảng `900`.

### Mẫu JSON

```json
{
  "title": "Cloze Test B1 - Daily Routine",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "fill_blank",
      "question": "Every morning, Anna wakes up early because she _____ to avoid the heavy traffic.",
      "correctAnswer": "wants",
      "explanation": "Chủ ngữ Anna là ngôi thứ ba số ít, thì hiện tại đơn nên động từ want thêm s."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "She usually leaves home _____ 7:30 a.m.",
      "options": ["A. in", "B. on", "C. at", "D. by"],
      "correctAnswer": "C. at",
      "explanation": "Dùng at với giờ cụ thể."
    },
    {
      "id": 3,
      "type": "fill_blank",
      "question": "After work, she is often tired, _____ she still goes for a short walk.",
      "correctAnswer": "but",
      "explanation": "But nối hai ý đối lập: mệt nhưng vẫn đi dạo."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề cloze test tiếng Anh về chủ đề [CHỦ_ĐỀ] cho trình độ [TRÌNH_ĐỘ].

Yêu cầu:
- Tạo [SỐ_CÂU] câu hỏi, mỗi câu có một chỗ trống _____.
- Đáp án fill_blank chỉ là một từ hoặc cụm ngắn.
- Có thể xen kẽ multiple_choice cho những câu cần 4 lựa chọn.
- Mỗi câu có explanation bằng tiếng Việt, nêu rõ lý do ngữ pháp/ngữ nghĩa.
- timeLimit tính bằng giây, khoảng 60-90 giây/câu.
- Trả về JSON hợp lệ.
```

## 7. Dạng Đề Viết Lại Câu

Dạng đề này luyện sentence transformation: dùng từ gợi ý, đổi thì, đổi cấu trúc, passive voice, reported speech, conditional, relative clause.

Nên có:

- Câu gốc.
- Yêu cầu viết lại câu sao cho nghĩa không đổi.
- Đáp án mẫu ngắn và cố định.
- Giải thích cấu trúc đã dùng.

Thời gian gợi ý: 8 câu trong 15-20 phút, tức `timeLimit` khoảng `1200`.

### Mẫu JSON

```json
{
  "title": "Sentence Transformation B1",
  "timeLimit": 1200,
  "questions": [
    {
      "id": 1,
      "type": "essay",
      "question": "Rewrite the sentence using too: The coffee is so hot that I cannot drink it.",
      "correctAnswer": "The coffee is too hot for me to drink.",
      "explanation": "Cấu trúc too + adjective + for someone + to V diễn tả quá... đến nỗi không thể làm gì."
    },
    {
      "id": 2,
      "type": "essay",
      "question": "Rewrite in passive voice: They built this bridge in 1990.",
      "correctAnswer": "This bridge was built in 1990.",
      "explanation": "Tân ngữ this bridge thành chủ ngữ câu bị động; quá khứ đơn dùng was built."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "Which sentence has the same meaning as: I have never eaten sushi before?",
      "options": ["A. This is the first time I have eaten sushi.", "B. I ate sushi yesterday.", "C. I never eat food.", "D. Sushi is always eaten by me."],
      "correctAnswer": "A. This is the first time I have eaten sushi.",
      "explanation": "This is the first time + present perfect diễn tả trải nghiệm lần đầu."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo đề viết lại câu tiếng Anh cho trình độ [TRÌNH_ĐỘ], tập trung vào [CHỦ_ĐIỂM].

Yêu cầu:
- Số câu: [SỐ_CÂU].
- Dùng type essay cho câu viết lại có đáp án mẫu cố định.
- Có thể thêm multiple_choice nếu có nhiều phương án để học viên chọn.
- Mỗi câu có explanation bằng tiếng Việt, nêu cấu trúc mẫu.
- Lưu ý hệ thống chấm essay bằng so khớp chuỗi, nên đáp án mẫu phải ngắn, tự nhiên và rõ ràng.
- Trả về JSON hợp lệ.
```

## 8. Dạng Đề Dịch Câu

Dạng đề này luyện dịch Việt-Anh hoặc Anh-Việt, phù hợp với câu ngắn, cụm từ, mẫu câu giao tiếp, email, công việc.

Nên có:

- Câu nguồn rõ ràng.
- Yêu cầu dịch sang ngôn ngữ đích.
- Đáp án mẫu tự nhiên.
- Giải thích từ vựng/cấu trúc cần dùng.

Thời gian gợi ý: 6 câu trong 15 phút, tức `timeLimit` khoảng `900`.

### Mẫu JSON

```json
{
  "title": "Translation A2-B1 - Daily English",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "essay",
      "question": "Translate into English: Tôi thường đi làm bằng xe buýt.",
      "correctAnswer": "I usually go to work by bus.",
      "explanation": "Usually dùng cho tần suất; go to work là đi làm; by bus là bằng xe buýt."
    },
    {
      "id": 2,
      "type": "essay",
      "question": "Translate into Vietnamese: Could you send me the report by Friday?",
      "correctAnswer": "Bạn có thể gửi cho tôi báo cáo trước thứ Sáu được không?",
      "explanation": "Could you... là cách yêu cầu lịch sự; by Friday nghĩa là trước hoặc chậm nhất vào thứ Sáu."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "Choose the most natural translation: Chúng tôi đang tìm một căn hộ gần trung tâm.",
      "options": ["A. We are looking for an apartment near the city center.", "B. We look an apartment at center.", "C. We finding a room nearby center.", "D. We are seeing apartment in middle."],
      "correctAnswer": "A. We are looking for an apartment near the city center.",
      "explanation": "Looking for là tìm kiếm; apartment là căn hộ; near the city center là gần trung tâm."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề dịch câu tiếng Anh cho trình độ [TRÌNH_ĐỘ], chủ đề [CHỦ_ĐỀ].

Yêu cầu:
- Số câu: [SỐ_CÂU].
- Kết hợp dịch Việt-Anh và Anh-Việt.
- Mỗi câu nên ngắn, đáp án mẫu tự nhiên và ít gây tranh cãi.
- Dùng essay cho câu dịch, multiple_choice cho câu chọn bản dịch tự nhiên nhất.
- Mỗi explanation bằng tiếng Việt, giải thích từ vựng/cấu trúc.
- Trả về JSON hợp lệ.
```

## 9. Dạng Đề Tìm Lỗi Sai

Dạng đề này luyện nhận diện lỗi ngữ pháp, từ vựng, giới từ, hòa hợp chủ ngữ-động từ, thì, word form.

Nên có:

- Một câu tiếng Anh có lỗi.
- 4 đoạn được đánh dấu A/B/C/D hoặc 4 phương án mô tả lỗi.
- `correctAnswer` là phần sai.
- Explanation nêu lỗi và cách sửa.

Thời gian gợi ý: 10 câu trong 12-15 phút, tức `timeLimit` khoảng `900`.

### Mẫu JSON

```json
{
  "title": "Error Identification B1",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Find the error: She go to the gym every morning.",
      "options": ["A. She", "B. go", "C. to the gym", "D. every morning"],
      "correctAnswer": "B. go",
      "explanation": "Chủ ngữ she là ngôi thứ ba số ít, hiện tại đơn phải dùng goes."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "Find the error: I am interested on learning English.",
      "options": ["A. I am", "B. interested on", "C. learning", "D. English"],
      "correctAnswer": "B. interested on",
      "explanation": "Dùng interested in, không dùng interested on."
    },
    {
      "id": 3,
      "type": "essay",
      "question": "Correct the sentence: He have finished his homework.",
      "correctAnswer": "He has finished his homework.",
      "explanation": "He đi với has trong thì hiện tại hoàn thành."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề tìm lỗi sai tiếng Anh cho trình độ [TRÌNH_ĐỘ].

Yêu cầu:
- Số câu: [SỐ_CÂU].
- Mỗi câu chỉ có một lỗi sai rõ ràng.
- Dùng multiple_choice với 4 phần A/B/C/D, correctAnswer là phần sai.
- Có thể thêm essay dạng sửa lại câu.
- Explanation bằng tiếng Việt phải nêu lỗi sai và câu đúng.
- Trả về JSON hợp lệ.
```

## 10. Dạng Đề Collocation Và Phrasal Verbs

Dạng đề này tập trung vào cụm từ tự nhiên, động từ đi kèm danh từ, giới từ, phrasal verbs và cách dùng trong câu.

Nên có:

- Chọn collocation đúng.
- Điền phrasal verb phù hợp.
- Phân biệt nghĩa các phrasal verbs gần nhau.
- Giải thích bằng ngữ cảnh.

Thời gian gợi ý: 15 câu trong 12-15 phút, tức `timeLimit` khoảng `900`.

### Mẫu JSON

```json
{
  "title": "Collocations and Phrasal Verbs B2",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Choose the correct collocation: She _____ a mistake in the report.",
      "options": ["A. did", "B. made", "C. took", "D. had"],
      "correctAnswer": "B. made",
      "explanation": "Collocation đúng là make a mistake, nghĩa là mắc lỗi."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "Please _____ off the lights before you leave.",
      "correctAnswer": "turn",
      "explanation": "Turn off nghĩa là tắt thiết bị điện."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "What does give up mean in this sentence: He gave up smoking last year?",
      "options": ["A. Started", "B. Stopped doing", "C. Explained", "D. Continued"],
      "correctAnswer": "B. Stopped doing",
      "explanation": "Give up nghĩa là từ bỏ, dừng làm một việc gì."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề collocation và phrasal verbs tiếng Anh cho trình độ [TRÌNH_ĐỘ], chủ đề [CHỦ_ĐỀ].

Yêu cầu:
- Số câu: [SỐ_CÂU].
- Ưu tiên ngữ cảnh đời sống/công việc thực tế.
- Dùng multiple_choice và fill_blank.
- Đáp án phải tự nhiên với người bản xứ.
- Explanation bằng tiếng Việt, nêu rõ nghĩa và cách dùng.
- Trả về JSON hợp lệ.
```

## 11. Dạng Đề TOEIC Reading Mini

Dạng đề này mô phỏng TOEIC Reading ở mức ngắn: hoàn thành câu, điền đoạn văn, email/thông báo và câu hỏi thông tin.

Nên có:

- Sentence completion về ngữ pháp/từ vựng.
- Text completion ngắn.
- Reading comprehension từ email, memo, ad, notice.
- Đáp án ngắn gọn, không cần kiến thức ngoài bài.

Thời gian gợi ý: 15 câu trong 18-22 phút, tức `timeLimit` khoảng `1200`.

### Mẫu JSON

```json
{
  "title": "TOEIC Reading Mini - Office Notice",
  "timeLimit": 1200,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "All employees must submit their travel expenses _____ Friday.",
      "options": ["A. by", "B. at", "C. in", "D. during"],
      "correctAnswer": "A. by",
      "explanation": "By Friday nghĩa là trước hoặc chậm nhất vào thứ Sáu."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "Read the notice: The cafeteria will be closed on Monday for maintenance. Free boxed lunches will be available in the lobby from 11:30 a.m. to 1:00 p.m. Why will the cafeteria be closed?",
      "options": ["A. For maintenance", "B. For a holiday", "C. For a staff meeting", "D. For a cooking class"],
      "correctAnswer": "A. For maintenance",
      "explanation": "Thông báo nói rõ cafeteria will be closed on Monday for maintenance."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "In the notice, where can employees get boxed lunches?",
      "options": ["A. In the cafeteria", "B. In the lobby", "C. In the meeting room", "D. At the front gate"],
      "correctAnswer": "B. In the lobby",
      "explanation": "Câu trong thông báo: boxed lunches will be available in the lobby."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề TOEIC Reading mini cho trình độ [TRÌNH_ĐỘ].

Yêu cầu:
- Số câu: [SỐ_CÂU].
- Có 3 nhóm: sentence completion, text completion, reading comprehension ngắn.
- Chủ đề công việc, văn phòng, email, lịch họp, thông báo, du lịch công tác.
- Dùng multiple_choice là chính.
- Explanation bằng tiếng Việt, ngắn gọn và rõ lý do.
- correctAnswer phải trùng với một option.
- Trả về JSON hợp lệ.
```

## 12. Dạng Đề IELTS Reading Mini

Dạng đề này mô phỏng IELTS Reading ở quy mô nhỏ: tìm thông tin, True/False/Not Given, summary completion, matching heading được chuyển thành trắc nghiệm.

Nên có:

- Passage học thuật/bán học thuật 180-350 từ.
- Câu hỏi detail, inference, vocabulary.
- True/False/Not Given bằng multiple_choice.
- Summary completion bằng fill_blank.

Thời gian gợi ý: 10 câu trong 20-30 phút, tức `timeLimit` khoảng `1800`.

### Mẫu JSON

```json
{
  "title": "IELTS Reading Mini - Urban Trees",
  "timeLimit": 1800,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Read the passage: Urban trees can reduce street temperatures, absorb air pollutants, and make neighborhoods more pleasant. However, cities must choose suitable species because some trees need more water or damage pavements with their roots. According to the passage, what is one benefit of urban trees?",
      "options": ["A. They can lower street temperatures", "B. They always need no water", "C. They replace all public transport", "D. They prevent every type of pollution"],
      "correctAnswer": "A. They can lower street temperatures",
      "explanation": "Bài đọc nói urban trees can reduce street temperatures."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "True, False, or Not Given: All tree species are suitable for every city.",
      "options": ["A. True", "B. False", "C. Not Given", "D. Cannot be decided"],
      "correctAnswer": "B. False",
      "explanation": "Bài đọc nói cities must choose suitable species, nên không phải mọi loài cây đều phù hợp với mọi thành phố."
    },
    {
      "id": 3,
      "type": "fill_blank",
      "question": "Complete the summary: Some trees may damage pavements with their _____.",
      "correctAnswer": "roots",
      "explanation": "Thông tin nằm trong câu: damage pavements with their roots."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề IELTS Reading mini cho trình độ [TRÌNH_ĐỘ] về chủ đề [CHỦ_ĐỀ].

Yêu cầu:
- Passage dài [SỐ_TỪ] từ, phong cách học thuật nhưng phù hợp trình độ.
- Tạo [SỐ_CÂU] câu hỏi, gồm multiple_choice, True/False/Not Given và fill_blank summary completion.
- Với True/False/Not Given, dùng type multiple_choice và options gồm True, False, Not Given.
- Giải thích bằng tiếng Việt, chỉ ra bằng chứng trong passage.
- Trả về JSON hợp lệ.
```

## 13. Dạng Đề Listening Qua Transcript

App hiện tại chưa có player audio riêng cho đề thi, nên có thể luyện listening bằng transcript, dialogue, hoặc dán link audio trong `question`. Nếu sau này thêm audio UI, có thể thêm trường `audioUrl` vào câu hỏi và cập nhật frontend.

Nên có:

- Dialogue ngắn hoặc transcript ngắn.
- Câu hỏi nghe lấy ý chính.
- Câu hỏi nghe chi tiết.
- Câu hỏi điền từ bị thiếu trong transcript.

Thời gian gợi ý: 1 transcript 5-8 câu trong 12-15 phút, tức `timeLimit` khoảng `900`.

### Mẫu JSON

```json
{
  "title": "Listening via Transcript A2 - Booking a Table",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Transcript: Customer: Hello, I would like to book a table for two tonight. Staff: Certainly. What time would you like to come? Customer: Around 7 p.m. What does the customer want to do?",
      "options": ["A. Cancel a booking", "B. Book a table", "C. Order delivery", "D. Ask for directions"],
      "correctAnswer": "B. Book a table",
      "explanation": "Khách nói I would like to book a table for two tonight."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "Complete the sentence from the transcript: I would like to book a table for _____ tonight.",
      "correctAnswer": "two",
      "explanation": "Trong transcript, khách đặt bàn cho hai người: for two."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "What time does the customer want to come?",
      "options": ["A. Around 6 p.m.", "B. Around 7 p.m.", "C. Around 8 p.m.", "D. Around 9 p.m."],
      "correctAnswer": "B. Around 7 p.m.",
      "explanation": "Khách nói Around 7 p.m."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề listening qua transcript cho trình độ [TRÌNH_ĐỘ], chủ đề [CHỦ_ĐỀ].

Yêu cầu:
- Tạo một dialogue/transcript ngắn.
- Tạo [SỐ_CÂU] câu hỏi dựa trên transcript.
- Câu 1 nên chứa transcript trong question.
- Gồm câu hỏi main idea, detail và fill_blank.
- Giải thích bằng tiếng Việt.
- Trả về JSON hợp lệ.
```

## 14. Dạng Đề Writing Prompt Ngắn

Dạng đề này dùng để luyện viết câu/đoạn ngắn. Cần lưu ý: app hiện tại chấm điểm bằng so khớp `correctAnswer`, nên dạng này phù hợp để đưa đáp án mẫu và tự học đối chiếu hơn là chấm điểm tự động công bằng.

Nên có:

- Đề bài viết ngắn rõ yêu cầu.
- Gợi ý số từ.
- Đáp án mẫu trong `correctAnswer`.
- Explanation nêu cấu trúc, ý tưởng, từ vựng nên dùng.

Thời gian gợi ý: 1 đề 10-20 phút, tức `timeLimit` từ `900` đến `1800`.

### Mẫu JSON

```json
{
  "title": "Writing Prompt B1 - Email Invitation",
  "timeLimit": 1200,
  "questions": [
    {
      "id": 1,
      "type": "essay",
      "question": "Write a short email inviting your friend to your birthday party. Include the date, time, place, and one activity. Write 60-80 words.",
      "correctAnswer": "Hi Anna, I hope you are well. I am having a birthday party this Saturday at 6 p.m. at my house. We will have dinner, play games, and listen to music. I would be very happy if you could come. Please let me know if you are free. Best, Minh",
      "explanation": "Email mẫu có lời chào, mục đích mời, thời gian, địa điểm, hoạt động và câu kết lịch sự."
    }
  ]
}
```

### Prompt Tạo Đề

```text
Hãy tạo một đề writing ngắn cho trình độ [TRÌNH_ĐỘ], chủ đề [CHỦ_ĐỀ].

Yêu cầu:
- Số câu: [SỐ_CÂU], mỗi câu là một prompt viết ngắn.
- Dùng type essay.
- Đề bài nêu rõ số từ, ngữ cảnh và các ý bắt buộc.
- correctAnswer là bài mẫu tự nhiên, đúng trình độ.
- explanation bằng tiếng Việt, nêu bố cục và điểm ngôn ngữ cần học.
- Trả về JSON hợp lệ.
```

## 15. Prompt Tổng Quát Để Tạo Bất Kỳ Dạng Đề Nào

Dùng prompt này khi muốn AI tạo file JSON import trực tiếp vào app.

```text
Bạn là chuyên gia biên soạn đề luyện tập tiếng Anh cho ứng dụng học tập.

Hãy tạo một đề luyện tập theo thông tin sau:
- Dạng đề: [DẠNG_ĐỀ]
- Chủ đề: [CHỦ_ĐỀ]
- Trình độ: [A1/A2/B1/B2/C1]
- Số câu: [SỐ_CÂU]
- Thời gian mong muốn: [SỐ_PHÚT] phút
- Trọng tâm kiến thức: [TỪ_VỰNG/NGỮ_PHÁP/ĐỌC_HIỂU/DỊCH/TOEIC/IELTS/...]

Ràng buộc bắt buộc:
1. Trả về duy nhất một JSON hợp lệ, không markdown, không giải thích ngoài JSON.
2. JSON phải có đúng 3 trường cấp cao: title, timeLimit, questions.
3. timeLimit tính bằng giây.
4. Mỗi câu hỏi có id tăng dần từ 1.
5. Chỉ dùng các type sau: multiple_choice, fill_blank, essay.
6. Nếu type là multiple_choice:
   - Bắt buộc có options gồm 4 lựa chọn.
   - correctAnswer phải trùng khớp 100% với một phần tử trong options.
7. Nếu type là fill_blank:
   - question nên có dấu _____.
   - correctAnswer nên là một từ/cụm từ ngắn, không có nhiều biến thể.
8. Nếu type là essay:
   - question phải yêu cầu câu trả lời ngắn hoặc có đáp án mẫu rõ ràng.
   - correctAnswer là đáp án mẫu tự nhiên.
9. Mỗi câu có explanation bằng tiếng Việt, giải thích vì sao đáp án đúng và nêu kiến thức cần học.
10. Không tạo đáp án mơ hồ, không tạo câu hỏi cần kiến thức ngoài nếu không cung cấp trong đề.

Định dạng JSON cần theo mẫu:
{
  "title": "Tên đề",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Câu hỏi...",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "correctAnswer": "A. ...",
      "explanation": "Giải thích..."
    }
  ]
}
```

## 16. Checklist Trước Khi Import JSON

- File có đuôi `.json`.
- JSON hợp lệ, không có dấu phẩy thừa ở phần tử cuối.
- Có `title`, `timeLimit`, `questions`.
- `questions` là mảng và không rỗng.
- Mỗi câu có `id`, `type`, `question`, `correctAnswer`, `explanation`.
- `multiple_choice` có đúng 4 `options`.
- `correctAnswer` của `multiple_choice` trùng khớp với một option.
- `timeLimit` đã đổi sang giây.
- Không dùng thêm type mới nếu frontend chưa hỗ trợ.

## 17. Nếu Muốn Thêm Type Câu Hỏi Mới Vào Code

Nếu muốn tạo các type mới như `matching`, `ordering`, `speaking`, `listening_audio`, cần cập nhật cả backend và frontend:

1. Thêm type vào interface câu hỏi trong `frontend/src/features/exercise/TakeExamPage.tsx`.
2. Thêm UI render type mới trong `TakeExamPage.tsx`.
3. Thêm hiển thị kết quả type mới trong `frontend/src/features/exercise/ExamAttemptDetailsPage.tsx`.
4. Cập nhật prompt tạo đề trong `backend/src/services/ai.ts` để AI có thể sinh type mới.
5. Cập nhật logic chấm điểm trong `backend/src/routes/exam.routes.ts`, vì hiện tại mới so khớp `correctAnswer`.
6. Tạo ít nhất một JSON mẫu để test import và làm bài.
