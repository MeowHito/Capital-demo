export function statusLabel(status: string) {
  const map: Record<string, string> = {
    SUBMITTED: 'ส่งใบสมัครแล้ว',
    DOCS_PENDING: 'รอเอกสารเพิ่มเติม',
    UNDER_REVIEW: 'กำลังพิจารณา',
    APPROVED: 'อนุมัติ',
    REJECTED: 'ไม่อนุมัติ',
    OPEN: 'เปิดเรื่อง',
    IN_PROGRESS: 'กำลังดำเนินการ',
    RESOLVED: 'ดำเนินการเสร็จสิ้น',
  };
  return map[status] ?? status;
}

export function statusColor(status: string) {
  const map: Record<string, string> = {
    SUBMITTED: 'blue',
    DOCS_PENDING: 'yellow',
    UNDER_REVIEW: 'yellow',
    APPROVED: 'green',
    REJECTED: 'red',
    OPEN: 'blue',
    IN_PROGRESS: 'yellow',
    RESOLVED: 'green',
  };
  return map[status] ?? 'gray';
}

export function priorityLabel(priority: string) {
  const map: Record<string, string> = {
    LOW: 'ต่ำ',
    MEDIUM: 'ปานกลาง',
    HIGH: 'สูง',
    URGENT: 'เร่งด่วน',
  };
  return map[priority] ?? priority;
}

export function priorityColor(priority: string) {
  const map: Record<string, string> = {
    LOW: 'gray',
    MEDIUM: 'blue',
    HIGH: 'yellow',
    URGENT: 'red',
  };
  return map[priority] ?? 'gray';
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatCurrency(amount: number) {
  return amount.toLocaleString('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 });
}
