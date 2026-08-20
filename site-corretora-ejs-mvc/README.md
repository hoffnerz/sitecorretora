# Site da Corretora — MVC + EJS + PostgreSQL + Painel Administrativo

Projeto em Node.js seguindo a organização MVC usada nos outros projetos: rotas separadas, controllers, models, views EJS e PostgreSQL.

## Estrutura

```text
site-corretora-ejs-mvc/
├── app.js
├── db.js
├── controllers/
├── models/
├── middleware/
├── routes/
├── views/
│   ├── admin/
│   └── ... páginas públicas
├── public/
│   ├── styles.css
│   ├── admin.css
│   └── scripts.js
└── database/
    ├── schema.sql
    ├── seed.sql
    ├── setup.js
    └── create-admin.js
```

## Rotas públicas

- `/` — início
- `/imoveis` — catálogo
- `/imoveis/:codigo` — detalhes do imóvel
- `/servicos`
- `/avaliacao`
- `/anunciar`
- `/sobre`
- `/contato`

## Painel administrativo

- `/admin/login` — login
- `/admin` — dashboard
- `/admin/imoveis` — CRUD de imóveis
- `/admin/leads` — contatos recebidos
- `/admin/configuracoes` — dados profissionais e textos do site
- `/admin/conta` — alterar e-mail, nome e senha do administrador

O painel permite:

- cadastrar, editar e excluir imóveis;
- publicar/ocultar imóveis;
- definir destaques da página inicial;
- editar quartos, banheiros, vagas, área, localização, preço e características;
- enviar várias fotos em JPG, PNG ou WEBP;
- escolher a foto principal;
- armazenar as fotos diretamente no PostgreSQL;
- acompanhar pedidos de avaliação e anúncio;
- alterar status dos contatos;
- editar nome profissional, CRECI, CNAI, WhatsApp, e-mail e região;
- editar textos da página inicial, catálogo, serviços, sobre e contato;
- alterar a conta e a senha do administrador.

As senhas são armazenadas somente como hash bcrypt. As sessões do painel ficam no PostgreSQL.

## Variáveis de ambiente

```env
PORT=3000
NODE_ENV=production

PGHOST=host-interno-do-postgres
PGPORT=5432
PGUSER=postgres
PGPASSWORD=sua_senha
PGDATABASE=corretora_imoveis

SESSION_SECRET=uma-chave-longa-e-aleatoria
```

Em produção, configure `SESSION_SECRET` com um valor aleatório longo. Por exemplo, no terminal Linux:

```bash
openssl rand -hex 48
```

## Preparar ou atualizar o banco

Depois do deploy:

```bash
npm run db:setup
```

O comando pode ser executado sobre o banco já existente. O `schema.sql` usa `IF NOT EXISTS`/`ADD COLUMN IF NOT EXISTS` e o seed não sobrescreve configurações já personalizadas.

## Criar o primeiro administrador

Adicione temporariamente estas variáveis ao container:

```env
ADMIN_NAME=Administrador
ADMIN_EMAIL=seu-email@exemplo.com
ADMIN_PASSWORD=uma-senha-forte-com-10-ou-mais-caracteres
```

Depois execute:

```bash
npm run admin:create
```

O comando cria o usuário ou redefine a senha caso o e-mail já exista. Depois de criar o usuário, remova `ADMIN_PASSWORD` das variáveis da Coolify e faça um novo deploy.

Acesse:

```text
/admin/login
```

## Coolify

Configuração da aplicação:

```text
Build strategy: Railpack
Site type: Dynamic
Base directory: /site-corretora-ejs-mvc
Exposed port: 3000
Start command: npm start
```

Variáveis de PostgreSQL e `SESSION_SECRET` devem ficar disponíveis em Runtime. Credenciais do banco não precisam estar disponíveis em Build time.

Após atualizar o repositório:

1. Redeploy da aplicação.
2. Abra o terminal do container.
3. Execute `npm run db:setup`.
4. Crie/atualize o admin com `npm run admin:create` se necessário.
5. Faça Restart/Redeploy.
6. Acesse `/admin/login`.
