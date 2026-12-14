import {
  Body,
  ConflictException,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRepository } from 'datasource/user.repository';

@Controller('auth')
export class AuthController {
  constructor(private readonly userRepository: UserRepository) {}

  @Post('register')
  register(@Body() body: { login?: string; password?: string }) {
    const login = body.login?.trim() ?? '';
    const password = body.password ?? '';
    if (this.userRepository.findByLogin(login)) {
      throw new ConflictException('UserAlreadyExists');
    }
    const user = this.userRepository.createHuman(login, password);
    return { login: user.login };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() body: { login?: string; password?: string }) {
    const login = body.login?.trim() ?? '';
    const password = body.password ?? '';
    const user = this.userRepository.verifyHuman(login, password);
    if (!user) {
      throw new UnauthorizedException('InvalidCredentials');
    }
    return { login: user.login };
  }
}
