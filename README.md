1.API de Controle de Gastos

API REST construída com Node.js, Express 5, Prisma 7 e MySQL. Cada usuário faz seu cadastro, entra com autenticação JWT e gerencia apenas as próprias despesas, organizadas por categoria.
 
 #pre-requisitos:
 Node.js 22.18+
 MySQL 8
 Insomnia

 Como rodar o projeto:

 no terminal bash -> npm install

 Crie o .env a partir do modelo de exemplo:

 no terminal powershell -> copy .env.example .env

 Depois, abra o .env e preencha as variáveis de acordo com o seu ambiente:

 Variável	             O que significa
DB_HOST  	             Endereço do servidor MySQL (geralmente localhost)
DB_PORT 	             Porta do MySQL (padrão 3306)
DB_USER	                 Usuário do banco
DB_PASSWORD	             Senha do banco
DB_NAME	                 Nome do banco de dados 
JWT_SECRET	             Chave secreta usada para assinar os tokens JWT
JWT_EXPIRES_IN	         Tempo até o token expirar (numero + h)
PORT	                 Porta onde a API vai subir (padrão 3000)

Abra o MySQL e crie o banco com o mesmo nome definido em DB_NAME:

CREATE DATABASE Nome do banco de dados;

Rode os comandos abaixo para gerar o client, aplicar as migrations e inserir os dados iniciais:

npx prisma generate
npx prisma migrate deploy
npx prisma db seed

Suba a API
bash -> npm start

A aplicação ficará disponível em http://localhost:3000.


Conta de teste

E-mail: teste@email.com
Senha: 123456


Faça login em POST /auth/login para pegar o token JWT e usar nas rotas protegidas.

Rotas disponíveis:

As rotas de /categories e /expenses exigem o token no header: Authorization: Bearer <token>.

Metodo -> Rota -> O que faz -> Retornos esperados

POST -> /auth/register -> Cadastra um novo usuário (name, email e password com ao menos 6 caracteres) -> 201, 400, 409

POST -> /auth/login ->	Autentica o usuário e devolve o token JWT -> 200, 401

GET ->	/categories ->	Lista todas as categorias -> 200, 401

GET ->	/expenses -> Lista as despesas do usuário autenticado (aceita filtro opcional ?categoryId=) ->	200, 400, 401

GET	-> /expenses/:id -> Busca os detalhes de uma despesa específica -> 200, 401, 404

POST -> /expenses -> Registra uma nova despesa -> 201, 400, 401

PUT -> /expenses/:id -> Atualiza uma despesa existente -> 200, 400, 401, 404

DELETE -> /expenses/:id	-> Exclui uma despesa -> 204, 401, 404


Testando com o Insomnia: 

A collection pronta está em insomnia/controle-gastos.insomnia.json, já incluindo cenários para testar respostas de sucesso e erros comuns (400, 401, 404 e 409).

Abra o Insomnia, vá em Import e selecione From File.

Escolha o arquivo insomnia/controle-gastos.insomnia.json.

Rode Login (200) primeiro — o token será reaproveitado nas próximas requisições.

Rode Criar despesa (201) antes de testar as rotas de detalhar, atualizar e remover.

Caso o token não seja preenchido automaticamente, copie o campo token retornado no login e cole na aba Auth (Bearer Token) da requisição.


Como o projeto esta organizado:

prisma/schema.prisma       Models User, Category e Expense e seus relacionamentos
prisma/migrations/         Histórico de migrations do banco
prisma/seed.js             Seed com categorias, usuário de teste e despesas iniciais
prisma.config.js          Configurações do Prisma como conexão e a seed
src/lib/prisma.js          Instância única do Prisma Client
src/middlewares/auth.js    Middleware de validação do JWT (preenche req.user)
src/routes/                Definição das rotas da API
src/controllers/           Validações, regras/acesso ao banco e respostas HTTP
src/server.js              Inicialização do Express e registro das rotas
insomnia/                  Collection exportada para testes