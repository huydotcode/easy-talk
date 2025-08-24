import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MongoRepository } from "typeorm";
import { ObjectId } from "mongodb";
import { CreateTeacherDto } from "./dto/create-teacher.dto";
import { UpdateTeacherDto } from "./dto/update-teacher.dto";
import { FilterTeacherDto } from "./dto/filter-teacher.dto";
import { Teacher } from "./entities/teacher.entity";

@Injectable()
export class TeachersService {
  constructor(
    @InjectRepository(Teacher)
    private teachersRepository: MongoRepository<Teacher>
  ) {}

  async create(createTeacherDto: CreateTeacherDto): Promise<Teacher> {
    const teacher = this.teachersRepository.create(createTeacherDto);
    const savedTeacher = await this.teachersRepository.save(teacher);
    savedTeacher.id = savedTeacher._id.toString();
    return savedTeacher;
  }

  async findAll(filterDto?: FilterTeacherDto): Promise<{
    teachers: Teacher[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = filterDto?.page || 1;
    const limit = filterDto?.limit || 12;
    const skip = (page - 1) * limit;

    // Build MongoDB filter
    const filter: any = { isActive: true };

    // Apply search filter
    if (filterDto?.search) {
      filter.$or = [
        { firstName: { $regex: filterDto.search, $options: "i" } },
        { lastName: { $regex: filterDto.search, $options: "i" } },
        {
          $expr: {
            $regexMatch: {
              input: { $concat: ["$firstName", " ", "$lastName"] },
              regex: filterDto.search,
              options: "i",
            },
          },
        },
      ];
    }

    // Apply filters
    if (filterDto?.specialties && filterDto.specialties.length > 0) {
      filter.specialties = { $in: filterDto.specialties };
    }

    if (filterDto?.teachingLevels && filterDto.teachingLevels.length > 0) {
      filter.teachingLevels = { $in: filterDto.teachingLevels };
    }

    if (filterDto?.minPrice !== undefined) {
      filter.hourlyRate = { ...filter.hourlyRate, $gte: filterDto.minPrice };
    }

    if (filterDto?.maxPrice !== undefined) {
      filter.hourlyRate = { ...filter.hourlyRate, $lte: filterDto.maxPrice };
    }

    if (filterDto?.minRating !== undefined) {
      filter.rating = { $gte: filterDto.minRating };
    }

    if (filterDto?.nationality) {
      filter.nationality = { $regex: filterDto.nationality, $options: "i" };
    }

    // Get total count
    const total = await this.teachersRepository.count(filter);

    // Get teachers with sorting
    const teachers = await this.teachersRepository.find({
      where: filter,
      order: { rating: "DESC", totalReviews: "DESC" },
      skip,
      take: limit,
    });

    // Convert _id to id for API compatibility
    const teachersWithId = teachers.map((teacher) => {
      teacher.id = teacher._id.toString();
      return teacher;
    });

    return {
      teachers: teachersWithId,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Teacher> {
    const teacher = await this.teachersRepository.findOne({
      where: { _id: new ObjectId(id), isActive: true } as any,
    });

    if (!teacher) {
      throw new NotFoundException(`Teacher with ID ${id} not found`);
    }

    teacher.id = teacher._id.toString();
    return teacher;
  }

  async findByEmail(email: string): Promise<Teacher> {
    const teacher = await this.teachersRepository.findOne({
      where: { email, isActive: true },
    });

    if (!teacher) {
      throw new NotFoundException(`Teacher with email ${email} not found`);
    }

    teacher.id = teacher._id.toString();
    return teacher;
  }

  async update(
    id: string,
    updateTeacherDto: UpdateTeacherDto
  ): Promise<Teacher> {
    const result = await this.teachersRepository.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateTeacherDto },
      { returnDocument: "after" }
    );

    if (!result.value) {
      throw new NotFoundException(`Teacher with ID ${id} not found`);
    }

    const teacher = result.value;
    teacher.id = teacher._id.toString();
    return teacher;
  }

  async remove(id: string): Promise<void> {
    const result = await this.teachersRepository.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { isActive: false } },
      { returnDocument: "after" }
    );

