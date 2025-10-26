import { IsOptional, IsString } from 'class-validator';

export class updateProfileDto {
    @IsOptional()
    @IsString()
    name? : string;
  @IsOptional()
    @IsString()
    bio? : string;
}