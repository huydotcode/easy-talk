import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MongoRepository } from "typeorm";
import { ObjectId } from "mongodb";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { User } from "./entities/user.entity";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: MongoRepository<User>
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    const savedUser = await this.usersRepository.save(user);
    savedUser.id = savedUser._id.toString();
    return savedUser;
  }

  async findAll(): Promise<User[]> {
    const users = await this.usersRepository.find({
      select: [
        "_id",
        "email",
        "firstName",
        "lastName",
        "role",
        "phone",
        "profileImage",
        "bio",
        "isActive",
        "createdAt",
      ],
    });

    // Convert _id to id for API compatibility
    return users.map((user) => {
      user.id = user._id.toString();
      return user;
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { _id: new ObjectId(id) } as any,
      select: [
        "_id",
        "email",
        "firstName",
        "lastName",
        "role",
        "phone",
        "profileImage",
        "bio",
        "isActive",
        "createdAt",
      ],
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Convert _id to id for API compatibility
    user.id = user._id.toString();

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (user) {
      user.id = user._id.toString();
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const result = await this.usersRepository.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateUserDto },
      { returnDocument: "after" }
    );

    if (!result.value) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const user = result.value;
    user.id = user._id.toString();
    return user;
  }

  async remove(id: string): Promise<void> {
    const result = await this.usersRepository.deleteOne({
      _id: new ObjectId(id),
    });
    if (result.deletedCount === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }
}
