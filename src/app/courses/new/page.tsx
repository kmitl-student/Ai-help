import { createCourse } from "@/app/actions";

export default function NewCoursePage() {
  return (
    <form action={createCourse} className="card mx-auto max-w-lg space-y-4">
      <h1 className="text-xl font-bold">สร้างวิชาใหม่</h1>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="label" htmlFor="code">รหัสวิชา</label>
          <input id="code" name="code" className="input" placeholder="01006xxx" />
        </div>
        <div className="col-span-2">
          <label className="label" htmlFor="name">ชื่อวิชา *</label>
          <input id="name" name="name" className="input" required />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="term">ภาคเรียน</label>
        <input id="term" name="term" className="input" placeholder="2/2569" />
      </div>
      <div>
        <label className="label" htmlFor="notebooklm_url">ลิงก์ NotebookLM ของวิชา (ถ้ามี)</label>
        <input id="notebooklm_url" name="notebooklm_url" type="url" className="input" />
      </div>
      <fieldset className="space-y-1 text-sm">
        <legend className="label">ใครเห็นวิชานี้ได้</legend>
        <label className="flex gap-2"><input type="radio" name="visibility" value="members" defaultChecked /> เฉพาะคนที่เข้าร่วมด้วยลิงก์เชิญ</label>
        <label className="flex gap-2"><input type="radio" name="visibility" value="public" /> ทุกคนที่มีลิงก์ (ดูได้อย่างเดียว)</label>
      </fieldset>
      <button className="btn w-full">สร้างวิชา</button>
    </form>
  );
}
