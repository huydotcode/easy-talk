import {
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
  Max,
  IsArray,
  IsString,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { TeacherSpecialty, TeacherLevel } from "../entities/teacher.entity";

export class FilterTeacherDto {
  @ApiPropertyOptional({
    description: "Search by teacher name",
    example: "John Smith",
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: "Filter by specialty",
    enum: TeacherSpecialty,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(TeacherSpecialty, { each: true })
  specialties?: TeacherSpecialty[];

  @ApiPropertyOptional({
    description: "Filter by teaching level",
    enum: TeacherLevel,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(TeacherLevel, { each: true })
  teachingLevels?: TeacherLevel[];

  @ApiPropertyOptional({
    description: "Minimum hourly rate",
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({
    description: "Maximum hourly rate",
    example: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Max(1000)
  maxPrice?: number;

  @ApiPropertyOptional({
    description: "Minimum rating",
    example: 4.0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  minRating?: number;

  @ApiPropertyOptional({
    description: "Filter by nationality",
    example: "American",
  })
  @IsOptional()
  nationality?: string;

  @ApiPropertyOptional({
    description: 'Available time slots (e.g., "monday", "09:00")',
    example: ["monday", "tuesday"],
  })
  @IsOptional()
  @IsArray()
  availableDays?: string[];

  @ApiPropertyOptional({
    description: "Page number for pagination",
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: "Number of items per page",
    example: 12,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}
