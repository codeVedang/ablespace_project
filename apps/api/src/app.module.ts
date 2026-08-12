import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { AppController } from "./app.controller";
import { AuthModule } from "./auth/auth.module";
import { TasksModule } from "./tasks/tasks.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>("MONGODB_URI", "mongodb://127.0.0.1:27017/nexa_tasks"),
        serverSelectionTimeoutMS: 10000,
        retryAttempts: 3,
        retryDelay: 1500
      })
    }),
    AuthModule,
    TasksModule
  ],
  controllers: [AppController]
})
export class AppModule {}
