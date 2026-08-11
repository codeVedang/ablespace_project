import { NotFoundException } from "@nestjs/common";
import type { Repository } from "typeorm";
import { TaskEntity } from "./task.entity";
import { TasksService } from "./tasks.service";

describe("TasksService", () => {
  const task = {
    id: "task-1",
    title: "Test task",
    description: "",
    status: "backlog",
    priority: "medium",
    label: "development",
    dueDate: null,
    position: 0,
    createdBy: "guest",
    createdAt: new Date("2026-08-11T00:00:00.000Z"),
    updatedAt: new Date("2026-08-11T00:00:00.000Z")
  } as TaskEntity;

  const repository = {
    count: jest.fn(),
    create: jest.fn((value) => value),
    find: jest.fn(),
    findOneBy: jest.fn(),
    save: jest.fn(),
    remove: jest.fn()
  } as unknown as jest.Mocked<Repository<TaskEntity>>;

  const service = new TasksService(repository);

  beforeEach(() => jest.clearAllMocks());

  it("serializes task dates for the API", async () => {
    repository.find.mockResolvedValue([task]);
    await expect(service.findAll()).resolves.toEqual([
      expect.objectContaining({
        id: "task-1",
        createdAt: "2026-08-11T00:00:00.000Z"
      })
    ]);
  });

  it("rejects updates for missing tasks", async () => {
    repository.findOneBy.mockResolvedValue(null);
    await expect(service.update("missing", { title: "No task" })).rejects.toBeInstanceOf(
      NotFoundException
    );
  });
});
