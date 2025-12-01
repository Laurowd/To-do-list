import { randomUUID } from "node:crypto";

export interface EntityMetadata {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export abstract class BaseEntity {
  protected metadata: EntityMetadata;

  protected constructor(id?: string, createdAt?: Date, updatedAt?: Date) {
    this.metadata = {
      id: id ?? randomUUID(),
      createdAt: createdAt ?? new Date(),
      updatedAt: updatedAt ?? new Date()
    };
  }

  get id(): string {
    return this.metadata.id;
  }

  get createdAt(): Date {
    return this.metadata.createdAt;
  }

  get updatedAt(): Date {
    return this.metadata.updatedAt;
  }

  protected touch(): void {
    this.metadata.updatedAt = new Date();
  }

  equals(entity: BaseEntity): boolean {
    if (entity === null || entity === undefined) {
      return false;
    }

    if (this === entity) {
      return true;
    }

    return this.id === entity.id;
  }
}
