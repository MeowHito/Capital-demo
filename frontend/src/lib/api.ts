const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export type Role = 'STUDENT' | 'ADMIN' | 'OFFICER';

export interface User {
  id: string;
  email: string;
  name: string;
  studentId: string | null;
  faculty: string | null;
  role: Role;
  volunteerHours: number;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Scholarship {
  id: string;
  title: string;
  description: string;
  type: string;
  amount: number;
  openDate: string;
  closeDate: string;
  isActive: boolean;
}

export type ApplicationStatus = 'SUBMITTED' | 'DOCS_PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';

export interface Application {
  id: string;
  scholarshipId: string;
  userId: string;
  status: ApplicationStatus;
  documents: string[];
  feedback: string | null;
  scholarship?: Scholarship;
  user?: User;
  createdAt: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  question: string;
  options: string[];
}

export interface Course {
  id: string;
  title: string;
  videoUrl: string;
  earnedHours: number;
  quizzes: Quiz[];
}

export type CasePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type CaseStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface WelfareCase {
  id: string;
  userId: string;
  category: string;
  details: string;
  priority: CasePriority;
  status: CaseStatus;
  user?: User;
  createdAt: string;
}

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      message = body.message || message;
    } catch {
      // ignore
    }
    throw new ApiError(Array.isArray(message) ? message.join(', ') : message, res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (data: { email: string; password: string; name: string; studentId?: string; faculty?: string }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  getScholarships: () => request<Scholarship[]>('/scholarships'),
  createScholarship: (
    token: string,
    data: { title: string; description: string; type: string; amount: number; openDate: string; closeDate: string },
  ) => request<Scholarship>('/scholarships', { method: 'POST', body: JSON.stringify(data) }, token),
  getUserApplications: (userId: string) => request<Application[]>(`/scholarships/applications/${userId}`),
  applyScholarship: (scholarshipId: string, userId: string, documents: string[]) =>
    request<Application>(`/scholarships/${scholarshipId}/apply`, {
      method: 'POST',
      body: JSON.stringify({ userId, documents }),
    }),
  updateApplicationStatus: (id: string, status: ApplicationStatus, feedback?: string) =>
    request<Application>(`/scholarships/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, feedback }),
    }),

  getCourses: () => request<Course[]>('/courses'),
  submitQuiz: (userId: string, courseId: string, answers: { quizId: string; selectedOption: number }[]) =>
    request<{ correct: boolean; volunteerHours: number }>('/courses/quiz/submit', {
      method: 'POST',
      body: JSON.stringify({ userId, courseId, answers }),
    }),

  getWelfareCases: () => request<WelfareCase[]>('/welfare'),
  createWelfareCase: (userId: string, category: string, details: string, priority: CasePriority) =>
    request<WelfareCase>('/welfare', { method: 'POST', body: JSON.stringify({ userId, category, details, priority }) }),
};

export { ApiError, API_URL };
