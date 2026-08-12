import { NotFoundException } from "@nestjs/common";
import type { Model } from "mongoose";
import { TaskRecord, type TaskDocument } from "./task.schema";
import { TasksService } from "./tasks.service";

describe("TasksService", () => {
  const task = {
    _id: { toString: () => "507f1f77bcf86cd799439011" },
    title: "Test task",
    description: "",
    status: "backlog",
    priority: "medium",
    label: "development",
    dueDate: null,
    position: 0,
    createdBy: "guest",
    createdAt: new Date("2026-08-11T00:00:00.000Z"),
    updatedAt: new Date("2026-08-11T00:00:00.000Z"),
    save: jest.fn(),
    deleteOne: jest.fn()
  } as unknown as TaskDocument;

  const findExec = jest.fn();
  const findSort = jest.fn(() => ({ exec: findExec }));
  const find = jest.fn(() => ({ sort: findSort }));
  const findByIdExec = jest.fn();
  const findById = jest.fn(() => ({ exec: findByIdExec }));
  const taskModel = {
    find,
    findById
  } as unknown as Model<TaskRecord>;

  const service = new TasksService(taskModel);

  beforeEach(() => jest.clearAllMocks());

  it("serializes task dates for the API", async () => {
    findExec.mockResolvedValue([task]);
    await expect(service.findAll()).resolves.toEqual([
      expect.objectContaining({
        id: "507f1f77bcf86cd799439011",
        createdAt: "2026-08-11T00:00:00.000Z"
      })
    ]);
  });

  it("rejects updates for missing tasks", async () => {
    findByIdExec.mockResolvedValue(null);
    await expect(
      service.update("507f1f77bcf86cd799439012", { title: "No task" })
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
