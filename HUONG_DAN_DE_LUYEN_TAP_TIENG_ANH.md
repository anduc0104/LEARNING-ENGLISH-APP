# Huong dan them cac dang de luyen tap tieng Anh

Tai lieu nay dung de tao file `.json` import truc tiep vao man hinh **Luyen de thi tieng Anh** cua app. Moi de hien tai co 3 kieu cau hoi duoc UI ho tro:

- `multiple_choice`: trac nghiem, can co `options`; `correctAnswer` phai trung khop 100% voi mot lua chon trong `options`.
- `fill_blank`: dien tu/cum tu vao cho trong; cau hoi nen co `_____`; `correctAnswer` la dap an chuan.
- `essay`: cau tra loi ngan, dich cau, viet lai cau; hien tai he thong van cham bang so khop chuoi, nen nen dung cho dap an ngan/co dinh. Neu muon cham bai viet dai theo y nghia, can nang cap logic cham diem AI.

## 1. Cau truc JSON chung

```json
{
  "title": "Ten de luyen tap",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Noi dung cau hoi",
      "options": ["A. Lua chon 1", "B. Lua chon 2", "C. Lua chon 3", "D. Lua chon 4"],
      "correctAnswer": "B. Lua chon 2",
      "explanation": "Giai thich bang tieng Viet."
    }
  ]
}
```

Quy uoc quan trong:

- `timeLimit` tinh bang giay. Vi du: `600` la 10 phut, `900` la 15 phut, `1200` la 20 phut.
- `id` tang dan tu 1.
- `questions` la mang cau hoi.
- Nen viet `explanation` bang tieng Viet de hoc vien hieu vi sao dap an dung.
- Voi `fill_blank`, han che dap an co nhieu bien the. He thong hien tai khong chap nhan nhieu dap an dung cho cung mot cau.

## 2. Bang thoi gian goi y

| Dang de | So cau goi y | Thoi gian/cau | `timeLimit` goi y |
| --- | ---: | ---: | ---: |
| Tu vung theo chu de | 10-20 | 45-60 giay | 600-1200 |
| Ngu phap | 10-20 | 60-90 giay | 900-1500 |
| Doc hieu ngan | 5-10 | 90-120 giay, cong 3-5 phut doc bai | 900-1500 |
| Cloze test/dien khuyet | 8-15 | 60-90 giay | 900-1200 |
| Viet lai cau | 5-10 | 90-150 giay | 900-1500 |
| Dich cau | 5-10 | 90-180 giay | 900-1800 |
| Tim loi sai | 8-15 | 60-90 giay | 900-1200 |
| Collocation/phrasal verbs | 10-20 | 45-75 giay | 600-1200 |
| TOEIC Reading mini | 10-20 | 60-90 giay | 900-1800 |
| IELTS Reading mini | 8-14 | 90-150 giay | 1200-2400 |
| Listening qua transcript | 5-12 | 60-120 giay | 900-1500 |
| Writing prompt ngan | 1-3 | 8-20 phut/cau | 900-3600 |

## 3. Dang de tu vung theo chu de

Dang de nay kiem tra nghia tu, cach dung tu, tu loai, collocation co ban va kha nang dat tu vao ngu canh.

Nen co:

- Cau hoi chon nghia dung.
- Cau hoi dien tu vao cau.
- Cau hoi chon tu dong nghia/trai nghia.
- Giai thich kem vi du ngan.

Thoi gian goi y: 10 cau trong 8-10 phut, tuc `timeLimit` khoang `600`.

### Mau JSON

