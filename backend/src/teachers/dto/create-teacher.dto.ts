import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsEnum,
  IsArray,
  IsNumber,
  IsOptional,
  Min,
  Max,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { TeacherSpecialty, TeacherLevel } from "../entities/teacher.entity";

export class CreateTeacherDto {
  @ApiProperty({
    description: "Teacher first name",
    example: "John",
  })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({
    description: "Teacher last name",
    example: "Smith",
  })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({
    description: "Teacher email address",
    example: "john.smith@example.com",
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: "Teacher nationality",
    example: "American",
  })
  @IsString()
  @IsNotEmpty()
  nationality: string;

  @ApiProperty({
    description: "Languages spoken by teacher",
    example: ["English", "Spanish"],
  })
  @IsArray()
  @IsString({ each: true })
  languages: string[];

  @ApiProperty({
    description: "Teaching specialties",
    enum: TeacherSpecialty,
    isArray: true,
    example: [TeacherSpecialty.IELTS, TeacherSpecialty.BUSINESS],
  })
  @IsArray()
  @IsEnum(TeacherSpecialty, { each: true })
  specialties: TeacherSpecialty[];

  @ApiProperty({
    description: "Teaching levels",
    enum: TeacherLevel,
    isArray: true,
    example: [TeacherLevel.INTERMEDIATE, TeacherLevel.ADVANCED],
  })
  @IsArray()
  @IsEnum(TeacherLevel, { each: true })
  teachingLevels: TeacherLevel[];

  @ApiProperty({
    description: "Teacher bio/description",
    example: "Experienced English teacher with 5+ years of teaching IELTS...",
  })
  @IsString()
  @IsNotEmpty()
  bio: string;

  @ApiProperty({
    description: "Teaching experience description",
    example: "I have been teaching English for over 5 years...",
  })
  @IsString()
  @IsNotEmpty()
  experience: string;

  @ApiProperty({
    description: "Profile image URL",
    example: "https://example.com/profile.jpg",
  })
  @IsString()
  @IsNotEmpty()
  profileImage: string;

  @ApiProperty({
    description: "Video introduction URL",
    example: "https://example.com/intro-video.mp4",
    required: false,
  })
  @IsOptional()
  @IsString()
  videoIntroduction?: string;

  @ApiProperty({
    description: "Hourly rate in USD",
    example: 25.0,
  })
  @IsNumber()
  @Min(1)
  @Max(1000)
  hourlyRate: number;

  @ApiProperty({
    description: "Teacher availability schedule",
    example: {
      monday: ["09:00", "10:00", "14:00"],
      tuesday: ["10:00", "11:00", "15:00"],
    },
    required: false,
  })
  @IsOptional()
  availability?: {
    [day: string]: string[];
  };

  @ApiProperty({
    description: "Teaching certifications",
    example: ["TEFL", "TESOL", "CELTA"],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  certifications?: string[];

  @ApiProperty({
    description: "Years of teaching experience",
    example: 5,
  })
  @IsNumber()
  @Min(0)
  @Max(50)
  yearsOfExperience: number;
}
