import fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { env } from '../../config/env.js';
import { AppDataSource } from '../database/typeorm/data-source.js';
import { UserModel } from '../database/typeorm/models/user.model.js';

// Importar controladores dos módulos
import {
  createTaskHandler,
  listTasksHandler,
  updateTaskHandler,
  deleteTaskHandler
} from '../../modules/tasks/infra/task.controller.js';

export const app = fastify();

app.register(fastifyCors, {
  origin: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

// Middleware de autenticação
import type { FastifyRequest, FastifyReply } from 'fastify';

const authMiddleware = async (request: FastifyRequest, reply: FastifyReply) => {
  const authHeader = request.headers.authorization;
  
  if (!authHeader) {
    return reply.status(401).send({ error: "Missing authorization header" });
  }

  const token = authHeader.split(" ")[1];
  
  if (!token) {
    return reply.status(401).send({ error: "Missing token" });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    (request as FastifyRequest & { user?: { id: string } }).user = { id: decoded.sub };
  } catch {
    return reply.status(401).send({ error: "Invalid or expired token" });
  }
};

// ===== ROTAS DE AUTENTICAÇÃO =====

app.post('/users', async (request, reply) => {
  try {
    const body = request.body as { name: string; email: string; password: string };
    
    const userRepo = AppDataSource.getRepository(UserModel);
    
    // Verifica se usuário já existe
    const existingUser = await userRepo.findOne({ where: { email: body.email } });
    if (existingUser) {
      return reply.status(409).send({ message: 'User already registered' });
    }
    
    // Hash da senha
    const passwordHash = await bcrypt.hash(body.password, 10);
    
    // Cria usuário
    const user = userRepo.create({
      id: randomUUID(),
      name: body.name,
      email: body.email,
      password_hash: passwordHash
    });
    
    await userRepo.save(user);
    
    return reply.status(201).send({
      id: user.id,
      name: user.name,
      email: user.email
    });
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: 'Internal Server Error' });
  }
});

app.post('/users/sessions', async (request, reply) => {
  try {
    const body = request.body as { email: string; password: string };
    
    const userRepo = AppDataSource.getRepository(UserModel);
    
    // Busca usuário
    const user = await userRepo.findOne({ where: { email: body.email } });
    if (!user) {
      return reply.status(401).send({ message: 'Invalid credentials' });
    }
    
    // Valida senha
    const isValidPassword = await bcrypt.compare(body.password, user.password_hash);
    if (!isValidPassword) {
      return reply.status(401).send({ message: 'Invalid credentials' });
    }
    
    // Gera token
    const token = jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: '7d' });
    
    return reply.status(200).send({ token });
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: 'Internal Server Error' });
  }
});

// ===== ROTAS DE TAREFAS (NOVA ESTRUTURA) =====

app.post('/tasks', { preHandler: authMiddleware }, createTaskHandler);
app.get('/tasks', { preHandler: authMiddleware }, listTasksHandler);
app.put('/tasks/:id', { preHandler: authMiddleware }, updateTaskHandler);
app.delete('/tasks/:id', { preHandler: authMiddleware }, deleteTaskHandler);

// ===== GRACEFUL SHUTDOWN =====

const GSignals = ['SIGINT', 'SIGTERM'];
GSignals.forEach((signal) => {
  process.on(signal, async () => {
    console.log(`\nRecebido ${signal}. Encerrando o app...`);
    await app.close();
    process.exit(0);
  });
});
