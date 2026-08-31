'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Topbar from '@/components/Topbar';
import { useAuth } from '@/lib/auth-context';
import { api, Application, WelfareCase } from '@/lib/api';
import { statusColor, statusLabel } from '@/lib/format';

export default function Home() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [cases, setCases] = useState<WelfareCase[]>([]);

  useEffect(() => {
    api.getUserApplications(user.id).then(setApplications).catch(() => setApplications([]));
    api
      .getWelfareCases()
      .then((all) => setCases(all.filter((c) => c.userId === user.id)))
      .catch(() => setCases([]));
  }, [user]);

  return (
    <>
      <Topbar />
      <div className="container">
        <h1>สวัสดี, {user.name} 👋</h1>
        <p className="muted">ภาพรวมทุนการศึกษา ชั่วโมงจิตอาสา และเรื่องแจ้งสวัสดิการของคุณ</p>

        <div className="stat-row">
          <div className="stat">
            <div className="value">{user.volunteerHours}</div>
            <div className="label">ชั่วโมงจิตอาสาสะสม</div>
          </div>
          <div className="stat">
            <div className="value">{applications.length}</div>
            <div className="label">ทุนที่สมัคร</div>
          </div>
          <div className="stat">
            <div className="value">{cases.length}</div>
            <div className="label">เรื่องแจ้งสวัสดิการ</div>
          </div>
        </div>

        <div className="card">
          <h3>ทุนการศึกษาที่สมัครล่าสุด</h3>
          {applications.length === 0 && <p className="muted">ยังไม่มีการสมัครทุน — <Link href="/scholarships">ดูทุนที่เปิดรับ</Link></p>}
          {applications.slice(0, 5).map((a) => (
            <div key={a.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <strong>{a.scholarship?.title ?? a.scholarshipId}</strong>{' '}
              <span className={`badge badge-${statusColor(a.status)}`}>{statusLabel(a.status)}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3>เมนูลัด</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="btn" href="/scholarships">สมัครทุนการศึกษา</Link>
            <Link className="btn btn-secondary" href="/courses">อบรมเก็บชั่วโมงจิตอาสา</Link>
            <Link className="btn btn-secondary" href="/welfare">แจ้งปัญหาสวัสดิการ</Link>
          </div>
        </div>
      </div>
    </>
  );
}
