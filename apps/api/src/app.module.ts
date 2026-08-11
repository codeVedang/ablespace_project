import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "./auth/auth.module";
import { TasksModule } from "./tasks/tasks.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const database = resolve(config.get<string>("DATABASE_PATH", "./data/tasks.sqlite"));
        mkdirSync(dirname(database), { recursive: true });
        return {
          type: "sqljs" as const,
          location: database,
          autoSave: true,
          autoLoadEntities: true,
          synchronize: true
        };
      }
    }),
    AuthModule,
    TasksModule
  ]
})
export class AppModule {}
