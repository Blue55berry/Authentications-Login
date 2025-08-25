import { Body, Controller, Post,Put } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { UseGuards, Get, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {UpdateDto} from '../dto/update.dto'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
   @UseGuards(AuthGuard('jwt'))
  @Put('update')
  update(@Request() req, @Body() updateDto: UpdateDto) {
    return this.authService.update(req.user.userId, updateDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('profile') // 👈 GET /auth/profile
  getProfile(@Request() req) {
    return req.user;
  }
}
