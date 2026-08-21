INSERT INTO configuracao_site (id, nome_profissional, creci, cnai, whatsapp, email, regiao_atuacao)
VALUES (1, 'Monique Bento', '14.611', '51.974', '5567992215029', 'monique_bento_@hotmail.com', 'Mato Grosso do Sul')
ON CONFLICT (id) DO NOTHING;

UPDATE configuracao_site SET whatsapp = '5567992215029', atualizado_em = NOW()
WHERE id = 1;

UPDATE configuracao_site SET nome_profissional = 'Monique Bento', atualizado_em = NOW()
WHERE id = 1 AND nome_profissional = 'Corretora de Imóveis';

UPDATE configuracao_site SET cnai = '51.974', atualizado_em = NOW()
WHERE id = 1 AND REPLACE(cnai, '.', '') = '51904';

UPDATE configuracao_site SET email = 'monique_bento_@hotmail.com', atualizado_em = NOW()
WHERE id = 1 AND COALESCE(TRIM(email), '') = '';

INSERT INTO conteudo_site (chave, valor) VALUES
('home.hero_eyebrow', 'Imóveis urbanos e rurais em Mato Grosso do Sul'),
('home.hero_titulo', 'Seu imóvel envolve uma decisão importante.'),
('home.hero_destaque', 'Faça com orientação.'),
('home.hero_descricao', 'Atendimento personalizado para comprar, alugar, anunciar ou avaliar imóveis urbanos e rurais.'),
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
('catalogo.intro', 'Explore os imóveis urbanos e rurais disponíveis e use os filtros para encontrar opções de venda ou aluguel.'),
('servicos.eyebrow', 'Como posso ajudar?'),
('servicos.titulo', 'Um atendimento para cada momento.'),
('servicos.intro', 'Escolha por onde quer começar. Cada caminho leva a um contato simples, claro e direto com a corretora.'),
('servico.1.titulo', 'Comprar um imóvel'),
('servico.1.descricao', 'Encontre imóveis urbanos e rurais alinhados ao seu momento, à sua rotina e aos seus planos.'),
('servico.1.link_texto', 'Ver imóveis à venda'),
('servico.1.link_url', '/imoveis?finalidade=venda'),
('servico.2.titulo', 'Alugar um imóvel'),
('servico.2.descricao', 'Consulte imóveis disponíveis para locação com informações claras e atendimento direto.'),
('servico.2.link_texto', 'Ver imóveis para alugar'),
('servico.2.link_url', '/imoveis?finalidade=aluguel'),
('servico.3.titulo', 'Anunciar meu imóvel'),
('servico.3.descricao', 'Apresente seu imóvel urbano ou rural para venda ou locação e receba atendimento personalizado.'),
('servico.3.link_texto', 'Quero anunciar'),
('servico.3.link_url', '/anunciar'),
('servico.4.titulo', 'Avaliar meu imóvel'),
('servico.4.descricao', 'Solicite uma avaliação profissional de imóveis urbanos ou rurais, conforme suas características e finalidade.'),
('servico.4.link_texto', 'Quero avaliar'),
('servico.4.link_url', '/avaliacao'),
('sobre.eyebrow', 'Sobre a corretora'),
('sobre.titulo', 'Meu trabalho começa ouvindo.'),
('sobre.lead', 'Entendo o momento, as prioridades e os planos de cada pessoa para encontrar caminhos possíveis — seja para comprar, alugar, anunciar ou avaliar imóveis urbanos e rurais.'),
('sobre.texto', 'Bacharel em Direito e correspondente jurídica, atuo como corretora e avaliadora de imóveis com atendimento atento, responsável e personalizado. Cada negociação e cada avaliação recebe uma análise própria, respeitando as características do imóvel e as necessidades do cliente.'),
('contato.eyebrow', 'Vamos conversar?'),
('contato.titulo', 'Seu próximo passo pode começar com uma mensagem.'),
('contato.intro', 'Escolha o assunto para iniciar uma conversa já identificada.')
ON CONFLICT (chave) DO NOTHING;

UPDATE conteudo_site SET valor = 'Imóveis urbanos e rurais em Mato Grosso do Sul', atualizado_em = NOW()
WHERE chave = 'home.hero_eyebrow' AND valor = 'Atendimento próximo em Mato Grosso do Sul';

UPDATE conteudo_site SET valor = 'Atendimento personalizado para comprar, alugar, anunciar ou avaliar imóveis urbanos e rurais.', atualizado_em = NOW()
WHERE chave = 'home.hero_descricao' AND valor = 'Atendimento personalizado para comprar, alugar, anunciar ou entender melhor o valor do seu imóvel.';

UPDATE conteudo_site SET valor = 'Explore os imóveis urbanos e rurais disponíveis e use os filtros para encontrar opções de venda ou aluguel.', atualizado_em = NOW()
WHERE chave = 'catalogo.intro' AND valor = 'Explore os imóveis disponíveis e use os filtros para encontrar opções de venda ou aluguel.';

UPDATE conteudo_site SET valor = 'Encontre imóveis urbanos e rurais alinhados ao seu momento, à sua rotina e aos seus planos.', atualizado_em = NOW()
WHERE chave = 'servico.1.descricao' AND valor = 'Conte o que procura e encontre opções alinhadas ao seu momento, à sua rotina e aos seus planos.';

UPDATE conteudo_site SET valor = 'Apresente seu imóvel urbano ou rural para venda ou locação e receba atendimento personalizado.', atualizado_em = NOW()
WHERE chave = 'servico.3.descricao' AND valor = 'Apresente seu imóvel para venda ou locação e entenda como funciona o atendimento.';

UPDATE conteudo_site SET valor = 'Solicite uma avaliação profissional de imóveis urbanos ou rurais, conforme suas características e finalidade.', atualizado_em = NOW()
WHERE chave = 'servico.4.descricao' AND valor = 'Solicite uma análise profissional considerando localização, características e finalidade.';

UPDATE conteudo_site SET valor = 'Entendo o momento, as prioridades e os planos de cada pessoa para encontrar caminhos possíveis — seja para comprar, alugar, anunciar ou avaliar imóveis urbanos e rurais.', atualizado_em = NOW()
WHERE chave = 'sobre.lead' AND valor = 'Entendo o momento, as prioridades e os planos de cada pessoa para encontrar caminhos possíveis — seja para comprar, alugar, anunciar ou avaliar um imóvel.';

UPDATE conteudo_site SET valor = 'Bacharel em Direito e correspondente jurídica, atuo como corretora e avaliadora de imóveis com atendimento atento, responsável e personalizado. Cada negociação e cada avaliação recebe uma análise própria, respeitando as características do imóvel e as necessidades do cliente.', atualizado_em = NOW()
WHERE chave = 'sobre.texto' AND valor ILIKE '%advogad%';

DELETE FROM imoveis
WHERE codigo IN ('D-101', 'D-202', 'D-303');
