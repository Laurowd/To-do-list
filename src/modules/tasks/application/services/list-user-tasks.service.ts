import type { Either } from "../../../../core/either.js";
import { left, right } from "../../../../core/either.js";
import type { DomainError } from "../../../../core/domain-error.js";
import type { ITaskRepository } from "../../domain/task.repository.interface.js";
import type { TaskOutput } from "../dtos/task.dto.ts";

export class ListUserTasksService {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(ownerId: string): Promise<Either<DomainError, TaskOutput[]>> {
    try {
      const tasks = await this.taskRepository.findByOwnerId(ownerId);

      const output = tasks.map(task => ({
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status,
        ownerId: task.ownerId,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt
      }));

      return right(output);
    } catch (error) {
      if (error instanceof Error) {
        return left(error as DomainError);
      }
      throw error;
    }
  }
}
