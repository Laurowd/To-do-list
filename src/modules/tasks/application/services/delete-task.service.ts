import type { Either } from "../../../../core/either.js";
import { left, right } from "../../../../core/either.js";
import type { DomainError } from "../../../../core/domain-error.js";
import { NotFoundError, UnauthorizedError } from "../../../../core/domain-error.js";
import type { ITaskRepository } from "../../domain/task.repository.interface.js";

export interface DeleteTaskCommand {
  taskId: string;
  ownerId: string;
}

export class DeleteTaskService {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(command: DeleteTaskCommand): Promise<Either<DomainError, void>> {
    try {
      const task = await this.taskRepository.findById(command.taskId);

      if (!task) {
        return left(new NotFoundError("Task"));
      }

      if (!task.isOwnedBy(command.ownerId)) {
        return left(new UnauthorizedError("You can only delete your own tasks"));
      }

      await this.taskRepository.remove(command.taskId);

      return right(undefined);
    } catch (error) {
      if (error instanceof Error) {
        return left(error as DomainError);
      }
      throw error;
    }
  }
}
