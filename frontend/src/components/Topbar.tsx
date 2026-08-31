'use client';

import Link from 'next/link';

export default function Topbar() {
  return (
    <div className="topbar">
      <Link href="/" className="topbar-brand">
        🌾 MJU สวัสดิการนักศึกษา
      </Link>
      <div className="topbar-nav">
        <Link href="/scholarships">ทุนการศึกษา</Link>
        <Link href="/courses">อบรมจิตอาสา</Link>
        <Link href="/welfare">แจ้งปัญหาสวัสดิการ</Link>
        <Link href="/admin">แผงควบคุมเจ้าหน้าที่</Link>
      </div>
    </div>
  );
}