```json
{
  "title": "Tu vung B1 - Travel",
  "timeLimit": 600,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "What does the word itinerary mean?",
      "options": ["A. A travel plan", "B. A type of luggage", "C. A hotel receipt", "D. A train station"],
      "correctAnswer": "A. A travel plan",
      "explanation": "Itinerary la lich trinh hoac ke hoach di chuyen trong mot chuyen di."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "You need a valid _____ before you can enter some countries.",
      "correctAnswer": "visa",
      "explanation": "Visa la thi thuc, giay phep cho phep nhap canh vao mot quoc gia."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "Choose the best synonym for destination.",
      "options": ["A. Journey", "B. Place to go", "C. Ticket", "D. Backpack"],
      "correctAnswer": "B. Place to go",
      "explanation": "Destination la diem den, noi ma nguoi noi muon toi."
    }
  ]
}
```

### Prompt tao de

```text
Ban la giao vien tieng Anh. Hay tao mot de tu vung theo chu de [CHU_DE] cho trinh do [TRINH_DO].

Yeu cau:
- So cau: [SO_CAU].
- Chi dung 3 type: multiple_choice, fill_blank, essay.
- Uu tien multiple_choice va fill_blank.
- Moi cau co explanation bang tieng Viet.
- correctAnswer cua multiple_choice phai trung khop 100% voi mot phan tu trong options.
- timeLimit tinh bang giay, chon thoi gian hop ly 45-60 giay/cau.
- Tra ve duy nhat mot JSON hop le, khong markdown, khong giai thich ngoai JSON.
```

## 4. Dang de ngu phap

Dang de nay kiem tra thi, cau dieu kien, bi dong, menh de quan he, gioi tu, mao tu, so sanh, modal verbs hoac mot chu diem ngu phap cu the.

Nen co:

- Cau hoi chon dap an dung trong ngu canh.
- Cau hoi dien dang dung cua dong tu/cum tu.
- Cau hoi viet lai cau ngan neu dap an co the co dinh.
- Giai thich quy tac ngu phap.

Thoi gian goi y: 12 cau trong 12-15 phut, tuc `timeLimit` khoang `900`.

### Mau JSON

```json
{
  "title": "Ngu phap B1 - Present Perfect vs Past Simple",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "I _____ this movie three times.",
      "options": ["A. saw", "B. have seen", "C. see", "D. am seeing"],
      "correctAnswer": "B. have seen",
      "explanation": "Dung present perfect khi noi ve trai nghiem tinh den hien tai, khong nhan manh thoi diem cu the."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "She _____ to London in 2021.",
      "correctAnswer": "moved",
      "explanation": "Co moc thoi gian cu the in 2021 nen dung past simple."
    },
    {
      "id": 3,
      "type": "essay",
      "question": "Rewrite using present perfect: I started learning English in 2020 and I still learn it now.",
      "correctAnswer": "I have learned English since 2020.",
      "explanation": "Dung have learned voi since 2020 de dien ta hanh dong bat dau trong qua khu va tiep tuc den hien tai."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de ngu phap tieng Anh ve chu diem [CHU_DIEM_NGU_PHAP] cho trinh do [TRINH_DO].

Yeu cau:
- So cau: [SO_CAU].
- Ket hop multiple_choice, fill_blank va mot vai essay dang viet lai cau ngan.
- Moi explanation phai neu quy tac ngu phap bang tieng Viet.
- Dap an fill_blank chi nen la mot tu hoac mot cum ngan.
- correctAnswer cua multiple_choice phai trung voi options.
- Tra ve JSON co title, timeLimit, questions.
```

## 5. Dang de doc hieu ngan

Dang de nay dua mot doan van ngan, email, thong bao, bai blog hoac mau tin roi hoi ve y chinh, chi tiet, suy luan, tu vung trong ngu canh.

Nen co:

- Mot passage ngan 120-250 tu.
- Cau hoi main idea.
- Cau hoi detail.
- Cau hoi inference.
- Cau hoi vocabulary in context.

Thoi gian goi y: 1 bai doc 5 cau trong 12-15 phut, tuc `timeLimit` khoang `900`.

