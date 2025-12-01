import type { Either } from "../../../../core/either.js";
import { left, right } from "../../../../core/either.js";
import type { DomainError } from "../../../../core/domain-error.js";
import { TaskEntity } from "../../domain/task.entity.js";
import type { ITaskRepository } from "../../domain/task.repository.interface.js";
import type { CreateTaskInput, TaskOutput } from "../dtos/task.dto.ts";

export class CreateTaskService {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(input: CreateTaskInput): Promise<Either<DomainError, TaskOutput>> {
    try {
      const task = TaskEntity.build({
        title: input.title,
        description: input.description || null,
        ownerId: input.ownerId
      });

      await this.taskRepository.save(task);

      return right(this.toOutput(task));
    } catch (error) {
      if (error instanceof Error) {
        return left(error as DomainError);
      }
      throw error;
    }
  }

  private toOutput(task: TaskEntity): TaskOutput {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      ownerId: task.ownerId,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt
    };
  }
}
