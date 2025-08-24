import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsOptional,
  IsDateString,
  IsNumber,
  Min,
  Max,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { LessonType } from "../entities/booking.entity";

export class CreateBookingDto {
  @ApiProperty({
    description: "Teacher ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsString()
  @IsNotEmpty()
  teacherId: string;

  @ApiProperty({
    description: "Scheduled lesson date and time",
    example: "2024-01-15T14:00:00.000Z",
  })
  @IsDateString()
  @IsNotEmpty()
  scheduledAt: string;

  @ApiProperty({
    description: "Lesson duration in minutes",
    example: 60,
  })
  @IsNumber()
  @Min(30)
  @Max(180)
  duration: number;

  @ApiProperty({
    description: "Type of lesson",
    enum: LessonType,
    example: LessonType.TRIAL,
  })
  @IsEnum(LessonType)
  lessonType: LessonType;

  @ApiProperty({
    description: "Student notes or special requests",
    example: "I would like to focus on pronunciation",
    required: false,
  })
  @IsOptional()
  @IsString()
  studentNotes?: string;

  @ApiProperty({
    description: "Preferred lesson topic",
    example: "Business English - Job Interview Preparation",
    required: false,
  })
  @IsOptional()
  @IsString()
  lessonTopic?: string;

  @ApiProperty({
    description: "Student learning goals",
    example: "Improve speaking confidence for IELTS exam",
    required: false,
  })
  @IsOptional()
  @IsString()
  studentGoals?: string;
}
