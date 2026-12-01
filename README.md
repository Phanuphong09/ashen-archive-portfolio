# THE ASHEN ARCHIVE — Portfolio

เว็บไซต์ Portfolio แบบ Single Page สำหรับ GitHub Pages ในธีมวิหารโบราณ Dark Fantasy พร้อมภาพฉาก cinematic ที่สร้างขึ้นใหม่

## โครงสร้างไฟล์
- `index.html` — โครงสร้างหน้าเว็บและส่วนต่าง ๆ
- `style.css` — ธีม Dark Fantasy, Responsive และแอนิเมชัน CSS
- `script.js` — เมนู, ตัวกรองทักษะ, Modal โปรเจกต์, คัดลอกอีเมล และ GSAP
- `data.js` — ข้อมูลเจ้าของเว็บ ทักษะ โปรเจกต์ และเส้นทางการศึกษา
- `assets/profile.png` — รูปโปรไฟล์ที่ดึงจาก Resume ที่ให้มา
- `assets/ancient-sanctuary.webp` — ภาพฉากวิหารโบราณสำหรับ fallback / ภาพประกอบ
- `assets/bonfire-scene.mp4` — คลิปฉากอัศวินพักข้างกองไฟที่ผู้ใช้ส่งมา ปรับขนาดและบีบอัดสำหรับใช้เป็นวิดีโอพื้นหลัง
- `assets/bonfire-poster.jpg` — ภาพปกวิดีโอ ใช้แสดงก่อนวิดีโอเริ่มเล่น

## เปิดใช้งานในเครื่อง
ดับเบิลคลิก `index.html` หรือเปิดผ่าน Live Server ใน VS Code
GSAP และ Google Fonts ใช้ CDN จึงต้องเชื่อมต่ออินเทอร์เน็ตเพื่อโหลด แต่เนื้อหาหลักยังทำงานได้หาก GSAP โหลดไม่สำเร็จ

## นำขึ้น GitHub Pages
1. สร้าง Repository ใหม่บน GitHub เช่น `ashen-archive-portfolio`
2. อัปโหลดไฟล์และโฟลเดอร์ทั้งหมด โดยให้ `index.html` อยู่ที่ root
3. ไปที่ Settings → Pages
4. ใน Build and deployment เลือก Deploy from a branch
5. เลือก Branch `main` และ Folder `/ (root)` แล้วกด Save
6. รอ GitHub Pages สร้างเว็บไซต์ แล้วเปิด URL ที่ GitHub แจ้ง

## หมายเหตุ
- แอนิเมชันเคารพ `prefers-reduced-motion` และมีปุ่มปิดแอนิเมชัน
- วิดีโอพื้นหลังเล่นแบบ muted / autoplay / loop / playsinline เพื่อไม่รบกวนผู้ชม และมี poster สำรอง
- ปุ่มรูปวงแหวนบนแถบนำทางใช้ปิด/เปิดเอฟเฟกต์เคลื่อนไหว รวมถึงหยุด/เล่นวิดีโอฉากหลัง
- ค่าคุณลักษณะในกราฟเป็นภาพประกอบ ไม่ใช่คะแนนประเมินจริง

## V4 additions
- แสดงชื่อมหาวิทยาลัยในหน้าแรกและส่วน Character Status (อ่านจาก `profile.university` ใน `data.js`)
- การ์ดโปรไฟล์พลิกได้: วางเมาส์เพื่อเอฟเฟกต์เอียง/เรืองแสง และคลิกหรือกด Enter/Space เพื่อพลิกดูตัวละครนักผจญภัยพิกเซล
- เพิ่มภาพ `assets/pixel-adventurer.png` และเคอร์เซอร์ดาบ `assets/sword-cursor.svg`
- หากต้องการเปลี่ยนข้อมูลมหาวิทยาลัย ให้แก้ `profile.university` ใน `data.js`