### Mau JSON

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
      "explanation": "Doan van noi ve viec khu vuon cong dong phat trien tu nhom nho thanh du an co ich cho cu dan."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "According to the passage, when did the neighbors start the garden?",
      "options": ["A. Last winter", "B. Last spring", "C. This summer", "D. Every weekend"],
      "correctAnswer": "B. Last spring",
      "explanation": "Thong tin nam ngay cau dau: started a small community garden last spring."
    },
    {
      "id": 3,
      "type": "fill_blank",
      "question": "The garden provides fresh _____ for local residents.",
      "correctAnswer": "vegetables",
      "explanation": "Cau trong bai viet: provides fresh vegetables for local residents."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de doc hieu tieng Anh cho trinh do [TRINH_DO] ve chu de [CHU_DE].

Yeu cau:
- Tao 1 passage dai [SO_TU] tu.
- Tao [SO_CAU] cau hoi dua tren passage.
- Cau 1 nen chua passage trong truong question.
- Cac cau sau co the bat dau bang According to the passage...
- Gom main idea, detail, inference va vocabulary in context.
- Dung multiple_choice va fill_blank.
- Giai thich dap an bang tieng Viet.
- Tra ve duy nhat JSON hop le.
```

## 6. Dang de cloze test/dien khuyet

Dang de nay dua mot doan van co nhieu cho trong, hoc vien dien tu, gioi tu, lien tu, dang dong tu hoac chon dap an phu hop.

Nen co:

- Doan van ngan, moi cau hoi tap trung vao mot cho trong.
- Dap an la mot tu/cum tu ngan.
- Giai thich dua tren ngu phap hoac ngu nghia.

Thoi gian goi y: 10 cho trong trong 12-15 phut, tuc `timeLimit` khoang `900`.

### Mau JSON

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
      "explanation": "Chu ngu Anna la ngoi thu ba so it, thi hien tai don nen dong tu want them s."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "She usually leaves home _____ 7:30 a.m.",
      "options": ["A. in", "B. on", "C. at", "D. by"],
      "correctAnswer": "C. at",
      "explanation": "Dung at voi gio cu the."
    },
    {
      "id": 3,
      "type": "fill_blank",
      "question": "After work, she is often tired, _____ she still goes for a short walk.",
      "correctAnswer": "but",
      "explanation": "But noi hai y doi lap: met nhung van di dao."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de cloze test tieng Anh ve chu de [CHU_DE] cho trinh do [TRINH_DO].

Yeu cau:
- Tao [SO_CAU] cau hoi, moi cau co mot cho trong _____.
- Dap an fill_blank chi la mot tu hoac cum ngan.
- Co the xen ke multiple_choice cho nhung cau can 4 lua chon.
- Moi cau co explanation bang tieng Viet, neu ro ly do ngu phap/ngu nghia.
- timeLimit tinh bang giay, khoang 60-90 giay/cau.
- Tra ve JSON hop le.
```

## 7. Dang de viet lai cau

Dang de nay luyen sentence transformation: dung tu goi y, doi thi, doi cau truc, passive voice, reported speech, conditional, relative clause.

Nen co:

- Cau goc.
- Yeu cau viet lai cau sao cho nghia khong doi.
- Dap an mau ngan va co dinh.
- Giai thich cau truc da dung.

Thoi gian goi y: 8 cau trong 15-20 phut, tuc `timeLimit` khoang `1200`.

### Mau JSON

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
      "explanation": "Cau truc too + adjective + for someone + to V dien ta qua... den noi khong the lam gi."
    },
    {
      "id": 2,
      "type": "essay",
      "question": "Rewrite in passive voice: They built this bridge in 1990.",
      "correctAnswer": "This bridge was built in 1990.",
      "explanation": "Tan ngu this bridge thanh chu ngu cau bi dong; qua khu don dung was built."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "Which sentence has the same meaning as: I have never eaten sushi before?",
      "options": ["A. This is the first time I have eaten sushi.", "B. I ate sushi yesterday.", "C. I never eat food.", "D. Sushi is always eaten by me."],
      "correctAnswer": "A. This is the first time I have eaten sushi.",
      "explanation": "This is the first time + present perfect dien ta trai nghiem lan dau."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao de viet lai cau tieng Anh cho trinh do [TRINH_DO], tap trung vao [CHU_DIEM].

Yeu cau:
- So cau: [SO_CAU].
- Dung type essay cho cau viet lai co dap an mau co dinh.
- Co the them multiple_choice neu co nhieu phuong an de hoc vien chon.
- Moi cau co explanation bang tieng Viet, neu cau truc mau.
- Luu y he thong cham essay bang so khop chuoi, nen dap an mau phai ngan, tu nhien va ro rang.
- Tra ve JSON hop le.
```

## 8. Dang de dich cau

Dang de nay luyen dich Viet-Anh hoac Anh-Viet, phu hop voi cau ngan, cum tu, mau cau giao tiep, email, cong viec.

Nen co:

- Cau nguon ro rang.
- Yeu cau dich sang ngon ngu dich.
- Dap an mau tu nhien.
- Giai thich tu vung/cau truc can dung.

Thoi gian goi y: 6 cau trong 15 phut, tuc `timeLimit` khoang `900`.

### Mau JSON

```json
{
  "title": "Translation A2-B1 - Daily English",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "essay",
      "question": "Translate into English: Toi thuong di lam bang xe buyt.",
      "correctAnswer": "I usually go to work by bus.",
      "explanation": "Usually dung cho tan suat; go to work la di lam; by bus la bang xe buyt."
    },
    {
      "id": 2,
      "type": "essay",
      "question": "Translate into Vietnamese: Could you send me the report by Friday?",
      "correctAnswer": "Ban co the gui cho toi bao cao truoc thu Sau duoc khong?",
      "explanation": "Could you... la cach yeu cau lich su; by Friday nghia la truoc hoac cham nhat vao thu Sau."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "Choose the most natural translation: Chung toi dang tim mot can ho gan trung tam.",
      "options": ["A. We are looking for an apartment near the city center.", "B. We look an apartment at center.", "C. We finding a room nearby center.", "D. We are seeing apartment in middle."],
      "correctAnswer": "A. We are looking for an apartment near the city center.",
      "explanation": "Looking for la tim kiem; apartment la can ho; near the city center la gan trung tam."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de dich cau tieng Anh cho trinh do [TRINH_DO], chu de [CHU_DE].

Yeu cau:
- So cau: [SO_CAU].
- Ket hop dich Viet-Anh va Anh-Viet.
- Moi cau nen ngan, dap an mau tu nhien va it gay tranh cai.
- Dung essay cho cau dich, multiple_choice cho cau chon ban dich tu nhien nhat.
- Moi explanation bang tieng Viet, giai thich tu vung/cau truc.
- Tra ve JSON hop le.
```

## 9. Dang de tim loi sai

Dang de nay luyen nhan dien loi ngu phap, tu vung, gioi tu, hoa hop chu ngu-dong tu, thi, word form.

Nen co:

- Mot cau tieng Anh co loi.
- 4 doan duoc danh dau A/B/C/D hoac 4 phuong an mo ta loi.
- `correctAnswer` la phan sai.
- Explanation neu loi va cach sua.

Thoi gian goi y: 10 cau trong 12-15 phut, tuc `timeLimit` khoang `900`.

### Mau JSON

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
      "explanation": "Chu ngu she la ngoi thu ba so it, hien tai don phai dung goes."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "Find the error: I am interested on learning English.",
      "options": ["A. I am", "B. interested on", "C. learning", "D. English"],
      "correctAnswer": "B. interested on",
      "explanation": "Dung interested in, khong dung interested on."
    },
    {
      "id": 3,
      "type": "essay",
      "question": "Correct the sentence: He have finished his homework.",
      "correctAnswer": "He has finished his homework.",
      "explanation": "He di voi has trong thi hien tai hoan thanh."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de tim loi sai tieng Anh cho trinh do [TRINH_DO].

Yeu cau:
- So cau: [SO_CAU].
- Moi cau chi co mot loi sai ro rang.
- Dung multiple_choice voi 4 phan A/B/C/D, correctAnswer la phan sai.
- Co the them essay dang sua lai cau.
- Explanation bang tieng Viet phai neu loi sai va cau dung.
- Tra ve JSON hop le.
```

## 10. Dang de collocation va phrasal verbs

Dang de nay tap trung vao cum tu tu nhien, dong tu di kem danh tu, gioi tu, phrasal verbs va cach dung trong cau.

Nen co:

- Chon collocation dung.
- Dien phrasal verb phu hop.
- Phan biet nghia cac phrasal verbs gan nhau.
- Giai thich bang ngu canh.

Thoi gian goi y: 15 cau trong 12-15 phut, tuc `timeLimit` khoang `900`.

### Mau JSON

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
      "explanation": "Collocation dung la make a mistake, nghia la mac loi."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "Please _____ off the lights before you leave.",
      "correctAnswer": "turn",
      "explanation": "Turn off nghia la tat thiet bi dien."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "What does give up mean in this sentence: He gave up smoking last year?",
      "options": ["A. Started", "B. Stopped doing", "C. Explained", "D. Continued"],
      "correctAnswer": "B. Stopped doing",
      "explanation": "Give up nghia la tu bo, dung lam mot viec gi."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de collocation va phrasal verbs tieng Anh cho trinh do [TRINH_DO], chu de [CHU_DE].

Yeu cau:
- So cau: [SO_CAU].
- Uu tien ngu canh doi song/cong viec thuc te.
- Dung multiple_choice va fill_blank.
- Dap an phai tu nhien voi nguoi ban xu.
- Explanation bang tieng Viet, neu ro nghia va cach dung.
- Tra ve JSON hop le.
```

## 11. Dang de TOEIC Reading mini

Dang de nay mo phong TOEIC Reading o muc ngan: hoan thanh cau, dien doan van, email/thong bao va cau hoi thong tin.

Nen co:

- Sentence completion ve ngu phap/tu vung.
- Text completion ngan.
- Reading comprehension tu email, memo, ad, notice.
- Dap an ngan gon, khong can kien thuc ngoai bai.

Thoi gian goi y: 15 cau trong 18-22 phut, tuc `timeLimit` khoang `1200`.

### Mau JSON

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
      "explanation": "By Friday nghia la truoc hoac cham nhat vao thu Sau."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "Read the notice: The cafeteria will be closed on Monday for maintenance. Free boxed lunches will be available in the lobby from 11:30 a.m. to 1:00 p.m. Why will the cafeteria be closed?",
      "options": ["A. For maintenance", "B. For a holiday", "C. For a staff meeting", "D. For a cooking class"],
      "correctAnswer": "A. For maintenance",
      "explanation": "Thong bao noi ro cafeteria will be closed on Monday for maintenance."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "In the notice, where can employees get boxed lunches?",
      "options": ["A. In the cafeteria", "B. In the lobby", "C. In the meeting room", "D. At the front gate"],
      "correctAnswer": "B. In the lobby",
      "explanation": "Cau trong thong bao: boxed lunches will be available in the lobby."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de TOEIC Reading mini cho trinh do [TRINH_DO].

Yeu cau:
- So cau: [SO_CAU].
- Co 3 nhom: sentence completion, text completion, reading comprehension ngan.
- Chu de cong viec, van phong, email, lich hop, thong bao, du lich cong tac.
- Dung multiple_choice la chinh.
- Explanation bang tieng Viet, ngan gon va ro ly do.
- correctAnswer phai trung voi mot option.
- Tra ve JSON hop le.
```

## 12. Dang de IELTS Reading mini

Dang de nay mo phong IELTS Reading o quy mo nho: tim thong tin, True/False/Not Given, summary completion, matching heading duoc chuyen thanh trac nghiem.

Nen co:

- Passage hoc thuat/ban hoc thuat 180-350 tu.
- Cau hoi detail, inference, vocabulary.
- True/False/Not Given bang multiple_choice.
- Summary completion bang fill_blank.

Thoi gian goi y: 10 cau trong 20-30 phut, tuc `timeLimit` khoang `1800`.

### Mau JSON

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
      "explanation": "Bai doc noi urban trees can reduce street temperatures."
    },
    {
      "id": 2,
      "type": "multiple_choice",
      "question": "True, False, or Not Given: All tree species are suitable for every city.",
      "options": ["A. True", "B. False", "C. Not Given", "D. Cannot be decided"],
      "correctAnswer": "B. False",
      "explanation": "Bai doc noi cities must choose suitable species, nen khong phai moi loai cay deu phu hop voi moi thanh pho."
    },
    {
      "id": 3,
      "type": "fill_blank",
      "question": "Complete the summary: Some trees may damage pavements with their _____.",
      "correctAnswer": "roots",
      "explanation": "Thong tin nam trong cau: damage pavements with their roots."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de IELTS Reading mini cho trinh do [TRINH_DO] ve chu de [CHU_DE].

Yeu cau:
- Passage dai [SO_TU] tu, phong cach hoc thuat nhung phu hop trinh do.
- Tao [SO_CAU] cau hoi, gom multiple_choice, True/False/Not Given va fill_blank summary completion.
- Voi True/False/Not Given, dung type multiple_choice va options gom True, False, Not Given.
- Giai thich bang tieng Viet, chi ra bang chung trong passage.
- Tra ve JSON hop le.
```

## 13. Dang de listening qua transcript

App hien tai chua co player audio rieng cho de thi, nen co the luyen listening bang transcript, dialogue, hoac dan link audio trong `question`. Neu sau nay them audio UI, co the them truong `audioUrl` vao cau hoi va cap nhat frontend.

Nen co:

- Dialogue ngan hoac transcript ngan.
- Cau hoi nghe lay y chinh.
- Cau hoi nghe chi tiet.
- Cau hoi dien tu bi thieu trong transcript.

Thoi gian goi y: 1 transcript 5-8 cau trong 12-15 phut, tuc `timeLimit` khoang `900`.

### Mau JSON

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
      "explanation": "Khach noi I would like to book a table for two tonight."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "Complete the sentence from the transcript: I would like to book a table for _____ tonight.",
      "correctAnswer": "two",
      "explanation": "Trong transcript, khach dat ban cho hai nguoi: for two."
    },
    {
      "id": 3,
      "type": "multiple_choice",
      "question": "What time does the customer want to come?",
      "options": ["A. Around 6 p.m.", "B. Around 7 p.m.", "C. Around 8 p.m.", "D. Around 9 p.m."],
      "correctAnswer": "B. Around 7 p.m.",
      "explanation": "Khach noi Around 7 p.m."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de listening qua transcript cho trinh do [TRINH_DO], chu de [CHU_DE].

Yeu cau:
- Tao mot dialogue/transcript ngan.
- Tao [SO_CAU] cau hoi dua tren transcript.
- Cau 1 nen chua transcript trong question.
- Gom cau hoi main idea, detail va fill_blank.
- Giai thich bang tieng Viet.
- Tra ve JSON hop le.
```

## 14. Dang de writing prompt ngan

Dang de nay dung de luyen viet cau/doan ngan. Can luu y: app hien tai cham diem bang so khop `correctAnswer`, nen dang nay phu hop de dua dap an mau va tu hoc doi chieu hon la cham diem tu dong cong bang.

Nen co:

- De bai viet ngan ro yeu cau.
- Goi y so tu.
- Dap an mau trong `correctAnswer`.
- Explanation neu cau truc, y tuong, tu vung nen dung.

Thoi gian goi y: 1 de 10-20 phut, tuc `timeLimit` tu `900` den `1800`.

### Mau JSON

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
      "explanation": "Email mau co loi chao, muc dich moi, thoi gian, dia diem, hoat dong va cau ket lich su."
    }
  ]
}
```

### Prompt tao de

```text
Hay tao mot de writing ngan cho trinh do [TRINH_DO], chu de [CHU_DE].

