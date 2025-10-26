import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { updateProfileDto } from './dto/update.dto';
import { ChangeRoleDto } from './dto/changeRole.dto';
import { Role } from '@prisma/client';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getAllUsers() {
    return this.prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true },
    });
  }

  async getProfile(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true },
    });
  }
  async updateProfile(id: number, dto: updateProfileDto) {
    return this.prisma.user.update({
      where: { id },
      data: { ...dto },
    });
  }
  async changeRole(adminId: number, targetUserId: number, dto: ChangeRoleDto) {
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });
    if (admin?.role !== 'ADMIN') {
      throw new ForbiddenException('only admin can change user role ');
    }

    const user = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { role: dto.role as Role },
    });
    return user;
  }
}
