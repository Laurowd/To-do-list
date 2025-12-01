import type { FastifyRequest, FastifyReply } from "fastify";
import { CreateTaskDTO, UpdateTaskDTO } from "../application/dtos/task.dto.js";
import { CreateTaskService } from "../application/services/create-task.service.js";
import { ListUserTasksService } from "../application/services/list-user-tasks.service.js";
import { UpdateTaskService } from "../application/services/update-task.service.js";
import { DeleteTaskService } from "../application/services/delete-task.service.js";
import { TypeOrmTaskRepositoryAdapter } from "./typeorm-task.repository.js";

const taskRepository = new TypeOrmTaskRepositoryAdapter();

interface AuthenticatedRequest extends FastifyRequest {
  user?: { id: string };
}

export async function createTaskHandler(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  try {
    const body = request.body;
    const userId = request.user?.id;

    if (!userId) {
      return reply.status(401).send({ error: "Unauthorized" });
    }

    const validation = CreateTaskDTO.safeParse({ ...body, ownerId: userId });

    if (!validation.success) {
      return reply.status(400).send({
        error: "Validation failed",
        details: validation.error.format()
      });
    }

    const service = new CreateTaskService(taskRepository);
    const result = await service.execute(validation.data);

    if (result.isLeft()) {
      return reply.status(400).send({ error: result.value.message });
    }

    return reply.status(201).send(result.value);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ error: "Internal server error" });
  }
}

export async function listTasksHandler(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  try {
    const userId = request.user?.id;

    if (!userId) {
      return reply.status(401).send({ error: "Unauthorized" });
    }

    const service = new ListUserTasksService(taskRepository);
    const result = await service.execute(userId);

    if (result.isLeft()) {
      return reply.status(400).send({ error: result.value.message });
    }

    return reply.status(200).send(result.value);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ error: "Internal server error" });
  }
}

export async function updateTaskHandler(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  try {
    const { id } = request.params as { id: string };
    const body = request.body;
    const userId = request.user?.id;

    if (!userId) {
      return reply.status(401).send({ error: "Unauthorized" });
    }

    const validation = UpdateTaskDTO.safeParse(body);

    if (!validation.success) {
      return reply.status(400).send({
        error: "Validation failed",
        details: validation.error.format()
      });
    }

    const service = new UpdateTaskService(taskRepository);
    const result = await service.execute({
      taskId: id,
      ownerId: userId,
      data: validation.data
    });

    if (result.isLeft()) {
      const error = result.value;
      const statusCode = error.name === "NotFoundError" ? 404 : 
                         error.name === "UnauthorizedError" ? 403 : 400;
      return reply.status(statusCode).send({ error: error.message });
    }

    return reply.status(200).send(result.value);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ error: "Internal server error" });
  }
}

export async function deleteTaskHandler(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  try {
    const { id } = request.params as { id: string };
    const userId = request.user?.id;

    if (!userId) {
      return reply.status(401).send({ error: "Unauthorized" });
    }

    const service = new DeleteTaskService(taskRepository);
    const result = await service.execute({
      taskId: id,
      ownerId: userId
    });

    if (result.isLeft()) {
      const error = result.value;
      const statusCode = error.name === "NotFoundError" ? 404 : 
                         error.name === "UnauthorizedError" ? 403 : 400;
      return reply.status(statusCode).send({ error: error.message });
    }

    return reply.status(204).send();
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ error: "Internal server error" });
  }
}
