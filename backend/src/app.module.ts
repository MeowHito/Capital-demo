import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { EventsModule } from './events/events.module';
import { AuthModule } from './auth/auth.module';
import { ScholarshipsModule } from './scholarships/scholarships.module';
import { CoursesModule } from './courses/courses.module';
import { WelfareModule } from './welfare/welfare.module';
@Module({imports:[ConfigModule.forRoot({isGlobal:true}),PrismaModule,EventsModule,AuthModule,ScholarshipsModule,CoursesModule,WelfareModule]}) export class AppModule{}
