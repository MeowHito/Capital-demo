import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  getCourses() {
    return this.prisma.course.findMany({ include: { quizzes: { select: { id: true, question: true, options: true } } } });
  }

  async submitQuiz(userId: string, courseId: string, answers: { quizId: string; selectedOption: number }[]) {
    const quizzes = await this.prisma.quiz.findMany({ where: { courseId } });
    if (!quizzes.length) throw new BadRequestException('Course has no quiz');
    let correct = 0;
    for (const answer of answers) {
      const quiz = quizzes.find((item) => item.id === answer.quizId);
      const isCorrect = Boolean(quiz && quiz.correctOption === answer.selectedOption);
      if (isCorrect) correct++;
      if (quiz) await this.prisma.quizSubmission.create({ data: { userId, quizId: quiz.id, isCorrect } });
    }
    if (correct === quizzes.length && answers.length === quizzes.length) {
      const course = await this.prisma.course.findUnique({ where: { id: courseId } });
      const hours = course?.earnedHours || 1;
      await this.prisma.user.update({ where: { id: userId }, data: { volunteerHours: { increment: hours } } });
      return { success: true, message: `ผ่านการทดสอบ! เพิ่มชั่วโมงจิตอาสา ${hours} ชั่วโมง` };
    }
    return { success: false, message: 'ไม่ผ่านการทดสอบ กรุณาทบทวนบทเรียนแล้วลองใหม่' };
  }
}
