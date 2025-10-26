import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SendMessageDto } from './dto';

@Injectable()
export class ChatService {
    constructor( private prisma: PrismaService) {}

    async sendMessage(senderId: number , dto: SendMessageDto ) {
        const receiver = await this.prisma.user.findUnique({
            where: {id: dto.receiverId}
        })
        if(!receiver) throw new NotFoundException('receiver does not exist')
         
            const  message = await this.prisma.message.create({
                data: {
                    senderId,
                    receiverId: dto.receiverId,
                    content: dto.content,
                },
                include: { 
                    sender: {select: {id: true, name: true, email: true}},
                    received: { select:{id: true, name: true, email: true},}
                }
             })
             return message;
    }
//using cursor based pagination ....
    async getMesagesBetween(userA: number , userB: number, limit = 50, cursor?: number ) {
        const where = {
            OR: [
                { senderId: userA, receivedId: userB },
                { senderId: userB, receivedId: userA },
            ],
        } as any;
        const findOptions: any = {
            where,
            orderBy: { createdAt: 'desc'},
            take: limit,
        };
        if(cursor) {
            findOptions.cursor = {id: cursor};
            findOptions.skip = 1;
        }

        const messages = await this.prisma.message.findMany(findOptions);

        return messages.reverse();

    }

}
