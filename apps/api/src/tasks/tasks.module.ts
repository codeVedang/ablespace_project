import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AuthModule } from "../auth/auth.module";
import { TaskRecord, TaskSchema } from "./task.schema";
import { TasksController } from "./tasks.controller";
import { TasksService } from "./tasks.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: TaskRecord.name, schema: TaskSchema }]), AuthModule],
  controllers: [TasksController],
  providers: [TasksService]
})
export class TasksModule {}
