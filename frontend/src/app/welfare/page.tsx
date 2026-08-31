'use client';

import { FormEvent, useEffect, useState } from 'react';
import Topbar from '@/components/Topbar';
import { useAuth } from '@/lib/auth-context';
import { api, ApiError, CasePriority, WelfareCase } from '@/lib/api';
import { formatDate, priorityColor, priorityLabel, statusColor, statusLabel } from '@/lib/format';

const CATEGORIES = ['ที่พักอาศัย', 'การเงิน', 'สุขภาพจิต', 'สุขภาพกาย', 'การเดินทาง', 'อื่น ๆ'];

export default function WelfarePage() {
  const { user } = useAuth();
  const [cases, setCases] = useState<WelfareCase[]>([]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [details, setDetails] = useState('');
  const [priority, setPriority] = useState<CasePriority>('MEDIUM');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      const all = await api.getWelfareCases();
      setCases(all.filter((c) => c.userId === user.id));
    } catch {
      setCases([]);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      await api.createWelfareCase(user.id, category, details, priority);
      setDetails('');
      setMessage('success:แจ้งเรื่องเรียบร้อยแล้ว เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด');
      await load();
    } catch (err) {
      setMessage(`error:${err instanceof ApiError ? err.message : 'ส่งเรื่องไม่สำเร็จ'}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Topbar />
      <div className="container">
        <h1>แจ้งปัญหาสวัสดิการ</h1>
        <p className="muted">แจ้งปัญหาด้านที่พัก การเงิน สุขภาพ หรือเรื่องอื่น ๆ เพื่อให้เจ้าหน้าที่ช่วยเหลือ</p>

        <div className="card">
          <h3>แจ้งเรื่องใหม่</h3>
          <form onSubmit={submit}>
            <label>หมวดหมู่</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <label>ระดับความเร่งด่วน</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as CasePriority)}>
              <option value="LOW">ต่ำ</option>
              <option value="MEDIUM">ปานกลาง</option>
              <option value="HIGH">สูง</option>
              <option value="URGENT">เร่งด่วน</option>
            </select>

            <label>รายละเอียด</label>
            <textarea required rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="อธิบายปัญหาของคุณ..." />

            {message && <p className={message.startsWith('error:') ? 'error' : 'success'}>{message.split(':').slice(1).join(':')}</p>}

            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? 'กำลังส่ง...' : 'ส่งเรื่อง'}
            </button>
          </form>
        </div>

        <div className="card">
          <h3>ประวัติเรื่องแจ้งของคุณ</h3>
          {cases.length === 0 && <p className="muted">ยังไม่มีเรื่องที่แจ้งไว้</p>}
          {cases.map((c) => (
            <div key={c.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                <strong>{c.category}</strong>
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
      </div>
    </>
  );
}
