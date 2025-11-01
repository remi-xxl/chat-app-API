import { MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io';

@WebSocketGateway(3002, {})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {

    @WebSocketServer() server: Server;

    handleConnection(client: Socket) {
        console.log('new user connected', client.id)

        this.server.emit('user-joined', client.id)
    }
    handleDisconnect(client: Socket) {
        console.log('user disconnected', client.id)

    }

@SubscribeMessage('newmessage')
handleNewMessage(@MessageBody() message: string){
    this.server.emit('message', message);
}
}