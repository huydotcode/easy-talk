import {
  Entity,
  ObjectIdColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { ObjectId } from "mongodb";
import { User } from "../../users/entities/user.entity";
import { Teacher } from "../../teachers/entities/teacher.entity";

export enum BookingStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  NO_SHOW = "no_show",
}

export enum LessonType {
  TRIAL = "trial",
  REGULAR = "regular",
  PACKAGE = "package",
}

@Entity("bookings")
export class Booking {
  @ObjectIdColumn()
  _id: ObjectId;

  id: string;

  @ManyToOne(() => User, (user) => user.bookings, { eager: true })
  @JoinColumn({ name: "studentId" })
  student: User;

  @Column()
  studentId: string;

  @ManyToOne(() => Teacher, (teacher) => teacher.bookings, { eager: true })
  @JoinColumn({ name: "teacherId" })
  teacher: Teacher;

  @Column()
  teacherId: string;

  @Column()
  scheduledAt: Date;

  @Column({ default: 60 })
  duration: number; // in minutes

  @Column({ enum: BookingStatus, default: BookingStatus.PENDING })
  status: BookingStatus;

  @Column({ enum: LessonType, default: LessonType.TRIAL })
  lessonType: LessonType;

  @Column()
  totalPrice: number;

  @Column({ nullable: true })
  studentNotes: string;

  @Column({ nullable: true })
  teacherNotes: string;

  @Column({ nullable: true })
  lessonTopic: string;

  @Column({ nullable: true })
  studentGoals: string;

  @Column({ nullable: true })
  feedback: string;

  @Column({ nullable: true })
  rating: number;

  @Column({ nullable: true })
  review: string;

  @Column({ nullable: true })
  meetingInfo: {
    meetingId: string;
    joinUrl: string;
    password?: string;
  };

  @Column({ default: false })
  isPaid: boolean;

  @Column({ nullable: true })
  completedAt: Date;

  @Column({ nullable: true })
  cancelledAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
