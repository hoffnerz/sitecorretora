INSERT INTO configuracao_site (id, nome_profissional, creci, cnai, whatsapp, email, regiao_atuacao)
VALUES (1, 'Corretora de Imóveis', '14.611', '51.904', NULL, NULL, 'Mato Grosso do Sul')
ON CONFLICT (id) DO UPDATE SET
    nome_profissional = EXCLUDED.nome_profissional,
    creci = EXCLUDED.creci,
    cnai = EXCLUDED.cnai,
    regiao_atuacao = EXCLUDED.regiao_atuacao,
    atualizado_em = NOW();

INSERT INTO imoveis (
    codigo, finalidade, tipo, titulo, localizacao, preco_texto,
    quartos, banheiros, vagas, area_texto, imagem, imagem_posicao,
    demonstracao, destaque, ordem
) VALUES
(
    'D-101', 'venda', 'Casa', 'Casa contemporânea com ambientes integrados',
    'Campo Grande · bairro a confirmar', 'R$ 1.250.000',
    3, 4, 2, '220 m²', '/images/imoveis-demo.jpg', 'left center', TRUE, TRUE, 1
),
(
    'D-202', 'aluguel', 'Apartamento', 'Apartamento iluminado e pronto para morar',
    'Campo Grande · região a confirmar', 'R$ 3.200/mês',
    2, 2, 1, '92 m²', '/images/imoveis-demo.jpg', 'center center', TRUE, TRUE, 2
),
(
    'D-303', 'venda', 'Apartamento', 'Apartamento em edifício com área arborizada',
    'Campo Grande · bairro a confirmar', 'Valor sob consulta',
    3, 3, 2, '148 m²', '/images/imoveis-demo.jpg', 'right center', TRUE, TRUE, 3
)
ON CONFLICT (codigo) DO UPDATE SET
    finalidade = EXCLUDED.finalidade,
    tipo = EXCLUDED.tipo,
    titulo = EXCLUDED.titulo,
    localizacao = EXCLUDED.localizacao,
    preco_texto = EXCLUDED.preco_texto,
    quartos = EXCLUDED.quartos,
    banheiros = EXCLUDED.banheiros,
    vagas = EXCLUDED.vagas,
    area_texto = EXCLUDED.area_texto,
    imagem = EXCLUDED.imagem,
    imagem_posicao = EXCLUDED.imagem_posicao,
    demonstracao = EXCLUDED.demonstracao,
    destaque = EXCLUDED.destaque,
    ordem = EXCLUDED.ordem,
    ativo = TRUE,
    atualizado_em = NOW();

DELETE FROM imovel_caracteristicas
WHERE imovel_id IN (SELECT id FROM imoveis WHERE codigo IN ('D-101', 'D-202', 'D-303'));

INSERT INTO imovel_caracteristicas (imovel_id, nome, ordem)
SELECT imoveis.id, dados.caracteristica, dados.ordem
FROM (
    VALUES
      ('D-101', 'Suíte', 1),
      ('D-101', 'Área gourmet', 2),
      ('D-101', 'Jardim', 3),
      ('D-101', 'Ambientes integrados', 4),
      ('D-202', 'Varanda', 1),
      ('D-202', 'Sala integrada', 2),
      ('D-202', 'Elevador', 3),
      ('D-202', 'Armários', 4),
      ('D-303', 'Sacada', 1),
      ('D-303', 'Condomínio', 2),
      ('D-303', 'Paisagismo', 3),
      ('D-303', 'Portaria', 4)
) AS dados(codigo, caracteristica, ordem)
JOIN imoveis ON imoveis.codigo = dados.codigo;
