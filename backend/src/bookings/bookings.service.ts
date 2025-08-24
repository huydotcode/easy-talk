import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MongoRepository } from "typeorm";
import { ObjectId } from "mongodb";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { UpdateBookingDto } from "./dto/update-booking.dto";
import { Booking, BookingStatus } from "./entities/booking.entity";
import { TeachersService } from "../teachers/teachers.service";
import { UsersService } from "../users/users.service";

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: MongoRepository<Booking>,
    private teachersService: TeachersService,
    private usersService: UsersService
  ) {}

  async create(
    createBookingDto: CreateBookingDto,
    studentId: string
  ): Promise<Booking> {
    // Verify teacher exists
    const teacher = await this.teachersService.findOne(
      createBookingDto.teacherId
    );
    if (!teacher) {
      throw new NotFoundException("Teacher not found");
    }

    // Verify student exists
    const student = await this.usersService.findOne(studentId);
    if (!student) {
      throw new NotFoundException("Student not found");
    }

    // Check if the time slot is available
    const scheduledAt = new Date(createBookingDto.scheduledAt);
    const existingBooking = await this.bookingsRepository.findOne({
      where: {
        teacherId: createBookingDto.teacherId,
        scheduledAt,
        status: BookingStatus.CONFIRMED,
      },
    });

    if (existingBooking) {
      throw new BadRequestException("This time slot is already booked");
    }

    // Check if scheduled time is in the future
    if (scheduledAt <= new Date()) {
      throw new BadRequestException("Cannot book lessons in the past");
    }

    // Calculate total price
    const totalPrice = teacher.hourlyRate * (createBookingDto.duration / 60);

    // Create booking
    const booking = this.bookingsRepository.create({
      ...createBookingDto,
      studentId,
      totalPrice,
      scheduledAt,
      meetingInfo: {
        meetingId: `meeting_${Date.now()}`,
        joinUrl: `https://meet.easytalk.com/room/${Date.now()}`,
        password: Math.random().toString(36).substring(2, 8).toUpperCase(),
      },
    });

    const savedBooking = await this.bookingsRepository.save(booking);
    savedBooking.id = savedBooking._id.toString();
    return savedBooking;
  }

  async findAll(): Promise<Booking[]> {
    const bookings = await this.bookingsRepository.find({
      order: { scheduledAt: "DESC" },
    });

    // Manually populate teacher and student data for each booking
    const bookingsWithRelations = await Promise.all(
      bookings.map(async (booking) => {
        booking.id = booking._id.toString();

        try {
          booking.teacher = await this.teachersService.findOne(
            booking.teacherId
          );
        } catch (error) {
          console.warn(`Teacher not found for booking ${booking.id}:`, error);
          booking.teacher = null;
        }

        try {
          booking.student = await this.usersService.findOne(booking.studentId);
        } catch (error) {
          console.warn(`Student not found for booking ${booking.id}:`, error);
          booking.student = null;
        }

        return booking;
      })
    );

    return bookingsWithRelations;
  }

  async findByStudent(studentId: string): Promise<Booking[]> {
    const bookings = await this.bookingsRepository.find({
      where: { studentId },
      order: { scheduledAt: "DESC" },
    });

    // Manually populate teacher data for each booking
    const bookingsWithTeacher = await Promise.all(
      bookings.map(async (booking) => {
        booking.id = booking._id.toString();
        try {
          booking.teacher = await this.teachersService.findOne(
            booking.teacherId
          );
        } catch (error) {
          console.warn(`Teacher not found for booking ${booking.id}:`, error);
          booking.teacher = null;
        }
        return booking;
      })
    );

    return bookingsWithTeacher;
  }

  async findByTeacher(teacherId: string): Promise<Booking[]> {
    const bookings = await this.bookingsRepository.find({
      where: { teacherId },
      order: { scheduledAt: "DESC" },
    });

    // Manually populate student data for each booking
    const bookingsWithStudent = await Promise.all(
      bookings.map(async (booking) => {
        booking.id = booking._id.toString();
        try {
          booking.student = await this.usersService.findOne(booking.studentId);
        } catch (error) {
          console.warn(`Student not found for booking ${booking.id}:`, error);
          booking.student = null;
        }
        return booking;
      })
    );

    return bookingsWithStudent;
  }

  async findByTeacherUserId(userId: string): Promise<Booking[]> {
    // First find the teacher record by user email
    const user = await this.usersService.findOne(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    // Find teacher by email
    const teacher = await this.teachersService.findByEmail(user.email);
    if (!teacher) {
      throw new NotFoundException("Teacher profile not found");
    }

    return this.findByTeacher(teacher.id);
  }

  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { _id: new ObjectId(id) } as any,
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    booking.id = booking._id.toString();

    // Manually populate teacher and student data
    try {
      booking.teacher = await this.teachersService.findOne(booking.teacherId);
    } catch (error) {
      console.warn(`Teacher not found for booking ${booking.id}:`, error);
      booking.teacher = null;
    }

    try {
      booking.student = await this.usersService.findOne(booking.studentId);
    } catch (error) {
      console.warn(`Student not found for booking ${booking.id}:`, error);
      booking.student = null;
    }

    return booking;
  }

  async update(
    id: string,
    updateBookingDto: UpdateBookingDto,
    userId: string,
    userRole: string
  ): Promise<Booking> {
    const booking = await this.findOne(id);

    // Check permissions
    if (userRole === "student" && booking.studentId !== userId) {
      throw new ForbiddenException("You can only update your own bookings");
    }

    if (userRole === "teacher") {
      // For teachers, we need to check if the user ID corresponds to the teacher
      const user = await this.usersService.findOne(userId);
      const teacher = await this.teachersService.findByEmail(user.email);
      if (booking.teacherId !== teacher.id) {
        throw new ForbiddenException(
          "You can only update bookings assigned to you"
        );
      }
    }

    // Handle status updates
    if (updateBookingDto.status) {
      switch (updateBookingDto.status) {
        case BookingStatus.COMPLETED:
          booking.completedAt = new Date();
          break;
        case BookingStatus.CANCELLED:
          booking.cancelledAt = new Date();
          break;
      }
    }

    Object.assign(booking, updateBookingDto);
    const updatedBooking = await this.bookingsRepository.save(booking);
    updatedBooking.id = updatedBooking._id.toString();
    return updatedBooking;
  }

  async cancel(id: string, userId: string, userRole: string): Promise<Booking> {
    const booking = await this.findOne(id);

    // Check permissions
    if (userRole === "student" && booking.studentId !== userId) {
      throw new ForbiddenException("You can only cancel your own bookings");
    }

    if (userRole === "teacher") {
      // For teachers, we need to check if the user ID corresponds to the teacher
      const user = await this.usersService.findOne(userId);
      const teacher = await this.teachersService.findByEmail(user.email);
      if (booking.teacherId !== teacher.id) {
        throw new ForbiddenException(
          "You can only cancel bookings assigned to you"
        );
      }
    }

    // Check if booking can be cancelled
    const now = new Date();
    const scheduledTime = new Date(booking.scheduledAt);
    const timeDiff = scheduledTime.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);

    if (hoursDiff < 2) {
      throw new BadRequestException(
        "Cannot cancel booking less than 2 hours before scheduled time"
      );
    }

    if (
      booking.status === BookingStatus.COMPLETED ||
      booking.status === BookingStatus.CANCELLED
    ) {
      throw new BadRequestException(
        "Cannot cancel a completed or already cancelled booking"
      );
    }

    booking.status = BookingStatus.CANCELLED;
    booking.cancelledAt = new Date();

    const cancelledBooking = await this.bookingsRepository.save(booking);
    cancelledBooking.id = cancelledBooking._id.toString();
    return cancelledBooking;
  }

  async getTeacherAvailability(
    teacherId: string,
    date: string
  ): Promise<string[]> {
    const teacher = await this.teachersService.findOne(teacherId);
    const targetDate = new Date(date);
    const dayName = targetDate
      .toLocaleDateString("en-US", { weekday: "long" })
      .toLowerCase();

    // Get teacher's general availability for this day
    const availableSlots = teacher.availability?.[dayName] || [];

    // Get existing bookings for this day
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingBookings = await this.bookingsRepository.find({
      where: {
        teacherId,
        scheduledAt: { $gte: startOfDay, $lte: endOfDay },
        status: BookingStatus.CONFIRMED,
      },
    });

    const bookedTimes = existingBookings.map((booking) =>
      booking.scheduledAt.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
    );

    // Filter out booked slots
    return availableSlots.filter((slot) => !bookedTimes.includes(slot));
  }

  async remove(id: string): Promise<void> {
    const booking = await this.findOne(id);
    await this.bookingsRepository.remove(booking);
  }
}
