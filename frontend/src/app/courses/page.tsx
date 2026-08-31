'use client';

import { useEffect, useState } from 'react';
import Topbar from '@/components/Topbar';
import { useAuth } from '@/lib/auth-context';
import { api, ApiError, Course } from '@/lib/api';

export default function CoursesPage() {
  const { user, refreshUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);

  useEffect(() => {
    api.getCourses().then(setCourses).catch(() => setCourses([]));
  }, []);

  const submit = async (course: Course) => {
    const quizAnswers = course.quizzes
      .filter((q) => answers[q.id] !== undefined)
      .map((q) => ({ quizId: q.id, selectedOption: answers[q.id] }));
    if (quizAnswers.length < course.quizzes.length) {
      setResult((r) => ({ ...r, [course.id]: 'error:กรุณาตอบคำถามให้ครบทุกข้อ' }));
      return;
    }
    setSubmitting(course.id);
    try {
      const res = await api.submitQuiz(user.id, course.id, quizAnswers);
      if (res.correct) {
        setResult((r) => ({ ...r, [course.id]: `success:ถูกต้อง! ได้รับ ${course.earnedHours} ชั่วโมงจิตอาสา` }));
        refreshUser({ ...user, volunteerHours: res.volunteerHours });
      } else {
        setResult((r) => ({ ...r, [course.id]: 'error:คำตอบไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' }));
      }
    } catch (err) {
      setResult((r) => ({ ...r, [course.id]: `error:${err instanceof ApiError ? err.message : 'ส่งคำตอบไม่สำเร็จ'}` }));
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <>
      <Topbar />
      <div className="container">
        <h1>อบรมจิตอาสา</h1>
        <p className="muted">
          ดูวิดีโออบรมและทำแบบทดสอบเพื่อรับชั่วโมงจิตอาสา — ปัจจุบันคุณมี{' '}
          <strong>{user.volunteerHours}</strong> ชั่วโมง
        </p>

        {courses.length === 0 && <p className="muted">ยังไม่มีคอร์สอบรมในขณะนี้</p>}

        <div className="grid">
          {courses.map((course) => {
            const msg = result[course.id];
            return (
              <div className="card" key={course.id}>
                <h3>{course.title}</h3>
                <p className="muted">เมื่อผ่านแบบทดสอบจะได้รับ {course.earnedHours} ชั่วโมงจิตอาสา</p>
                <div style={{ position: 'relative', paddingTop: '56.25%', marginBottom: 16 }}>
                  <iframe
                    src={course.videoUrl}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, borderRadius: 8 }}
                    allowFullScreen
                    title={course.title}
                  />
                </div>

                {course.quizzes.map((q) => (
                  <div key={q.id} style={{ marginBottom: 14 }}>
                    <p style={{ fontWeight: 600, marginBottom: 6 }}>{q.question}</p>
                    {q.options.map((opt, idx) => (
                      <label key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.92rem', color: 'var(--text)', margin: '4px 0' }}>
                        <input
                          type="radio"
                          name={q.id}
                          style={{ width: 'auto' }}
                          checked={answers[q.id] === idx}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                ))}

                <button className="btn" disabled={submitting === course.id} onClick={() => submit(course)}>
                  {submitting === course.id ? 'กำลังส่ง...' : 'ส่งคำตอบ'}
                </button>

                {msg && <p className={msg.startsWith('error:') ? 'error' : 'success'}>{msg.split(':').slice(1).join(':')}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
