import type { Either } from "../../../../core/either.js";
import { left, right } from "../../../../core/either.js";
import type { DomainError } from "../../../../core/domain-error.js";
import { NotFoundError, UnauthorizedError } from "../../../../core/domain-error.js";
import { TaskStatus } from "../../domain/task.entity.js";
import type { ITaskRepository } from "../../domain/task.repository.interface.js";
import type { TaskOutput, UpdateTaskInput } from "../dtos/task.dto.ts";

export interface UpdateTaskCommand {
  taskId: string;
  ownerId: string;
  data: UpdateTaskInput;
}

export class UpdateTaskService {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(command: UpdateTaskCommand): Promise<Either<DomainError, TaskOutput>> {
    try {
      const task = await this.taskRepository.findById(command.taskId);

      if (!task) {
        return left(new NotFoundError("Task"));
      }

      if (!task.isOwnedBy(command.ownerId)) {
        return left(new UnauthorizedError("You can only update your own tasks"));
      }

      // Update details
      const updateData: { title?: string; description?: string | null } = {};
      if (command.data.title) {
        updateData.title = command.data.title;
      }
      if (command.data.description !== undefined) {
        updateData.description = command.data.description;
      }
      if (Object.keys(updateData).length > 0) {
        task.updateDetails(updateData);
      }

      // Update status
      if (command.data.status) {
        switch (command.data.status) {
          case TaskStatus.COMPLETED:
            task.markAsCompleted();
            break;
          case TaskStatus.PENDING:
            task.markAsPending();
            break;
          case TaskStatus.CANCELLED:
            task.cancel();
            break;
        }
      }

      await this.taskRepository.save(task);

      return right({
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status,
        ownerId: task.ownerId,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt
      });
    } catch (error) {
      if (error instanceof Error) {
        return left(error as DomainError);
      }
      throw error;
    }
  }
}
