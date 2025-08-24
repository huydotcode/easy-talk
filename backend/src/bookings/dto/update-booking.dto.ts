import { PartialType } from "@nestjs/swagger";
import {
  IsOptional,
  IsEnum,
  IsString,
  IsNumber,
  Min,
  Max,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { CreateBookingDto } from "./create-booking.dto";
import { BookingStatus } from "../entities/booking.entity";

export class UpdateBookingDto extends PartialType(CreateBookingDto) {
  @ApiPropertyOptional({
    description: "Booking status",
    enum: BookingStatus,
  })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiPropertyOptional({
    description: "Teacher notes about the lesson",
    example: "Student showed good progress in pronunciation",
  })
  @IsOptional()
  @IsString()
  teacherNotes?: string;

  @ApiPropertyOptional({
    description: "Lesson feedback from teacher",
    example: "Great lesson! Student is ready for next level.",
  })
  @IsOptional()
  @IsString()
  feedback?: string;

  @ApiPropertyOptional({
    description: "Lesson rating (1-5)",
    example: 4.5,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({
    description: "Student review of the lesson",
    example: "Excellent teacher! Very helpful and patient.",
  })
  @IsOptional()
  @IsString()
  review?: string;
}
