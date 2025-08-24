import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { TeachersService } from "./teachers.service";
import { CreateTeacherDto } from "./dto/create-teacher.dto";
import { UpdateTeacherDto } from "./dto/update-teacher.dto";
import { FilterTeacherDto } from "./dto/filter-teacher.dto";

@ApiTags("teachers")
@Controller("teachers")
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Post()
  @UseGuards(AuthGuard("jwt"))
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a new teacher" })
  @ApiResponse({ status: 201, description: "Teacher created successfully" })
  create(@Body() createTeacherDto: CreateTeacherDto) {
    return this.teachersService.create(createTeacherDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all teachers with optional filters" })
  @ApiResponse({ status: 200, description: "Teachers retrieved successfully" })
  findAll(@Query() filterDto: FilterTeacherDto) {
    return this.teachersService.findAll(filterDto);
  }

  @Get("seed")
  @ApiOperation({ summary: "Seed database with mock teachers" })
  @ApiResponse({ status: 200, description: "Teachers seeded successfully" })
  async seed() {
    await this.teachersService.seed();
    return { message: "100 mock teachers have been seeded successfully" };
  }

  @Get(":id")
  @ApiOperation({ summary: "Get teacher by ID" })
  @ApiResponse({ status: 200, description: "Teacher retrieved successfully" })
  @ApiResponse({ status: 404, description: "Teacher not found" })
  findOne(@Param("id") id: string) {
    return this.teachersService.findOne(id);
  }

  @Patch(":id")
  @UseGuards(AuthGuard("jwt"))
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update teacher" })
  @ApiResponse({ status: 200, description: "Teacher updated successfully" })
  @ApiResponse({ status: 404, description: "Teacher not found" })
  update(@Param("id") id: string, @Body() updateTeacherDto: UpdateTeacherDto) {
    return this.teachersService.update(id, updateTeacherDto);
  }

  @Delete(":id")
  @UseGuards(AuthGuard("jwt"))
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete teacher (soft delete)" })
  @ApiResponse({ status: 200, description: "Teacher deleted successfully" })
  @ApiResponse({ status: 404, description: "Teacher not found" })
  remove(@Param("id") id: string) {
    return this.teachersService.remove(id);
  }
}
