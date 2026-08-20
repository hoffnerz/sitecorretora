const pool = require('../db');

function normalizarCaracteristicas(texto) {
    return String(texto || '')
        .split(/\r?\n|,/)
        .map(item => item.trim())
        .filter(Boolean)
        .slice(0, 30);
}

function normalizarDados(body) {
    return {
        codigo: String(body.codigo || '').trim(),
        finalidade: body.finalidade === 'aluguel' ? 'aluguel' : 'venda',
        tipo: String(body.tipo || '').trim(),
        titulo: String(body.titulo || '').trim(),
        descricao: String(body.descricao || '').trim(),
        localizacao: String(body.localizacao || '').trim(),
        preco_texto: String(body.preco_texto || '').trim(),
        quartos: Math.max(0, Number.parseInt(body.quartos, 10) || 0),
        banheiros: Math.max(0, Number.parseInt(body.banheiros, 10) || 0),
        vagas: Math.max(0, Number.parseInt(body.vagas, 10) || 0),
        area_texto: String(body.area_texto || '').trim(),
        imagem: String(body.imagem || '').trim() || '/images/imoveis-demo.jpg',
        imagem_posicao: String(body.imagem_posicao || 'center center').trim() || 'center center',
        demonstracao: body.demonstracao === 'on' || body.demonstracao === 'true' || body.demonstracao === '1',
        destaque: body.destaque === 'on' || body.destaque === 'true' || body.destaque === '1',
        ativo: body.ativo === 'on' || body.ativo === 'true' || body.ativo === '1',
        ordem: Number.parseInt(body.ordem, 10) || 0,
        caracteristicas: normalizarCaracteristicas(body.caracteristicas)
    };
}

function validar(dados) {
    const erros = [];
    if (!dados.codigo) erros.push('Informe o código do imóvel.');
    if (!dados.tipo) erros.push('Informe o tipo do imóvel.');
    if (!dados.titulo) erros.push('Informe o título do imóvel.');
    if (!dados.localizacao) erros.push('Informe a localização.');
    if (!dados.preco_texto) erros.push('Informe o valor ou texto de preço.');
    if (!dados.area_texto) erros.push('Informe a área.');
    return erros;
}

async function listarTodos() {
    const result = await pool.query(`
        SELECT i.*,
               COALESCE((SELECT COUNT(*)::int FROM imovel_imagens ii WHERE ii.imovel_id = i.id), 0) AS total_imagens
        FROM imoveis i
        ORDER BY i.ativo DESC, i.destaque DESC, i.ordem ASC, i.id DESC
    `);
    return result.rows;
}

async function buscarPorId(id) {
    const result = await pool.query('SELECT * FROM imoveis WHERE id = $1 LIMIT 1', [id]);
    const imovel = result.rows[0];
    if (!imovel) return null;

    const [caracteristicas, imagens] = await Promise.all([
        pool.query(`
            SELECT nome, ordem
            FROM imovel_caracteristicas
            WHERE imovel_id = $1
            ORDER BY ordem ASC, id ASC
        `, [id]),
        pool.query(`
            SELECT id, nome_arquivo, alt_texto, principal, ordem, mime_type
            FROM imovel_imagens
            WHERE imovel_id = $1
            ORDER BY principal DESC, ordem ASC, id ASC
        `, [id])
    ]);

    imovel.caracteristicas = caracteristicas.rows.map(item => item.nome);
    imovel.imagens = imagens.rows.map(item => ({ ...item, url: `/media/imoveis/${item.id}` }));
    return imovel;
}

async function inserirCaracteristicas(client, imovelId, caracteristicas) {
    for (let index = 0; index < caracteristicas.length; index += 1) {
        await client.query(`
            INSERT INTO imovel_caracteristicas (imovel_id, nome, ordem)
            VALUES ($1, $2, $3)
        `, [imovelId, caracteristicas[index], index + 1]);
    }
}

