import type { TaskEntity } from "./task.entity.js";

export interface ITaskRepository {
  save(task: TaskEntity): Promise<void>;
  findById(id: string): Promise<TaskEntity | null>;
  findByOwnerId(ownerId: string): Promise<TaskEntity[]>;
  remove(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
}
