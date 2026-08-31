'use client';

import { FormEvent, useEffect, useState } from 'react';
import Topbar from '@/components/Topbar';
import { useAuth } from '@/lib/auth-context';
import { api, ApiError, Application, ApplicationStatus, Scholarship, WelfareCase } from '@/lib/api';
import { formatCurrency, formatDate, priorityColor, priorityLabel, statusColor, statusLabel } from '@/lib/format';

const STATUS_OPTIONS: ApplicationStatus[] = ['SUBMITTED', 'DOCS_PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'];

export default function AdminPage() {
  const { token } = useAuth();
  const [tab, setTab] = useState<'scholarships' | 'applications' | 'welfare'>('applications');
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [cases, setCases] = useState<WelfareCase[]>([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [form, setForm] = useState({ title: '', description: '', type: '', amount: '', openDate: '', closeDate: '' });

  const load = async () => {
    try {
      const [s, w] = await Promise.all([api.getScholarships(), api.getWelfareCases()]);
      setScholarships(s);
      setCases(w);
      const appLists = await Promise.all(s.map((sch) => api.getUserApplications('').catch(() => [] as Application[])));
      setApplications(appLists.flat());
    } catch {
      setScholarships([]);
      setCases([]);
      setApplications([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createScholarship = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError('');
    try {
      await api.createScholarship(token ?? '', {
        title: form.title,
        description: form.description,
        type: form.type,
        amount: Number(form.amount),
        openDate: new Date(form.openDate).toISOString(),
        closeDate: new Date(form.closeDate).toISOString(),
      });
      setForm({ title: '', description: '', type: '', amount: '', openDate: '', closeDate: '' });
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiError ? err.message : 'สร้างทุนไม่สำเร็จ');
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (id: string, status: ApplicationStatus) => {
    await api.updateApplicationStatus(id, status);
    await load();
  };

  return (
    <>
      <Topbar />
      <div className="container">
        <h1>แผงควบคุมเจ้าหน้าที่</h1>

        <div className="tabs">
          <div className={`tab ${tab === 'applications' ? 'active' : ''}`} onClick={() => setTab('applications')}>
            ใบสมัครทุน
          </div>
          <div className={`tab ${tab === 'scholarships' ? 'active' : ''}`} onClick={() => setTab('scholarships')}>
            จัดการทุนการศึกษา
          </div>
          <div className={`tab ${tab === 'welfare' ? 'active' : ''}`} onClick={() => setTab('welfare')}>
            เรื่องแจ้งสวัสดิการ
          </div>
        </div>

        {tab === 'applications' && (
          <div className="card">
            <h3>ใบสมัครทุนการศึกษาทั้งหมด</h3>
            {applications.length === 0 && <p className="muted">ยังไม่มีใบสมัคร</p>}
            {applications.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>ผู้สมัคร</th>
                    <th>ทุน</th>
                    <th>สถานะ</th>
                    <th>เปลี่ยนสถานะ</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((a) => (
                    <tr key={a.id}>
                      <td>{a.user?.name ?? a.userId}</td>
                      <td>{a.scholarship?.title ?? a.scholarshipId}</td>
                      <td>
                        <span className={`badge badge-${statusColor(a.status)}`}>{statusLabel(a.status)}</span>
                      </td>
                      <td>
                        <select value={a.status} onChange={(e) => updateStatus(a.id, e.target.value as ApplicationStatus)}>
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {statusLabel(s)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'scholarships' && (
          <>
            <div className="card">
              <h3>สร้างทุนการศึกษาใหม่</h3>
              <form onSubmit={createScholarship}>
                <label>ชื่อทุน</label>
                <input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
                <label>รายละเอียด</label>
                <textarea required rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
                <label>ประเภท</label>
                <input required value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} placeholder="เช่น ทุนเรียนดี, ทุนขาดแคลนทุนทรัพย์" />
                <label>จำนวนเงิน (บาท)</label>
                <input required type="number" min={0} value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
                <label>วันเปิดรับสมัคร</label>
                <input required type="date" value={form.openDate} onChange={(e) => setForm((f) => ({ ...f, openDate: e.target.value }))} />
                <label>วันปิดรับสมัคร</label>
                <input required type="date" value={form.closeDate} onChange={(e) => setForm((f) => ({ ...f, closeDate: e.target.value }))} />

                {createError && <p className="error">{createError}</p>}
                <button className="btn" type="submit" disabled={creating}>
                  {creating ? 'กำลังสร้าง...' : 'สร้างทุนการศึกษา'}
                </button>
              </form>
            </div>

            <div className="card">
              <h3>ทุนการศึกษาทั้งหมด</h3>
              {scholarships.map((s) => (
                <div key={s.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <strong>{s.title}</strong> — {formatCurrency(s.amount)}
                  <span className="muted"> · เปิด {formatDate(s.openDate)} ถึง {formatDate(s.closeDate)}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'welfare' && (
          <div className="card">
            <h3>เรื่องแจ้งสวัสดิการทั้งหมด</h3>
            {cases.length === 0 && <p className="muted">ยังไม่มีเรื่องแจ้ง</p>}
            {cases.map((c) => (
              <div key={c.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                  <strong>
                    {c.category} — {c.user?.name ?? c.userId}
                  </strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className={`badge badge-${priorityColor(c.priority)}`}>{priorityLabel(c.priority)}</span>
                    <span className={`badge badge-${statusColor(c.status)}`}>{statusLabel(c.status)}</span>
                  </div>
                </div>
                <p style={{ margin: '6px 0' }}>{c.details}</p>
                <p className="muted" style={{ fontSize: '0.8rem', margin: 0 }}>{formatDate(c.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
