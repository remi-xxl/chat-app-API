import { Get, Body, Controller, Patch, ParseIntPipe, Param, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { updateProfileDto } from './dto/update.dto';
import { ChangeRoleDto } from './dto/changeRole.dto';
import { Role } from '../auth/enums/role.enum';
import { JwtAuthGuard } from 'src/auth/guards/jwt.auth.gaurd';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import {  SkipThrottle, Throttle, ThrottlerGuard } from '@nestjs/throttler';

@Controller('user')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
    constructor( private userService: UserService) {}
    
    //  @Throttle({ default : { limit: 2, ttl: 10}}) // 
    @Get('me')
    getProfile(@GetUser('sub') userId: number){
     return this.userService.getProfile(userId)
    }

    @SkipThrottle()
    @Get('allusers')
    @Roles(Role.ADMIN)
    getAllUser() {
    return this.userService.getAllUsers()
    }
  
    @Patch('update')
    updateProfile(@GetUser() @Body() dto: updateProfileDto, userId: number) {
  return this.userService.updateProfile(userId, dto);
    }

    @Patch(':id/role')
    @Roles(Role.ADMIN)
    
 changeUserRole(
        @GetUser('sub') adminId: number,
        @Body() dto: ChangeRoleDto,
        @Param('id', ParseIntPipe) targetUserId: number,
    ) {
        return this.userService.changeRole(adminId, targetUserId, dto)
    }

    
}