import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
  const password = await bcrypt.hash('password123', 10);
  await prisma.user.upsert({ where:{email:'student@mju.ac.th'}, update:{}, create:{email:'student@mju.ac.th',password,name:'นักศึกษาแม่โจ้',studentId:'66000001',faculty:'วิทยาศาสตร์',role:Role.STUDENT} });
  await prisma.user.upsert({ where:{email:'admin@mju.ac.th'}, update:{}, create:{email:'admin@mju.ac.th',password,name:'เจ้าหน้าที่สวัสดิการ',role:Role.ADMIN} });
  const course = await prisma.course.upsert({ where:{id:'course-environment'}, update:{}, create:{id:'course-environment',title:'อบรมจิตอาสาพัฒนาสิ่งแวดล้อมแม่โจ้ (1 ชม.)',videoUrl:'https://www.youtube.com/embed/dQw4w9WgXcQ',earnedHours:1} });
  await prisma.quiz.deleteMany({where:{courseId:course.id}});
  await prisma.quiz.create({data:{courseId:course.id,question:'เป้าหมายหลักของการคัดแยกขยะคืออะไร?',options:['ลดพื้นที่ฝังกลบ','เพิ่มขยะเปียก','เพื่อความสวยงาม'],correctOption:0}});
}
main().finally(()=>prisma.$disconnect());
