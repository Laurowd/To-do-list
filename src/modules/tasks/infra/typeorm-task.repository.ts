import { AppDataSource } from "../../../infra/database/typeorm/data-source.js";
import { TaskModel } from "../../../infra/database/typeorm/models/task.model.js";
import { TaskEntity, TaskStatus } from "../domain/task.entity.js";
import type { ITaskRepository } from "../domain/task.repository.interface.js";

export class TypeOrmTaskRepositoryAdapter implements ITaskRepository {
  private repository = AppDataSource.getRepository(TaskModel);

  async save(task: TaskEntity): Promise<void> {
    const model = this.toModel(task);
    await this.repository.save(model);
  }

  async findById(id: string): Promise<TaskEntity | null> {
    const model = await this.repository.findOne({ where: { id } });
    return model ? this.toDomain(model) : null;
  }

  async findByOwnerId(ownerId: string): Promise<TaskEntity[]> {
    const models = await this.repository.find({
      where: { user_id: ownerId },
      order: { created_at: "DESC" }
    });
    return models.map(model => this.toDomain(model));
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.repository.count({ where: { id } });
    return count > 0;
  }

  private toModel(task: TaskEntity): TaskModel {
    const model = new TaskModel();
    model.id = task.id;
    model.title = task.title;
    model.description = task.description || "";
    model.is_completed = task.status === TaskStatus.COMPLETED;
    model.user_id = task.ownerId;
    model.created_at = task.createdAt;
    model.updated_at = task.updatedAt;
    return model;
  }

  private toDomain(model: TaskModel): TaskEntity {
    return TaskEntity.reconstitute(
      {
        title: model.title,
        description: model.description,
        status: model.is_completed ? TaskStatus.COMPLETED : TaskStatus.PENDING,
        ownerId: model.user_id
      },
      model.id,
      model.created_at,
      model.updated_at
    );
  }
}
