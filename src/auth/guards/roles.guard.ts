import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core'; 
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../../auth/enums/role.enum';


@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) {}
 // i'm getiing the required role first
    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if(!requiredRoles) return true;
// getting the user from the request
        const { user} = context.switchToHttp().getRequest();
        if(!user || !requiredRoles.includes(user.role)){
            throw new ForbiddenException('Forbidden resoucres');
        } 
        return true;
    }
}