import { BaseEntity } from "../../../core/base-entity.js";
import { ValidationError } from "../../../core/domain-error.js";

export enum TaskStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED"
}

export interface TaskAttributes {
  title: string;
  description: string | null;
  status: TaskStatus;
  ownerId: string;
}

export class TaskEntity extends BaseEntity {
  private attributes: TaskAttributes;

  private constructor(
    attributes: TaskAttributes,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this.attributes = attributes;
  }

  // Factory Method com validação
  static build(
    data: { title: string; description?: string; ownerId: string },
    id?: string
  ): TaskEntity {
    TaskEntity.validateTitle(data.title);

    return new TaskEntity(
      {
        title: data.title.trim(),
        description: data.description?.trim() || null,
        status: TaskStatus.PENDING,
        ownerId: data.ownerId
      },
      id
    );
  }

  // Reconstitute from persistence
  static reconstitute(
    attributes: TaskAttributes,
    id: string,
    createdAt: Date,
    updatedAt: Date
  ): TaskEntity {
    return new TaskEntity(attributes, id, createdAt, updatedAt);
  }

  private static validateTitle(title: string): void {
    if (!title || title.trim().length < 3) {
      throw new ValidationError("Task title must have at least 3 characters");
    }
    if (title.length > 100) {
      throw new ValidationError("Task title must not exceed 100 characters");
    }
  }

  // Business Methods
  changeTitle(newTitle: string): void {
    TaskEntity.validateTitle(newTitle);
    this.attributes.title = newTitle.trim();
    this.touch();
  }

  changeDescription(newDescription: string | null): void {
    this.attributes.description = newDescription?.trim() || null;
    this.touch();
  }

  markAsCompleted(): void {
    if (this.attributes.status === TaskStatus.COMPLETED) {
      return; // Already completed
    }
    this.attributes.status = TaskStatus.COMPLETED;
    this.touch();
  }

  markAsPending(): void {
    this.attributes.status = TaskStatus.PENDING;
    this.touch();
  }

  cancel(): void {
    this.attributes.status = TaskStatus.CANCELLED;
    this.touch();
  }

  updateDetails(data: { title?: string; description?: string | null }): void {
    if (data.title !== undefined) {
      this.changeTitle(data.title);
    }
    if (data.description !== undefined) {
      this.changeDescription(data.description);
    }
  }

  isOwnedBy(userId: string): boolean {
    return this.attributes.ownerId === userId;
  }

  isCompleted(): boolean {
    return this.attributes.status === TaskStatus.COMPLETED;
  }

  // Getters
  get title(): string {
    return this.attributes.title;
  }

  get description(): string | null {
    return this.attributes.description;
  }

  get status(): TaskStatus {
    return this.attributes.status;
  }

  get ownerId(): string {
    return this.attributes.ownerId;
  }
}
