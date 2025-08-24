import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { BookingsService } from "./bookings.service";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { UpdateBookingDto } from "./dto/update-booking.dto";

@ApiTags("bookings")
@Controller("bookings")
@UseGuards(AuthGuard("jwt"))
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: "Create a new booking" })
  @ApiResponse({ status: 201, description: "Booking created successfully" })
  @ApiResponse({
    status: 400,
    description: "Bad request - Invalid data or time slot unavailable",
  })
  create(@Body() createBookingDto: CreateBookingDto, @Request() req) {
    return this.bookingsService.create(createBookingDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: "Get all bookings (admin only)" })
  @ApiResponse({ status: 200, description: "Bookings retrieved successfully" })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get("my-bookings")
  @ApiOperation({ summary: "Get current user bookings" })
  @ApiResponse({
    status: 200,
    description: "User bookings retrieved successfully",
  })
  findMyBookings(@Request() req) {
    if (req.user.role === "student") {
      return this.bookingsService.findByStudent(req.user.id);
    } else if (req.user.role === "teacher") {
      return this.bookingsService.findByTeacherUserId(req.user.id);
    }
    return this.bookingsService.findAll();
  }

  @Get("teacher/:teacherId/availability")
  @ApiOperation({ summary: "Get teacher availability for a specific date" })
  @ApiResponse({
    status: 200,
    description: "Teacher availability retrieved successfully",
  })
  getTeacherAvailability(
    @Param("teacherId") teacherId: string,
    @Query("date") date: string
  ) {
    return this.bookingsService.getTeacherAvailability(teacherId, date);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get booking by ID" })
  @ApiResponse({ status: 200, description: "Booking retrieved successfully" })
  @ApiResponse({ status: 404, description: "Booking not found" })
  findOne(@Param("id") id: string) {
    return this.bookingsService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update booking" })
  @ApiResponse({ status: 200, description: "Booking updated successfully" })
  @ApiResponse({ status: 404, description: "Booking not found" })
  @ApiResponse({
    status: 403,
    description: "Forbidden - Not authorized to update this booking",
  })
  update(
    @Param("id") id: string,
    @Body() updateBookingDto: UpdateBookingDto,
    @Request() req
  ) {
    return this.bookingsService.update(
      id,
      updateBookingDto,
      req.user.id,
      req.user.role
    );
  }

  @Patch(":id/cancel")
  @ApiOperation({ summary: "Cancel booking" })
  @ApiResponse({ status: 200, description: "Booking cancelled successfully" })
  @ApiResponse({
    status: 400,
    description: "Cannot cancel booking (too late or already completed)",
  })
  @ApiResponse({
    status: 403,
    description: "Forbidden - Not authorized to cancel this booking",
  })
  cancel(@Param("id") id: string, @Request() req) {
    return this.bookingsService.cancel(id, req.user.id, req.user.role);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete booking (admin only)" })
  @ApiResponse({ status: 200, description: "Booking deleted successfully" })
  @ApiResponse({ status: 404, description: "Booking not found" })
  remove(@Param("id") id: string) {
    return this.bookingsService.remove(id);
  }
}
