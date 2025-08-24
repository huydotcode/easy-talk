import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { TeachersModule } from "./teachers/teachers.module";
import { BookingsModule } from "./bookings/bookings.module";
import { User } from "./users/entities/user.entity";
import { Teacher } from "./teachers/entities/teacher.entity";
import { Booking } from "./bookings/entities/booking.entity";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: "mongodb",
      url: process.env.MONGODB_URI || "mongodb://localhost:27017/easy-talk",
      entities: [User, Teacher, Booking],
      synchronize: true, // Only for development
      logging: true,
    }),
    AuthModule,
    UsersModule,
    TeachersModule,
    BookingsModule,
  ],
})
export class AppModule {}
