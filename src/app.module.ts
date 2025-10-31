import { ExecutionContext, Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ChatModule } from './chat/chat.module';
import { seconds, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { ChatGatewayModule } from './gateway/chat-gateway-module';

@Module({
  imports: [
    PrismaModule,
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({}),
    AuthModule,
    UserModule,
    ChatModule,
    ThrottlerModule.forRoot({
      throttlers: [
        { name: 'short',
          ttl: seconds(10),
          limit: 5
        }
      ], errorMessage: 'Too many requests',
        storage: new ThrottlerStorageRedisService(),
        getTracker: (req: Record<string, any>, context: ExecutionContext)=>{
          return req.ip;
        }
    }),
    ChatGatewayModule
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    }
  ],
})
export class AppModule {}