    if (!result.value) {
      throw new NotFoundException(`Teacher with ID ${id} not found`);
    }
  }

  async seed(): Promise<void> {
    const count = await this.teachersRepository.count();
    if (count > 0) {
      return; // Already seeded
    }

    const mockTeachers = this.generateMockTeachers();
    await this.teachersRepository.save(mockTeachers);
  }

  private generateMockTeachers(): Partial<Teacher>[] {
    const firstNames = [
      "John",
      "Sarah",
      "Michael",
      "Emma",
      "David",
      "Lisa",
      "Robert",
      "Jennifer",
      "William",
      "Ashley",
      "James",
      "Jessica",
      "Christopher",
      "Amanda",
      "Daniel",
      "Stephanie",
      "Matthew",
      "Nicole",
      "Anthony",
      "Elizabeth",
    ];
    const lastNames = [
      "Smith",
      "Johnson",
      "Williams",
      "Brown",
      "Jones",
      "Garcia",
      "Miller",
      "Davis",
      "Rodriguez",
      "Martinez",
      "Hernandez",
      "Lopez",
      "Gonzalez",
      "Wilson",
      "Anderson",
      "Thomas",
      "Taylor",
      "Moore",
      "Jackson",
      "Martin",
    ];
    const nationalities = [
      "American",
      "British",
      "Canadian",
      "Australian",
      "Irish",
      "New Zealand",
      "South African",
    ];
    const specialties = Object.values(
      require("./entities/teacher.entity").TeacherSpecialty
    );
    const levels = Object.values(
      require("./entities/teacher.entity").TeacherLevel
    );

    const teachers = [];

    for (let i = 0; i < 100; i++) {
      const firstName =
        firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const nationality =
        nationalities[Math.floor(Math.random() * nationalities.length)];
      const yearsExp = Math.floor(Math.random() * 15) + 1;
      const rating = Math.random() * 2 + 3; // 3.0 to 5.0
      const totalReviews = Math.floor(Math.random() * 200) + 10;

      teachers.push({
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
        nationality,
        languages: ["English", ...(Math.random() > 0.7 ? ["Spanish"] : [])],
        specialties: this.getRandomSubset(
          specialties,
          Math.floor(Math.random() * 3) + 1
        ),
        teachingLevels: this.getRandomSubset(
          levels,
          Math.floor(Math.random() * 2) + 1
        ),
        bio: `Experienced English teacher passionate about helping students achieve their language learning goals. Specializing in ${this.getRandomSubset(
          specialties,
          2
        ).join(" and ")}.`,
        experience: `I have been teaching English for ${yearsExp} years, working with students from various backgrounds and proficiency levels.`,
        profileImage: `https://randomuser.me/api/portraits/${
          Math.random() > 0.5 ? "men" : "women"
        }/${Math.floor(Math.random() * 99)}.jpg`,
        videoIntroduction:
          Math.random() > 0.5
            ? `https://example.com/videos/intro-${i}.mp4`
            : null,
        hourlyRate: Math.floor(Math.random() * 50) + 15, // $15-65
        rating: Math.round(rating * 10) / 10,
        totalReviews,
        availability: this.generateRandomAvailability(),
        certifications: this.getRandomCertifications(),
        yearsOfExperience: yearsExp,
        isActive: true,
        isVerified: Math.random() > 0.2, // 80% verified
      });
    }

    return teachers;
  }

  private getRandomSubset<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  private generateRandomAvailability() {
    const days = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];
    const times = [
      "09:00",
      "10:00",
      "11:00",
      "14:00",
      "15:00",
      "16:00",
      "17:00",
      "18:00",
      "19:00",
    ];
    const availability = {};

    days.forEach((day) => {
      if (Math.random() > 0.3) {
        // 70% chance teacher is available on this day
        availability[day] = this.getRandomSubset(
          times,
          Math.floor(Math.random() * 4) + 2
        );
      }
    });

    return availability;
  }

  private getRandomCertifications(): string[] {
    const allCerts = [
      "TEFL",
      "TESOL",
      "CELTA",
      "DELTA",
      "IELTS Certificate",
      "Cambridge Certificate",
      "Trinity Certificate",
    ];
    return this.getRandomSubset(allCerts, Math.floor(Math.random() * 3) + 1);
  }
}
