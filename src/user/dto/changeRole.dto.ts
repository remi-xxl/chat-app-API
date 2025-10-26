import { IsEnum} from 'class-validator';
import { Role } from '../../auth/enums/role.enum';

export class ChangeRoleDto {
  @IsEnum(Role)
  role: Role; 
}
