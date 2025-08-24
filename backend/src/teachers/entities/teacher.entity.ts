import {
  Entity,
  ObjectIdColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { ObjectId } from "mongodb";
import { Booking } from "../../bookings/entities/booking.entity";

export enum TeacherSpecialty {
  IELTS = "ielts",
  TOEIC = "toeic",
  BUSINESS = "business",
  CONVERSATION = "conversation",
  GRAMMAR = "grammar",
  PRONUNCIATION = "pronunciation",
  GENERAL = "general",
}

export enum TeacherLevel {
  BEGINNER = "beginner",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced",
  ALL_LEVELS = "all_levels",
}

@Entity("teachers")
export class Teacher {
  @ObjectIdColumn()
  _id: ObjectId;

  id: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  nationality: string;

  @Column()
  languages: string[];

  @Column()
  specialties: TeacherSpecialty[];

  @Column()
  teachingLevels: TeacherLevel[];

  @Column()
  bio: string;

  @Column()
  experience: string;

  @Column()
  profileImage: string;

  @Column({ nullable: true })
  videoIntroduction: string;

  @Column()
  hourlyRate: number;

  @Column({ default: 0 })
  rating: number;

  @Column({ default: 0 })
  totalReviews: number;

  @Column({ nullable: true })
  availability: {
    [day: string]: string[]; // e.g., { "monday": ["09:00", "10:00", "14:00"] }
  };

  @Column({ nullable: true })
  certifications: string[];

  @Column({ default: 0 })
  yearsOfExperience: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isVerified: boolean;

  @OneToMany(() => Booking, (booking) => booking.teacher)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