Yeu cau:
- So cau: [SO_CAU], moi cau la mot prompt viet ngan.
- Dung type essay.
- De bai neu ro so tu, ngu canh va cac y bat buoc.
- correctAnswer la bai mau tu nhien, dung trinh do.
- explanation bang tieng Viet, neu bo cuc va diem ngon ngu can hoc.
- Tra ve JSON hop le.
```

## 15. Prompt tong quat de tao bat ky dang de nao

Dung prompt nay khi muon AI tao file JSON import truc tiep vao app.

```text
Ban la chuyen gia bien soan de luyen tap tieng Anh cho ung dung hoc tap.

Hay tao mot de luyen tap theo thong tin sau:
- Dang de: [DANG_DE]
- Chu de: [CHU_DE]
- Trinh do: [A1/A2/B1/B2/C1]
- So cau: [SO_CAU]
- Thoi gian mong muon: [SO_PHUT] phut
- Trong tam kien thuc: [TU_VUNG/NGU_PHAP/DOC_HIEU/DICH/TOEIC/IELTS/...]

Rang buoc bat buoc:
1. Tra ve duy nhat mot JSON hop le, khong markdown, khong giai thich ngoai JSON.
2. JSON phai co dung 3 truong cap cao: title, timeLimit, questions.
3. timeLimit tinh bang giay.
4. Moi cau hoi co id tang dan tu 1.
5. Chi dung cac type sau: multiple_choice, fill_blank, essay.
6. Neu type la multiple_choice:
   - Bat buoc co options gom 4 lua chon.
   - correctAnswer phai trung khop 100% voi mot phan tu trong options.
