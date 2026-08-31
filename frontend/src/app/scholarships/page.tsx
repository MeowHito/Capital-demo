'use client';

import { useEffect, useState } from 'react';
import Topbar from '@/components/Topbar';
import { useAuth } from '@/lib/auth-context';
import { api, Application, ApiError, Scholarship } from '@/lib/api';
import { formatCurrency, formatDate, statusColor, statusLabel } from '@/lib/format';

export default function ScholarshipsPage() {
  const { user } = useAuth();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<Record<string, string>>({});
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [scholarshipList, apps] = await Promise.all([api.getScholarships(), api.getUserApplications(user.id)]);
      setScholarships(scholarshipList);
      setApplications(apps);
    } catch {
      setScholarships([]);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const applicationFor = (scholarshipId: string) => applications.find((a) => a.scholarshipId === scholarshipId);

  const apply = async (scholarshipId: string) => {
    setApplyingId(scholarshipId);
    setMessage((m) => ({ ...m, [scholarshipId]: '' }));
    try {
      await api.applyScholarship(scholarshipId, user.id, []);
      setMessage((m) => ({ ...m, [scholarshipId]: 'success:สมัครสำเร็จแล้ว รอการพิจารณา' }));
      await load();
    } catch (err) {
      const text = err instanceof ApiError ? err.message : 'สมัครไม่สำเร็จ';
      setMessage((m) => ({ ...m, [scholarshipId]: `error:${text}` }));
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <>
      <Topbar />
      <div className="container">
        <h1>ทุนการศึกษา</h1>
        <p className="muted">รายการทุนการศึกษาที่เปิดรับสมัคร</p>

        {loading && <p className="muted">กำลังโหลด...</p>}
        {!loading && scholarships.length === 0 && <p className="muted">ยังไม่มีทุนการศึกษาเปิดรับในขณะนี้</p>}

        <div className="grid">
          {scholarships.map((s) => {
            const existing = applicationFor(s.id);
            const msg = message[s.id];
            return (
              <div className="card" key={s.id}>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <p className="muted" style={{ margin: '4px 0' }}>
                  ประเภท: {s.type} · จำนวนเงิน: {formatCurrency(s.amount)}
                </p>
                <p className="muted" style={{ margin: '4px 0 12px' }}>
                  เปิดรับ {formatDate(s.openDate)} — ปิดรับ {formatDate(s.closeDate)}
                </p>

                {existing ? (
                  <span className={`badge badge-${statusColor(existing.status)}`}>
                    สถานะของคุณ: {statusLabel(existing.status)}
                  </span>
                ) : (
                  <button className="btn" disabled={!s.isActive || applyingId === s.id} onClick={() => apply(s.id)}>
                    {applyingId === s.id ? 'กำลังสมัคร...' : s.isActive ? 'สมัครทุนนี้' : 'ปิดรับสมัครแล้ว'}
                  </button>
                )}

                {msg && (
                  <p className={msg.startsWith('error:') ? 'error' : 'success'}>{msg.split(':').slice(1).join(':')}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
