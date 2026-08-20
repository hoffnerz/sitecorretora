# Site da Corretora — MVC com EJS e PostgreSQL

Este projeto foi reorganizado seguindo o mesmo padrão estrutural usado no repositório `hoffnerz/sitenuartestehomolog`: Node.js + Express, views EJS, rotas separadas, controllers e PostgreSQL com `pg`.

## Estrutura

```text
site-corretora-ejs-mvc/
├── app.js
├── db.js
├── controllers/
├── routes/
├── views/
│   ├── header.ejs
│   ├── footer.ejs
│   └── ... páginas
├── public/
│   ├── styles.css
│   ├── scripts.js
│   └── images/
└── database/
    ├── schema.sql
    ├── seed.sql
    └── setup.js
```

## Rotas públicas

- `/` — Início
- `/imoveis` — Catálogo com filtros
- `/imoveis/:codigo` — Página individual do imóvel
- `/servicos` — Serviços
- `/avaliacao` — Avaliação de imóveis
- `/anunciar` — Anunciar imóvel
- `/sobre` — Sobre a corretora
- `/contato` — Contato

Os formulários de `/avaliacao` e `/anunciar` usam `POST`, registram o lead no PostgreSQL e depois encaminham a conversa para o WhatsApp.

## Instalação

```bash
npm install
```

Configure as variáveis de ambiente. Você pode exportá-las no terminal ou configurar pelo painel do servidor/Coolify usando os mesmos nomes de `.env.example`.

```env
PORT=3000
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=sua_senha_do_postgres
PGDATABASE=corretora_imoveis
```

## Preparar o banco

Automático:

```bash
npm run db:setup
```

Ou pelo pgAdmin: crie `corretora_imoveis`, execute `database/schema.sql` e depois `database/seed.sql`.

Para definir o WhatsApp profissional:

```sql
UPDATE configuracao_site
SET whatsapp = '5567SEUNUMERO'
WHERE id = 1;
```

## Executar

```bash
npm run dev
```

ou

```bash
npm start
```

A aplicação usa `app.js` como entrada, igual ao padrão do projeto NuAR.
