import { z } from "zod";

export const CreateTaskDTO = z.object({
  title: z.string().min(3, "Title must have at least 3 characters").max(100),
  description: z.string().optional().nullable(),
  ownerId: z.string().uuid()
});

export type CreateTaskInput = z.infer<typeof CreateTaskDTO>;

export const UpdateTaskDTO = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().nullable().optional(),
  status: z.enum(["PENDING", "COMPLETED", "CANCELLED"]).optional()
});

export type UpdateTaskInput = z.infer<typeof UpdateTaskDTO>;

export interface TaskOutput {
  id: string;
  title: string;
  description: string | null;
  status: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}
