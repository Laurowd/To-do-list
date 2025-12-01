# Guia de Testes

## Status dos Testes

### Testes Unitários (100% Funcionais)
- `tests/app/entities/user.entity.test.ts` - 8 testes
- `tests/app/entities/value-objects/password.vo.test.ts` - 2 testes  
- `tests/app/use-cases/create-user.useCase.test.ts` - 2 testes
- **Total: 12 testes passando**

### Testes de Integração
- `tests/integration/user.routes.test.ts` - 2 testes
- `tests/integration/task.routes.test.ts` - 5 testes
- **Total: 7 testes (requer banco de dados)**

---

## Como Executar os Testes

### 1. Testes Unitários (Sem Banco de Dados)
```bash
npm run test:app
```
Estes testes usam repositórios em memória e não precisam de configuração adicional.

### 2. Testes de Integração (Com Banco de Dados)

**Opção A: Usando Docker (Recomendado)**
```bash
# 1. Inicie o banco de teste
docker-compose -f docker-compose.test.yaml up db_test -d

# 2. Aguarde o banco inicializar (5-10 segundos)

# 3. Execute os testes de integração
npm run test:integration

# 4. Pare o banco após os testes
docker-compose -f docker-compose.test.yaml down
```

**Opção B: Usando PostgreSQL Local**
```bash
# 1. Certifique-se que o PostgreSQL está rodando na porta 5434

# 2. Crie o banco de dados:
psql -U docker -c "CREATE DATABASE cleandb_test;"

# 3. Execute os testes
npm run test:integration
```

### 3. Todos os Testes
```bash
npm test
```

---

## Configuração

### Variáveis de Ambiente
O arquivo `.env.test` já está configurado com as credenciais do Docker:

```env
NODE_ENV=test
DB_HOST=localhost
DB_PORT=5434
DB_NAME=cleandb_test
DB_USER=docker
DB_PASS=docker
JWT_SECRET=test_secret_key_for_testing_purposes_only
```

### Estrutura de Testes

```
tests/
├── app/                          # Testes Unitários (domínio)
│   ├── entities/
│   │   ├── user.entity.test.ts
│   │   └── value-objects/
│   │       └── password.vo.test.ts
│   ├── repositories/
│   │   └── in-memory-user.repository.ts
│   └── use-cases/
│       └── create-user.useCase.test.ts
│
└── integration/                  # Testes de Integração (rotas)
    ├── user.routes.test.ts
    └── task.routes.test.ts
```

---

## Cobertura de Testes

### Funcionalidades Testadas

#### Usuários
- Criar usuário
- Validação de email
- Hash de senha
- Login/Autenticação
- Email duplicado

#### Tarefas
- Criar tarefa
- Listar tarefas do usuário
- Atualizar tarefa (título, descrição, completar)
- Deletar tarefa
- Proteção de rotas (JWT)

---

## Troubleshooting

### Erro: "Cannot find module"
- Certifique-se que executou `npm install`
- Verifique se o TypeScript está compilado

### Erro: "Authentication failed for user"
- Verifique se o Docker está rodando
- Confira as credenciais no `.env.test`
- Tente recriar o banco: `docker-compose -f docker-compose.test.yaml down -v && docker-compose -f docker-compose.test.yaml up db_test -d`

### Erro: "Connection refused"
- Aguarde alguns segundos após iniciar o Docker
- Verifique se a porta 5434 não está em uso: `netstat -an | findstr 5434`
