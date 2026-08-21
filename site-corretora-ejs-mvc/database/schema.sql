CREATE TABLE IF NOT EXISTS configuracao_site (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    nome_profissional VARCHAR(120) NOT NULL,
    creci VARCHAR(30) NOT NULL,
    cnai VARCHAR(30) NOT NULL,
    whatsapp VARCHAR(20),
    email VARCHAR(160),
    regiao_atuacao VARCHAR(120) NOT NULL DEFAULT 'Mato Grosso do Sul',
    foto_profissional VARCHAR(500),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE configuracao_site
    ADD COLUMN IF NOT EXISTS foto_profissional VARCHAR(500);

CREATE TABLE IF NOT EXISTS conteudo_site (
    chave VARCHAR(120) PRIMARY KEY,
    valor TEXT NOT NULL DEFAULT '',
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS imoveis (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    finalidade VARCHAR(20) NOT NULL CHECK (finalidade IN ('venda', 'aluguel')),
    tipo VARCHAR(60) NOT NULL,
    titulo VARCHAR(180) NOT NULL,
    descricao TEXT,
    localizacao VARCHAR(180) NOT NULL,
    preco_texto VARCHAR(80) NOT NULL,
    quartos INTEGER NOT NULL DEFAULT 0 CHECK (quartos >= 0),
    banheiros INTEGER NOT NULL DEFAULT 0 CHECK (banheiros >= 0),
    vagas INTEGER NOT NULL DEFAULT 0 CHECK (vagas >= 0),
    area_texto VARCHAR(50) NOT NULL,
    imagem VARCHAR(500),
    imagem_posicao VARCHAR(40) NOT NULL DEFAULT 'center center',
    destaque BOOLEAN NOT NULL DEFAULT FALSE,
    ordem INTEGER NOT NULL DEFAULT 0,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE imoveis
    ADD COLUMN IF NOT EXISTS descricao TEXT;

ALTER TABLE imoveis
    ALTER COLUMN imagem TYPE VARCHAR(500);

ALTER TABLE imoveis
    ALTER COLUMN imagem DROP DEFAULT;

ALTER TABLE imoveis
    ALTER COLUMN imagem DROP NOT NULL;

UPDATE imoveis
SET imagem = NULL
WHERE imagem = '/images/imoveis-demo.jpg';

ALTER TABLE imoveis
    DROP COLUMN IF EXISTS demonstracao;

CREATE TABLE IF NOT EXISTS imovel_caracteristicas (
    id BIGSERIAL PRIMARY KEY,
    imovel_id BIGINT NOT NULL REFERENCES imoveis(id) ON DELETE CASCADE,
    nome VARCHAR(100) NOT NULL,
    ordem INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS imovel_imagens (
    id BIGSERIAL PRIMARY KEY,
    imovel_id BIGINT NOT NULL REFERENCES imoveis(id) ON DELETE CASCADE,
    dados BYTEA NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    nome_arquivo VARCHAR(255),
    alt_texto VARCHAR(180),
    ordem INTEGER NOT NULL DEFAULT 0,
    principal BOOLEAN NOT NULL DEFAULT FALSE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
    id BIGSERIAL PRIMARY KEY,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('avaliacao', 'anuncio')),
    nome VARCHAR(120) NOT NULL,
    whatsapp VARCHAR(30) NOT NULL,
    localizacao VARCHAR(180),
    tipo_imovel VARCHAR(60),
    finalidade VARCHAR(80),
    area_aproximada VARCHAR(60),
    faixa_preco VARCHAR(100),
    caracteristicas TEXT,
    observacoes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'novo',
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_usuarios (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    ultimo_login_em TIMESTAMPTZ,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_imoveis_finalidade ON imoveis(finalidade) WHERE ativo = TRUE;
CREATE INDEX IF NOT EXISTS idx_imoveis_tipo ON imoveis(LOWER(tipo)) WHERE ativo = TRUE;
CREATE INDEX IF NOT EXISTS idx_imovel_imagens_imovel ON imovel_imagens(imovel_id, principal DESC, ordem ASC, id ASC);
CREATE INDEX IF NOT EXISTS idx_leads_criado_em ON leads(criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
