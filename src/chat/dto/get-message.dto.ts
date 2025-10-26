import { IsInt, IsOptional } from 'class-validator';

export class GetMessagesDto {
  @IsInt()
  receiverId: number;

  @IsOptional()
  @IsInt()
  limit?: number;

  @IsOptional()
  @IsInt()
  cursor?: number; 
}
