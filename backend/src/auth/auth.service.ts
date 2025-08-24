import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "../users/users.service";
import { TeachersService } from "../teachers/teachers.service";
import * as bcrypt from "bcryptjs";
import { CreateUserDto } from "../users/dto/create-user.dto";
import { User, UserRole } from "../users/entities/user.entity";
import {
  TeacherSpecialty,
  TeacherLevel,
} from "../teachers/entities/teacher.entity";

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private teachersService: TeachersService,
    private jwtService: JwtService
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async register(createUserDto: CreateUserDto) {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(
      createUserDto.email
    );
    if (existingUser) {
      throw new UnauthorizedException("Email already exists");
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(
      createUserDto.password,
      saltRounds
    );

    // Create user
    const newUser = await this.usersService.create({
      ...createUserDto,
      password: hashedPassword,
    });

    // If user is a teacher, create corresponding teacher record
    if (createUserDto.role === UserRole.TEACHER) {
      await this.teachersService.create({
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        nationality: "Vietnam", // Default nationality
        languages: ["Vietnamese", "English"], // Default languages
        specialties: [TeacherSpecialty.CONVERSATION], // Default specialty
        teachingLevels: [TeacherLevel.BEGINNER, TeacherLevel.INTERMEDIATE], // Default levels
        bio:
          newUser.bio ||
          "Experienced English teacher ready to help you improve your skills.",
        experience: "New teacher with passion for English education.",
        profileImage:
          newUser.profileImage ||
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
        hourlyRate: 15, // Default rate
        yearsOfExperience: 1, // Default experience
        availability: {
          monday: ["09:00", "10:00", "14:00", "15:00"],
          tuesday: ["09:00", "10:00", "14:00", "15:00"],
          wednesday: ["09:00", "10:00", "14:00", "15:00"],
          thursday: ["09:00", "10:00", "14:00", "15:00"],
          friday: ["09:00", "10:00", "14:00", "15:00"],
        },
        certifications: [],
      });
    }

    // Return tokens
    return this.login(newUser);
  }
}
