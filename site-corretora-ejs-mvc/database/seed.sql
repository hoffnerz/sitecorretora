INSERT INTO configuracao_site (id, nome_profissional, creci, cnai, whatsapp, email, regiao_atuacao)
VALUES (1, 'Corretora de Imóveis', '14.611', '51.904', NULL, NULL, 'Mato Grosso do Sul')
ON CONFLICT (id) DO NOTHING;

INSERT INTO conteudo_site (chave, valor) VALUES
('home.hero_eyebrow', 'Atendimento próximo em Mato Grosso do Sul'),
('home.hero_titulo', 'Seu imóvel envolve uma decisão importante.'),
('home.hero_destaque', 'Faça com orientação.'),
('home.hero_descricao', 'Atendimento personalizado para comprar, alugar, anunciar ou entender melhor o valor do seu imóvel.'),
('home.hero_nota_rotulo', 'Atendimento direto'),
('home.hero_nota_texto', 'Da primeira conversa à decisão'),
('home.servicos_eyebrow', 'Como posso ajudar?'),
('home.servicos_titulo', 'Um atendimento para cada momento.'),
('home.servicos_intro', 'Escolha por onde quer começar. Cada caminho leva a um contato simples, claro e direto com a corretora.'),
('home.catalogo_eyebrow', 'Seleção de imóveis'),
('home.catalogo_titulo', 'Conheça algumas possibilidades.'),
('home.catalogo_intro', 'Veja alguns imóveis em destaque e acesse o catálogo completo para conhecer as opções disponíveis.'),
('catalogo.eyebrow', 'Seleção de imóveis'),
('catalogo.titulo', 'Conheça algumas possibilidades.'),
('catalogo.intro', 'Explore os imóveis disponíveis e use os filtros para encontrar opções de venda ou aluguel.'),
('servicos.eyebrow', 'Como posso ajudar?'),
('servicos.titulo', 'Um atendimento para cada momento.'),
('servicos.intro', 'Escolha por onde quer começar. Cada caminho leva a um contato simples, claro e direto com a corretora.'),
('servico.1.titulo', 'Comprar um imóvel'),
('servico.1.descricao', 'Conte o que procura e encontre opções alinhadas ao seu momento, à sua rotina e aos seus planos.'),
('servico.1.link_texto', 'Ver imóveis à venda'),
('servico.1.link_url', '/imoveis?finalidade=venda'),
('servico.2.titulo', 'Alugar um imóvel'),
('servico.2.descricao', 'Consulte imóveis disponíveis para locação com informações claras e atendimento direto.'),
('servico.2.link_texto', 'Ver imóveis para alugar'),
('servico.2.link_url', '/imoveis?finalidade=aluguel'),
('servico.3.titulo', 'Anunciar meu imóvel'),
('servico.3.descricao', 'Apresente seu imóvel para venda ou locação e entenda como funciona o atendimento.'),
('servico.3.link_texto', 'Quero anunciar'),
('servico.3.link_url', '/anunciar'),
('servico.4.titulo', 'Avaliar meu imóvel'),
('servico.4.descricao', 'Solicite uma análise profissional considerando localização, características e finalidade.'),
('servico.4.link_texto', 'Quero avaliar'),
('servico.4.link_url', '/avaliacao'),
('sobre.eyebrow', 'Sobre a corretora'),
('sobre.titulo', 'Meu trabalho começa ouvindo.'),
('sobre.lead', 'Entendo o momento, as prioridades e os planos de cada pessoa para encontrar caminhos possíveis — seja para comprar, alugar, anunciar ou avaliar um imóvel.'),
('sobre.texto', 'A experiência como corretora, avaliadora de imóveis e advogada contribui para um atendimento atento e responsável. Cada negociação e cada avaliação, porém, exige análise própria e orientação adequada ao caso.'),
('contato.eyebrow', 'Vamos conversar?'),
('contato.titulo', 'Seu próximo passo pode começar com uma mensagem.'),
('contato.intro', 'Escolha o assunto para iniciar uma conversa já identificada.')
ON CONFLICT (chave) DO NOTHING;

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
ON CONFLICT (codigo) DO NOTHING;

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
JOIN imoveis ON imoveis.codigo = dados.codigo
WHERE NOT EXISTS (
    SELECT 1
    FROM imovel_caracteristicas c
    WHERE c.imovel_id = imoveis.id AND c.nome = dados.caracteristica
);
