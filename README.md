# StudyHub

เว็บแอปติดตามการบ้าน เดดไลน์ ตารางเรียน และสรุปบทเรียน สำหรับนักศึกษามหาวิทยาลัย แชร์วิชาให้เพื่อนเห็นการบ้านชุดเดียวกันได้ ส่วนสถานะงานและเกรดเห็นได้เฉพาะเจ้าของ

Next.js (App Router) + TypeScript + Tailwind, Supabase (Postgres, Auth, Row Level Security)

## สิ่งที่ทำได้ตอนนี้
- ล็อกอินด้วย Google
- สร้างวิชา ตั้งเป็น "เฉพาะสมาชิก" หรือ "สาธารณะ" (ดูได้อย่างเดียว) และเชิญเพื่อนด้วยลิงก์
- เพิ่มการบ้าน กำหนดส่ง ช่องทางส่ง (Teams / Gmail / เว็บ / Classroom ...) และลิงก์หน้าส่งงาน
- แดชบอร์ดเรียงงานตามเดดไลน์ มีสีบอกความเร่งด่วนและนับถอยหลัง
- ตั้งสถานะส่วนตัว: ยังไม่ทำ / กำลังทำ / ส่งแล้ว

## ตั้งค่า
1. สร้างโปรเจคที่ [supabase.com](https://supabase.com)
2. เปิด SQL Editor แล้วรันไฟล์ `supabase/migrations/0001_core.sql`
3. Authentication → Providers → เปิด **Google** (ใส่ Client ID / Secret จาก Google Cloud Console)
4. Authentication → URL Configuration → เพิ่ม `http://localhost:3000/auth/callback` (และ URL จริงตอน deploy) ใน Redirect URLs
5. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ค่าจาก Project Settings → API
6. รัน
   ```bash
   npm install
   npm run dev
   ```

## คำสั่ง
| คำสั่ง | ทำอะไร |
|---|---|
| `npm run dev` | เปิดเว็บที่ http://localhost:3000 |
| `npm test` | เทสต์ (รวมทดสอบสิทธิ์ RLS บน Postgres จำลองในหน่วยความจำ) |
| `npm run lint` | ตรวจโค้ด |
| `npm run build` | build สำหรับ production |

## ขั้นต่อไป
ตารางเรียนและปฏิทิน → เช็กชื่อ → ตารางสอบ → คลังไฟล์ คลิป และสรุป AI (Gemini) → งานกลุ่ม → เกรด/GPA → แจ้งเตือน + PWA → รวมงานจาก Teams / Gmail / เว็บอาจารย์ / Google Classroom