async function inserirImagens(client, imovelId, arquivos, temImagemPrincipal = false) {
    if (!arquivos || !arquivos.length) return;

    const ordemResult = await client.query(`
        SELECT COALESCE(MAX(ordem), 0)::int AS max_ordem
        FROM imovel_imagens
        WHERE imovel_id = $1
    `, [imovelId]);

    const ordemBase = ordemResult.rows[0].max_ordem || 0;

    for (let index = 0; index < arquivos.length; index += 1) {
        const arquivo = arquivos[index];
        const principal = !temImagemPrincipal && index === 0;
        await client.query(`
            INSERT INTO imovel_imagens (
                imovel_id, dados, mime_type, nome_arquivo, alt_texto, ordem, principal
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [
            imovelId,
            arquivo.buffer,
            arquivo.mimetype,
            arquivo.originalname,
            null,
            ordemBase + index + 1,
            principal
        ]);
    }
}

async function criar(body, arquivos = []) {
    const dados = normalizarDados(body);
    const erros = validar(dados);
    if (erros.length) {
        const err = new Error(erros.join(' '));
        err.validationErrors = erros;
        throw err;
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await client.query(`
            INSERT INTO imoveis (
                codigo, finalidade, tipo, titulo, descricao, localizacao, preco_texto,
                quartos, banheiros, vagas, area_texto, imagem, imagem_posicao,
                demonstracao, destaque, ordem, ativo, atualizado_em
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7,
                $8, $9, $10, $11, $12, $13,
                $14, $15, $16, $17, NOW()
            ) RETURNING *
        `, [
            dados.codigo, dados.finalidade, dados.tipo, dados.titulo, dados.descricao || null,
            dados.localizacao, dados.preco_texto, dados.quartos, dados.banheiros,
            dados.vagas, dados.area_texto, dados.imagem, dados.imagem_posicao,
            dados.demonstracao, dados.destaque, dados.ordem, dados.ativo
        ]);

        const imovel = result.rows[0];
        await inserirCaracteristicas(client, imovel.id, dados.caracteristicas);
        await inserirImagens(client, imovel.id, arquivos, false);
        await client.query('COMMIT');
        return imovel;
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23505') {
            err.message = 'Já existe um imóvel com esse código.';
        }
        throw err;
    } finally {
        client.release();
    }
}

async function atualizar(id, body, arquivos = []) {
    const dados = normalizarDados(body);
    const erros = validar(dados);
    if (erros.length) {
        const err = new Error(erros.join(' '));
        err.validationErrors = erros;
        throw err;
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await client.query(`
            UPDATE imoveis SET
                codigo = $1,
                finalidade = $2,
                tipo = $3,
                titulo = $4,
                descricao = $5,
                localizacao = $6,
                preco_texto = $7,
                quartos = $8,
                banheiros = $9,
                vagas = $10,
                area_texto = $11,
                imagem = $12,
                imagem_posicao = $13,
                demonstracao = $14,
                destaque = $15,
                ordem = $16,
                ativo = $17,
                atualizado_em = NOW()
            WHERE id = $18
            RETURNING *
        `, [
            dados.codigo, dados.finalidade, dados.tipo, dados.titulo, dados.descricao || null,
            dados.localizacao, dados.preco_texto, dados.quartos, dados.banheiros,
            dados.vagas, dados.area_texto, dados.imagem, dados.imagem_posicao,
            dados.demonstracao, dados.destaque, dados.ordem, dados.ativo, id
        ]);

        if (!result.rowCount) {
            throw new Error('Imóvel não encontrado.');
        }

        await client.query('DELETE FROM imovel_caracteristicas WHERE imovel_id = $1', [id]);
        await inserirCaracteristicas(client, id, dados.caracteristicas);

        const principalResult = await client.query(`
            SELECT EXISTS(
                SELECT 1 FROM imovel_imagens WHERE imovel_id = $1 AND principal = TRUE
            ) AS existe
        `, [id]);
        await inserirImagens(client, id, arquivos, principalResult.rows[0].existe);

        await client.query('COMMIT');
        return result.rows[0];
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23505') {
            err.message = 'Já existe um imóvel com esse código.';
        }
        throw err;
    } finally {
        client.release();
    }
}

async function excluir(id) {
    const result = await pool.query('DELETE FROM imoveis WHERE id = $1 RETURNING id', [id]);
    return result.rows[0] || null;
}

async function excluirImagem(imovelId, imagemId) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const removida = await client.query(`
            DELETE FROM imovel_imagens
            WHERE id = $1 AND imovel_id = $2
            RETURNING id, principal
        `, [imagemId, imovelId]);

        if (!removida.rowCount) {
            await client.query('ROLLBACK');
            return false;
        }

        if (removida.rows[0].principal) {
            await client.query(`
                UPDATE imovel_imagens
                SET principal = TRUE
                WHERE id = (
                    SELECT id FROM imovel_imagens
                    WHERE imovel_id = $1
                    ORDER BY ordem ASC, id ASC
                    LIMIT 1
                )
            `, [imovelId]);
        }

        await client.query('COMMIT');
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

async function definirImagemPrincipal(imovelId, imagemId) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const existe = await client.query(`
            SELECT 1 FROM imovel_imagens WHERE id = $1 AND imovel_id = $2
        `, [imagemId, imovelId]);
        if (!existe.rowCount) throw new Error('Imagem não encontrada.');

        await client.query('UPDATE imovel_imagens SET principal = FALSE WHERE imovel_id = $1', [imovelId]);
        await client.query('UPDATE imovel_imagens SET principal = TRUE WHERE id = $1', [imagemId]);
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

module.exports = {
    listarTodos,
    buscarPorId,
    criar,
    atualizar,
    excluir,
    excluirImagem,
    definirImagemPrincipal,
    normalizarDados,
    validar
};