7. Neu type la fill_blank:
   - question nen co dau _____.
   - correctAnswer nen la mot tu/cum tu ngan, khong co nhieu bien the.
8. Neu type la essay:
   - question phai yeu cau cau tra loi ngan hoac co dap an mau ro rang.
   - correctAnswer la dap an mau tu nhien.
9. Moi cau co explanation bang tieng Viet, giai thich vi sao dap an dung va neu kien thuc can hoc.
10. Khong tao dap an mo ho, khong tao cau hoi can kien thuc ngoai neu khong cung cap trong de.

Dinh dang JSON can theo mau:
{
  "title": "Ten de",
  "timeLimit": 900,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Cau hoi...",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "correctAnswer": "A. ...",
      "explanation": "Giai thich..."
    }
  ]
}
```

## 16. Checklist truoc khi import JSON

- File co duoi `.json`.
- JSON hop le, khong co dau phay thua o phan tu cuoi.
- Co `title`, `timeLimit`, `questions`.
- `questions` la mang va khong rong.
- Moi cau co `id`, `type`, `question`, `correctAnswer`, `explanation`.
- `multiple_choice` co dung 4 `options`.
- `correctAnswer` cua `multiple_choice` trung khop voi mot option.
- `timeLimit` da doi sang giay.
- Khong dung them type moi neu frontend chua ho tro.

## 17. Neu muon them type cau hoi moi vao code

Neu muon tao cac type moi nhu `matching`, `ordering`, `speaking`, `listening_audio`, can cap nhat ca backend va frontend:

1. Them type vao interface cau hoi trong `frontend/src/features/exercise/TakeExamPage.tsx`.
2. Them UI render type moi trong `TakeExamPage.tsx`.
3. Them hien thi ket qua type moi trong `frontend/src/features/exercise/ExamAttemptDetailsPage.tsx`.
4. Cap nhat prompt tao de trong `backend/src/services/ai.ts` de AI co the sinh type moi.
5. Cap nhat logic cham diem trong `backend/src/routes/exam.routes.ts`, vi hien tai moi so khop `correctAnswer`.
6. Tao it nhat mot JSON mau de test import va lam bai.
