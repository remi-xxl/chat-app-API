import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as argon2 from 'argon2';
import { ConfigService } from '@nestjs/config';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) throw new ForbiddenException('email already registered');

    const passwordHash = await argon2.hash(dto.password);

    const user = await this.prisma.user.create({
        data: {
            email: dto.email,
            name: dto.name,
        password: passwordHash,
        }
    });
    return this.signToken(user.id, user.email, user.role);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new UnauthorizedException('invalid credentials');
    const pwMatches = await argon2.verify(user.password, dto.password);
    if (!pwMatches) throw new UnauthorizedException('inavlide credentials');

    const { access_token} = await this.signToken(user.id, user.email, user.role);
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        access_token,
      },
    };
  }
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: {email: dto.email}
    })
    if(!user) throw new NotFoundException('user not found')

     const resetToken = await this.jwt.signAsync(
      {sub: user.id, email: user.email},
      {expiresIn: '5m', secret: process.env.JWT_SECRET,},
     )
     return {
      message: 'password reset token genegrated',
      resetToken
     };
  }
  async resetPassword( dto: ResetPasswordDto) {
    console.log('DTO received:', dto);
 try{
 const payload = await this.jwt.verifyAsync(dto.token, {
  secret: process.env.JWT_SECRET,
 });
 console.log('JWT_SECRET:', process.env.JWT_SECRET);

 const userId = payload.sub;

 const hash = await argon2.hash(dto.newPassword)

 await this.prisma.user.update({
 where: {id: userId},
 data: {password: hash},
 })
 return {message: 'password reset successsfully'}
 }catch (err) {
  console.error('JWT verify error:', err.message);
 throw new ForbiddenException('invalid or expired token')
 }
  }


  async signToken(
    userId: number,
    email: string,
    role: string,
  ): Promise<{ access_token: string }> {
    const payload = {
      sub: userId,
      email,
      role,
    };
    const secret = this.config.get<string>('JWT_SECRET');
    const token = await this.jwt.signAsync(payload, {
      expiresIn: '7d',
      secret: secret,
    });
    return { access_token: token };
  }
}
