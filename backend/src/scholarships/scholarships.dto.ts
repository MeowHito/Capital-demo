import { IsArray, IsDateString, IsNumber, IsOptional, IsString, IsEnum } from 'class-validator'; import { ApplicationStatus } from '@prisma/client';
export class CreateScholarshipDto { @IsString() title!:string; @IsString() description!:string; @IsString() type!:string; @IsNumber() amount!:number; @IsDateString() openDate!:string; @IsDateString() closeDate!:string; }
export class ApplyDto { @IsString() userId!:string; @IsArray() @IsString({each:true}) documents!:string[]; }
export class UpdateStatusDto { @IsEnum(ApplicationStatus) status!:ApplicationStatus; @IsOptional() @IsString() feedback?:string; }
