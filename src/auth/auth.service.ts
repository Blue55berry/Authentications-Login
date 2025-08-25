import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { User } from '../schema/auth.user.schema';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { UpdateDto } from '../dto/update.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService,
  ) {}

  // 📌 Register user
  async register(registerDto: RegisterDto) {
    const { email, password, name } = registerDto;

    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) throw new BadRequestException('Email already exists');

    // ✅ Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new this.userModel({
      name,
      email,
      password: hashedPassword,
    });

    return user.save();
  }

  // 📌 Login user
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.userModel.findOne({ email });
    if (!user) throw new BadRequestException('Invalid credentials');

    // ✅ Both must be strings
    if (!password || !user.password) {
      throw new BadRequestException('Password is missing');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new BadRequestException('Invalid credentials');

    const payload = { email: user.email, sub: user.name};
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async update(userId: string, updateDto: UpdateDto) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // If email provided → check duplicate
    if (updateDto.email) {
      const existingUser = (await this.userModel.findOne({
        email: updateDto.email,
      })) as User | null;
      if (
        existingUser &&
        (existingUser._id as unknown as string).toString() !== String(userId)
      ) {
        throw new BadRequestException('Email already taken');
      }
      user.email = updateDto.email;
    }

    // If password provided → hash & update
    if (updateDto.password) {
      const hashedPassword = await bcrypt.hash(updateDto.password, 10);
      user.password = hashedPassword;
    }

    await user.save();

    return { message: 'User updated successfully', user };
  }
}
