-- =====================================================================
-- Biblioteca virtual - populacao de dados de exemplo (PostgreSQL)
-- Execute DEPOIS de biblioteca_criacao_postgres.sql, em um banco vazio:
--   psql -U postgres -d biblioteca -v ON_ERROR_STOP=1 -f biblioteca_populacao_postgres.sql
--
-- Conteudo: 30 usuarios, 16 editoras, 39 autores, 15 categorias,
-- 50 livros e 60 emprestimos (29 devolvidos, 22 no prazo, 9 em atraso).
--
-- Todos os usuarios usam a senha de teste: senha123
-- (o campo senha_hash guarda o hash BCrypt, que a API valida com bcrypt).
-- Perfis: admin@biblioteca.com = superadmin; helena.prado@email.com = admin; demais = leitor.
-- Uso apenas para desenvolvimento e apresentacao. Nao use em producao.
--
-- Datas relativas a CURRENT_DATE: sempre ha emprestimos no prazo, em atraso e
-- devolvidos, qualquer que seja o dia da execucao.
--
-- IMPORTANTE: os ids sao informados manualmente. Por isso, no final, as sequencias
-- de auto incremento sao reajustadas (setval). Sem isso, o primeiro cadastro feito
-- pela aplicacao tentaria usar o id 1 e falharia por chave duplicada.
-- =====================================================================

SET client_encoding = 'UTF8';

-- Para repopular um banco que ja tem dados, descomente a linha abaixo (APAGA TUDO):
-- TRUNCATE TABLE emprestimo, livro_autor, livro_categoria, livro, autor, categoria, editora, usuario RESTART IDENTITY;

BEGIN;

-- ---------------------------------------------------------------------
-- Editoras (Editora Aurora sem livros: a cardinalidade permite 0)
-- ---------------------------------------------------------------------
INSERT INTO editora (id_editora, nome) VALUES
  (1, 'Companhia das Letras'),
  (2, 'Rocco'),
  (3, 'Record'),
  (4, 'Pearson'),
  (5, 'Houghton Mifflin Harcourt'),
  (6, 'JBC'),
  (7, 'Aleph'),
  (8, 'HarperCollins Brasil'),
  (9, 'Editora Aurora'),
  (10, 'Alta Books'),
  (11, 'Bookman'),
  (12, 'Novatec'),
  (13, 'Elsevier'),
  (14, 'Globo Livros'),
  (15, 'Martin Claret'),
  (16, 'Agir');

-- ---------------------------------------------------------------------
-- Autores
-- ---------------------------------------------------------------------
INSERT INTO autor (id_autor, nome) VALUES
  (1, 'Machado de Assis'),
  (2, 'Clarice Lispector'),
  (3, 'George Orwell'),
  (4, 'J. K. Rowling'),
  (5, 'J. R. R. Tolkien'),
  (6, 'Robert C. Martin'),
  (7, 'Ramez Elmasri'),
  (8, 'Shamkant B. Navathe'),
  (9, 'Katsuhiro Otomo'),
  (10, 'Isaac Asimov'),
  (11, 'Agatha Christie'),
  (12, 'Graciliano Ramos'),
  (13, 'Jorge Amado'),
  (14, 'Paulo Coelho'),
  (15, 'Carlos Drummond de Andrade'),
  (16, 'Andrew Hunt'),
  (17, 'David Thomas'),
  (18, 'Martin Fowler'),
  (19, 'Erich Gamma'),
  (20, 'Richard Helm'),
  (21, 'Ralph Johnson'),
  (22, 'John Vlissides'),
  (23, 'Thomas H. Cormen'),
  (24, 'Charles E. Leiserson'),
  (25, 'Ronald L. Rivest'),
  (26, 'Clifford Stein'),
  (27, 'Abraham Silberschatz'),
  (28, 'Henry F. Korth'),
  (29, 'S. Sudarshan'),
  (30, 'C. J. Date'),
  (31, 'Carlos Alberto Heuser'),
  (32, 'Frank Herbert'),
  (33, 'William Gibson'),
  (34, 'Ray Bradbury'),
  (35, 'Aldous Huxley'),
  (36, 'João Guimarães Rosa'),
  (37, 'Aluísio Azevedo'),
  (38, 'José de Alencar'),
  (39, 'Antoine de Saint-Exupéry');

-- ---------------------------------------------------------------------
-- Categorias (História sem livros)
-- ---------------------------------------------------------------------
INSERT INTO categoria (id_categoria, nome) VALUES
  (1, 'Romance'),
  (2, 'Clássicos'),
  (3, 'Ficção Científica'),
  (4, 'Fantasia'),
  (5, 'Distopia'),
  (6, 'Mistério'),
  (7, 'Tecnologia'),
  (8, 'Banco de Dados'),
  (9, 'Infantojuvenil'),
  (10, 'Mangá'),
  (11, 'Poesia'),
  (12, 'História'),
  (13, 'Contos'),
  (14, 'Engenharia de Software'),
  (15, 'Algoritmos');

-- ---------------------------------------------------------------------
-- Usuarios (senha de todos: senha123)
-- ---------------------------------------------------------------------
INSERT INTO usuario (id_usuario, nome, email, senha_hash, perfil, data_cadastro) VALUES
  (1, 'Administrador', 'admin@biblioteca.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'superadmin', CURRENT_DATE - 401),
  (2, 'Ana Souza', 'ana.souza@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 381),
  (3, 'Bruno Lima', 'bruno.lima@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 373),
  (4, 'Carla Mendes', 'carla.mendes@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 366),
  (5, 'Diego Alves', 'diego.alves@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 351),
  (6, 'Elisa Ramos', 'elisa.ramos@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 342),
  (7, 'Felipe Costa', 'felipe.costa@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 331),
  (8, 'Gabriela Nunes', 'gabriela.nunes@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 11),
  (9, 'Helena Prado', 'helena.prado@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'admin', CURRENT_DATE - 321),
  (10, 'Igor Martins', 'igor.martins@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 311),
  (11, 'Juliana Rocha', 'juliana.rocha@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 301),
  (12, 'Kaique Barbosa', 'kaique.barbosa@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 292),
  (13, 'Larissa Teixeira', 'larissa.teixeira@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 281),
  (14, 'Marcelo Duarte', 'marcelo.duarte@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 273),
  (15, 'Natália Freitas', 'natalia.freitas@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 261),
  (16, 'Otávio Pires', 'otavio.pires@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 252),
  (17, 'Patrícia Moraes', 'patricia.moraes@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 241),
  (18, 'Rafael Cardoso', 'rafael.cardoso@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 234),
  (19, 'Sabrina Lopes', 'sabrina.lopes@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 221),
  (20, 'Thiago Nogueira', 'thiago.nogueira@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 213),
  (21, 'Úrsula Farias', 'ursula.farias@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 201),
  (22, 'Vinícius Araújo', 'vinicius.araujo@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 191),
  (23, 'Wesley Cunha', 'wesley.cunha@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 182),
  (24, 'Yasmin Correia', 'yasmin.correia@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 171),
  (25, 'Zeca Monteiro', 'zeca.monteiro@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 161),
  (26, 'Beatriz Sales', 'beatriz.sales@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 151),
  (27, 'Caio Rezende', 'caio.rezende@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 10),
  (28, 'Daniela Vieira', 'daniela.vieira@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 7),
  (29, 'Eduardo Pacheco', 'eduardo.pacheco@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 4),
  (30, 'Fernanda Leal', 'fernanda.leal@email.com', '$2b$10$pSUvu9f7FFTjSAsmDgawN.fHjGLh.EJICGhfFibJGO41is69vbKTq', 'leitor', CURRENT_DATE - 2);

-- ---------------------------------------------------------------------
-- Livros
-- ---------------------------------------------------------------------
INSERT INTO livro (id_livro, titulo, isbn, ano_publicacao, qtd_exemplares, id_editora) VALUES
  (1, 'Dom Casmurro', '9788515881390', 2016, 3, 1),
  (2, 'A Hora da Estrela', '9788598698793', 1998, 2, 2),
  (3, '1984', '9788535914849', 2009, 4, 1),
  (4, 'Harry Potter e a Pedra Filosofal', '9788573091144', 2000, 5, 2),
  (5, 'O Hobbit', '9780547928227', 2012, 2, 5),
  (6, 'Clean Code', '9780132350884', 2008, 2, 4),
  (7, 'Sistemas de Banco de Dados', '9788517075360', 2019, 3, 4),
  (8, 'Akira, vol. 1', '9788545702870', 2016, 1, 6),
  (9, 'Eu, Robô', '9788545568155', 2014, 2, 7),
  (10, 'Assassinato no Expresso do Oriente', '9788518844729', 2019, 2, 8),
  (11, 'Vidas Secas', '9788594055767', 2013, 3, 3),
  (12, 'Capitães da Areia', '9788516987169', 2008, 2, 1),
  (13, 'O Alquimista', '9788589768467', 2017, 2, 2),
  (14, 'Sentimento do Mundo', '9788597880939', 2012, 1, 1),
  (15, 'Fundação', '9788520819678', 2012, 2, 7),
  (16, 'O Senhor dos Anéis: A Sociedade do Anel', '9788527317788', 2019, 3, 8),
  (17, 'Memórias Póstumas de Brás Cubas', '9788549949417', 2014, 3, 1),
  (18, 'Quincas Borba', '9788594110435', 2012, 2, 1),
  (19, 'A Paixão Segundo G.H.', '9788511793642', 2009, 2, 2),
  (20, 'Laços de Família', '9788521110798', 2009, 2, 2),
  (21, 'A Revolução dos Bichos', '9788580256277', 2007, 4, 1),
  (22, 'Harry Potter e a Câmara Secreta', '9788505942513', 2000, 4, 2),
  (23, 'Harry Potter e o Prisioneiro de Azkaban', '9788504696837', 2000, 4, 2),
  (24, 'O Senhor dos Anéis: As Duas Torres', '9788553589258', 2019, 3, 8),
  (25, 'O Senhor dos Anéis: O Retorno do Rei', '9788540025189', 2019, 3, 8),
  (26, 'O Silmarillion', '9788598610078', 2019, 2, 8),
  (27, 'Arquitetura Limpa', '9788542255010', 2019, 2, 10),
  (28, 'O Programador Pragmático', '9788527415231', 2010, 2, 11),
  (29, 'Refatoração', '9788506532690', 2020, 2, 12),
  (30, 'Padrões de Projeto', '9788591012756', 2000, 2, 11),
  (31, 'Algoritmos: Teoria e Prática', '9788594554475', 2012, 3, 13),
  (32, 'Sistema de Banco de Dados', '9788522249343', 2012, 3, 13),
  (33, 'Introdução a Sistemas de Bancos de Dados', '9788519373709', 2004, 2, 13),
  (34, 'Projeto de Banco de Dados', '9788502647572', 2009, 2, 11),
  (35, 'Akira, vol. 2', '9788531685200', 2017, 1, 6),
  (36, 'O Fim da Eternidade', '9788539208227', 2007, 2, 7),
  (37, 'Duna', '9788532179029', 2017, 3, 7),
  (38, 'Neuromancer', '9788531047510', 2016, 2, 7),
  (39, 'Fahrenheit 451', '9788530430191', 2012, 3, 14),
  (40, 'Admirável Mundo Novo', '9788594747884', 2014, 3, 14),
  (41, 'E Não Sobrou Nenhum', '9788509127749', 2014, 2, 14),
  (42, 'O Assassinato de Roger Ackroyd', '9788545028451', 2020, 2, 8),
  (43, 'São Bernardo', '9788592951870', 2012, 2, 3),
  (44, 'Gabriela, Cravo e Canela', '9788593217364', 2012, 2, 1),
  (45, 'Dona Flor e Seus Dois Maridos', '9788518761385', 2008, 2, 1),
  (46, 'A Rosa do Povo', '9788577508341', 2012, 1, 1),
  (47, 'Grande Sertão: Veredas', '9788537349854', 2019, 2, 1),
  (48, 'O Cortiço', '9788573755992', 2012, 3, 15),
  (49, 'Iracema', '9788563345646', 2012, 3, 15),
  (50, 'O Pequeno Príncipe', '9788559491814', 2015, 4, 16);

-- ---------------------------------------------------------------------
-- Livro x Autor (n:n)
-- ---------------------------------------------------------------------
INSERT INTO livro_autor (id_livro, id_autor) VALUES
  (1, 1),  -- Dom Casmurro / Machado de Assis
  (2, 2),  -- A Hora da Estrela / Clarice Lispector
  (3, 3),  -- 1984 / George Orwell
  (4, 4),  -- Harry Potter e a Pedra Filosofal / J. K. Rowling
  (5, 5),  -- O Hobbit / J. R. R. Tolkien
  (6, 6),  -- Clean Code / Robert C. Martin
  (7, 7),  -- Sistemas de Banco de Dados / Ramez Elmasri
  (7, 8),  -- Sistemas de Banco de Dados / Shamkant B. Navathe
  (8, 9),  -- Akira, vol. 1 / Katsuhiro Otomo
  (9, 10),  -- Eu, Robô / Isaac Asimov
  (10, 11),  -- Assassinato no Expresso do Oriente / Agatha Christie
  (11, 12),  -- Vidas Secas / Graciliano Ramos
  (12, 13),  -- Capitães da Areia / Jorge Amado
  (13, 14),  -- O Alquimista / Paulo Coelho
  (14, 15),  -- Sentimento do Mundo / Carlos Drummond de Andrade
  (15, 10),  -- Fundação / Isaac Asimov
  (16, 5),  -- O Senhor dos Anéis: A Sociedade do Anel / J. R. R. Tolkien
  (17, 1),  -- Memórias Póstumas de Brás Cubas / Machado de Assis
  (18, 1),  -- Quincas Borba / Machado de Assis
  (19, 2),  -- A Paixão Segundo G.H. / Clarice Lispector
  (20, 2),  -- Laços de Família / Clarice Lispector
  (21, 3),  -- A Revolução dos Bichos / George Orwell
  (22, 4),  -- Harry Potter e a Câmara Secreta / J. K. Rowling
  (23, 4),  -- Harry Potter e o Prisioneiro de Azkaban / J. K. Rowling
  (24, 5),  -- O Senhor dos Anéis: As Duas Torres / J. R. R. Tolkien
  (25, 5),  -- O Senhor dos Anéis: O Retorno do Rei / J. R. R. Tolkien
  (26, 5),  -- O Silmarillion / J. R. R. Tolkien
  (27, 6),  -- Arquitetura Limpa / Robert C. Martin
  (28, 16),  -- O Programador Pragmático / Andrew Hunt
  (28, 17),  -- O Programador Pragmático / David Thomas
  (29, 18),  -- Refatoração / Martin Fowler
  (30, 19),  -- Padrões de Projeto / Erich Gamma
  (30, 20),  -- Padrões de Projeto / Richard Helm
  (30, 21),  -- Padrões de Projeto / Ralph Johnson
  (30, 22),  -- Padrões de Projeto / John Vlissides
  (31, 23),  -- Algoritmos: Teoria e Prática / Thomas H. Cormen
  (31, 24),  -- Algoritmos: Teoria e Prática / Charles E. Leiserson
  (31, 25),  -- Algoritmos: Teoria e Prática / Ronald L. Rivest
  (31, 26),  -- Algoritmos: Teoria e Prática / Clifford Stein
  (32, 27),  -- Sistema de Banco de Dados / Abraham Silberschatz
  (32, 28),  -- Sistema de Banco de Dados / Henry F. Korth
  (32, 29),  -- Sistema de Banco de Dados / S. Sudarshan
  (33, 30),  -- Introdução a Sistemas de Bancos de Dados / C. J. Date
  (34, 31),  -- Projeto de Banco de Dados / Carlos Alberto Heuser
  (35, 9),  -- Akira, vol. 2 / Katsuhiro Otomo
  (36, 10),  -- O Fim da Eternidade / Isaac Asimov
  (37, 32),  -- Duna / Frank Herbert
  (38, 33),  -- Neuromancer / William Gibson
  (39, 34),  -- Fahrenheit 451 / Ray Bradbury
  (40, 35),  -- Admirável Mundo Novo / Aldous Huxley
  (41, 11),  -- E Não Sobrou Nenhum / Agatha Christie
  (42, 11),  -- O Assassinato de Roger Ackroyd / Agatha Christie
  (43, 12),  -- São Bernardo / Graciliano Ramos
  (44, 13),  -- Gabriela, Cravo e Canela / Jorge Amado
  (45, 13),  -- Dona Flor e Seus Dois Maridos / Jorge Amado
  (46, 15),  -- A Rosa do Povo / Carlos Drummond de Andrade
  (47, 36),  -- Grande Sertão: Veredas / João Guimarães Rosa
  (48, 37),  -- O Cortiço / Aluísio Azevedo
  (49, 38),  -- Iracema / José de Alencar
  (50, 39);  -- O Pequeno Príncipe / Antoine de Saint-Exupéry

-- ---------------------------------------------------------------------
-- Livro x Categoria (n:n)
-- ---------------------------------------------------------------------
INSERT INTO livro_categoria (id_livro, id_categoria) VALUES
  (1, 1),  -- Dom Casmurro / Romance
  (1, 2),  -- Dom Casmurro / Clássicos
  (2, 1),  -- A Hora da Estrela / Romance
  (2, 2),  -- A Hora da Estrela / Clássicos
  (3, 3),  -- 1984 / Ficção Científica
  (3, 5),  -- 1984 / Distopia
  (4, 4),  -- Harry Potter e a Pedra Filosofal / Fantasia
  (4, 9),  -- Harry Potter e a Pedra Filosofal / Infantojuvenil
  (5, 4),  -- O Hobbit / Fantasia
  (6, 7),  -- Clean Code / Tecnologia
  (6, 14),  -- Clean Code / Engenharia de Software
  (7, 7),  -- Sistemas de Banco de Dados / Tecnologia
  (7, 8),  -- Sistemas de Banco de Dados / Banco de Dados
  (8, 3),  -- Akira, vol. 1 / Ficção Científica
  (8, 10),  -- Akira, vol. 1 / Mangá
  (9, 3),  -- Eu, Robô / Ficção Científica
  (10, 6),  -- Assassinato no Expresso do Oriente / Mistério
  (11, 1),  -- Vidas Secas / Romance
  (11, 2),  -- Vidas Secas / Clássicos
  (12, 1),  -- Capitães da Areia / Romance
  (12, 2),  -- Capitães da Areia / Clássicos
  (13, 1),  -- O Alquimista / Romance
  (14, 11),  -- Sentimento do Mundo / Poesia
  (15, 3),  -- Fundação / Ficção Científica
  (16, 4),  -- O Senhor dos Anéis: A Sociedade do Anel / Fantasia
  (17, 1),  -- Memórias Póstumas de Brás Cubas / Romance
  (17, 2),  -- Memórias Póstumas de Brás Cubas / Clássicos
  (18, 1),  -- Quincas Borba / Romance
  (18, 2),  -- Quincas Borba / Clássicos
  (19, 1),  -- A Paixão Segundo G.H. / Romance
  (20, 2),  -- Laços de Família / Clássicos
  (20, 13),  -- Laços de Família / Contos
  (21, 2),  -- A Revolução dos Bichos / Clássicos
  (21, 5),  -- A Revolução dos Bichos / Distopia
  (22, 4),  -- Harry Potter e a Câmara Secreta / Fantasia
  (22, 9),  -- Harry Potter e a Câmara Secreta / Infantojuvenil
  (23, 4),  -- Harry Potter e o Prisioneiro de Azkaban / Fantasia
  (23, 9),  -- Harry Potter e o Prisioneiro de Azkaban / Infantojuvenil
  (24, 4),  -- O Senhor dos Anéis: As Duas Torres / Fantasia
  (25, 4),  -- O Senhor dos Anéis: O Retorno do Rei / Fantasia
  (26, 4),  -- O Silmarillion / Fantasia
  (27, 7),  -- Arquitetura Limpa / Tecnologia
  (27, 14),  -- Arquitetura Limpa / Engenharia de Software
  (28, 7),  -- O Programador Pragmático / Tecnologia
  (28, 14),  -- O Programador Pragmático / Engenharia de Software
  (29, 7),  -- Refatoração / Tecnologia
  (29, 14),  -- Refatoração / Engenharia de Software
  (30, 7),  -- Padrões de Projeto / Tecnologia
  (30, 14),  -- Padrões de Projeto / Engenharia de Software
  (31, 7),  -- Algoritmos: Teoria e Prática / Tecnologia
  (31, 15),  -- Algoritmos: Teoria e Prática / Algoritmos
  (32, 7),  -- Sistema de Banco de Dados / Tecnologia
  (32, 8),  -- Sistema de Banco de Dados / Banco de Dados
  (33, 7),  -- Introdução a Sistemas de Bancos de Dados / Tecnologia
  (33, 8),  -- Introdução a Sistemas de Bancos de Dados / Banco de Dados
  (34, 7),  -- Projeto de Banco de Dados / Tecnologia
  (34, 8),  -- Projeto de Banco de Dados / Banco de Dados
  (35, 3),  -- Akira, vol. 2 / Ficção Científica
  (35, 10),  -- Akira, vol. 2 / Mangá
  (36, 3),  -- O Fim da Eternidade / Ficção Científica
  (37, 3),  -- Duna / Ficção Científica
  (38, 3),  -- Neuromancer / Ficção Científica
  (39, 3),  -- Fahrenheit 451 / Ficção Científica
  (39, 5),  -- Fahrenheit 451 / Distopia
  (40, 3),  -- Admirável Mundo Novo / Ficção Científica
  (40, 5),  -- Admirável Mundo Novo / Distopia
  (41, 6),  -- E Não Sobrou Nenhum / Mistério
  (42, 6),  -- O Assassinato de Roger Ackroyd / Mistério
  (43, 1),  -- São Bernardo / Romance
  (43, 2),  -- São Bernardo / Clássicos
  (44, 1),  -- Gabriela, Cravo e Canela / Romance
  (45, 1),  -- Dona Flor e Seus Dois Maridos / Romance
  (46, 11),  -- A Rosa do Povo / Poesia
  (47, 1),  -- Grande Sertão: Veredas / Romance
  (47, 2),  -- Grande Sertão: Veredas / Clássicos
  (48, 1),  -- O Cortiço / Romance
  (48, 2),  -- O Cortiço / Clássicos
  (49, 1),  -- Iracema / Romance
  (49, 2),  -- Iracema / Clássicos
  (50, 2),  -- O Pequeno Príncipe / Clássicos
  (50, 9);  -- O Pequeno Príncipe / Infantojuvenil

-- ---------------------------------------------------------------------
-- Emprestimos (prazo de 14 dias). data_devolucao NULL = em aberto
-- ---------------------------------------------------------------------
INSERT INTO emprestimo (id_emprestimo, id_usuario, id_livro, data_emprestimo, data_prevista, data_devolucao) VALUES
  (1, 2, 1, CURRENT_DATE - 61, CURRENT_DATE - 47, CURRENT_DATE - 51),  -- Ana: Dom Casmurro (devolvido)
  (2, 3, 3, CURRENT_DATE - 46, CURRENT_DATE - 32, CURRENT_DATE - 34),  -- Bruno: 1984 (devolvido)
  (3, 4, 4, CURRENT_DATE - 41, CURRENT_DATE - 27, CURRENT_DATE - 21),  -- Carla: Harry Potter e a Pedra Filosofal (devolvido)
  (4, 2, 7, CURRENT_DATE - 31, CURRENT_DATE - 17, CURRENT_DATE - 19),  -- Ana: Sistemas de Banco de Dados (devolvido)
  (5, 5, 6, CURRENT_DATE - 26, CURRENT_DATE - 12, CURRENT_DATE - 13),  -- Diego: Clean Code (devolvido)
  (6, 3, 7, CURRENT_DATE - 6, CURRENT_DATE + 8, NULL),  -- Bruno: Sistemas de Banco de Dados (no prazo)
  (7, 6, 4, CURRENT_DATE - 4, CURRENT_DATE + 10, NULL),  -- Elisa: Harry Potter e a Pedra Filosofal (no prazo)
  (8, 7, 8, CURRENT_DATE - 3, CURRENT_DATE + 11, NULL),  -- Felipe: Akira, vol. 1 (no prazo)
  (9, 2, 15, CURRENT_DATE - 8, CURRENT_DATE + 6, NULL),  -- Ana: Fundação (no prazo)
  (10, 4, 3, CURRENT_DATE - 31, CURRENT_DATE - 17, NULL),  -- Carla: 1984 (em atraso)
  (11, 5, 5, CURRENT_DATE - 21, CURRENT_DATE - 7, NULL),  -- Diego: O Hobbit (em atraso)
  (12, 6, 9, CURRENT_DATE - 19, CURRENT_DATE - 5, NULL),  -- Elisa: Eu, Robô (em atraso)
  (13, 2, 1, CURRENT_DATE - 5, CURRENT_DATE + 9, NULL),  -- Ana: Dom Casmurro (no prazo)
  (14, 10, 34, CURRENT_DATE - 7, CURRENT_DATE + 7, NULL),  -- Igor: Projeto de Banco de Dados (no prazo)
  (15, 11, 34, CURRENT_DATE - 23, CURRENT_DATE - 9, NULL),  -- Juliana: Projeto de Banco de Dados (em atraso)
  (16, 12, 35, CURRENT_DATE - 36, CURRENT_DATE - 22, NULL),  -- Kaique: Akira, vol. 2 (em atraso)
  (17, 17, 45, CURRENT_DATE - 12, CURRENT_DATE + 2, NULL),  -- Patrícia: Dona Flor e Seus Dois Maridos (no prazo)
  (18, 23, 30, CURRENT_DATE - 2, CURRENT_DATE + 12, NULL),  -- Wesley: Padrões de Projeto (no prazo)
  (19, 26, 1, CURRENT_DATE - 36, CURRENT_DATE - 22, CURRENT_DATE - 18),  -- Beatriz: Dom Casmurro (devolvido)
  (20, 18, 6, CURRENT_DATE - 13, CURRENT_DATE + 1, NULL),  -- Rafael: Clean Code (no prazo)
  (21, 15, 3, CURRENT_DATE - 106, CURRENT_DATE - 92, CURRENT_DATE - 84),  -- Natália: 1984 (devolvido)
  (22, 25, 30, CURRENT_DATE - 86, CURRENT_DATE - 72, CURRENT_DATE - 81),  -- Zeca: Padrões de Projeto (devolvido)
  (23, 11, 41, CURRENT_DATE - 11, CURRENT_DATE + 3, NULL),  -- Juliana: E Não Sobrou Nenhum (no prazo)
  (24, 24, 20, CURRENT_DATE - 12, CURRENT_DATE + 2, NULL),  -- Yasmin: Laços de Família (no prazo)
  (25, 16, 6, CURRENT_DATE - 83, CURRENT_DATE - 69, CURRENT_DATE - 70),  -- Otávio: Clean Code (devolvido)
  (26, 25, 37, CURRENT_DATE - 10, CURRENT_DATE + 4, NULL),  -- Zeca: Duna (no prazo)
  (27, 2, 28, CURRENT_DATE - 107, CURRENT_DATE - 93, CURRENT_DATE - 98),  -- Ana: O Programador Pragmático (devolvido)
  (28, 14, 24, CURRENT_DATE - 110, CURRENT_DATE - 96, CURRENT_DATE - 97),  -- Marcelo: O Senhor dos Anéis: As Duas Torres (devolvido)
  (29, 26, 21, CURRENT_DATE - 59, CURRENT_DATE - 45, CURRENT_DATE - 36),  -- Beatriz: A Revolução dos Bichos (devolvido)
  (30, 7, 32, CURRENT_DATE - 81, CURRENT_DATE - 67, CURRENT_DATE - 71),  -- Felipe: Sistema de Banco de Dados (devolvido)
  (31, 17, 15, CURRENT_DATE - 61, CURRENT_DATE - 47, CURRENT_DATE - 42),  -- Patrícia: Fundação (devolvido)
  (32, 3, 43, CURRENT_DATE - 95, CURRENT_DATE - 81, CURRENT_DATE - 90),  -- Bruno: São Bernardo (devolvido)
  (33, 18, 48, CURRENT_DATE - 6, CURRENT_DATE + 8, NULL),  -- Rafael: O Cortiço (no prazo)
  (34, 21, 43, CURRENT_DATE - 43, CURRENT_DATE - 29, CURRENT_DATE - 30),  -- Úrsula: São Bernardo (devolvido)
  (35, 24, 42, CURRENT_DATE - 7, CURRENT_DATE + 7, NULL),  -- Yasmin: O Assassinato de Roger Ackroyd (no prazo)
  (36, 24, 25, CURRENT_DATE - 27, CURRENT_DATE - 13, NULL),  -- Yasmin: O Senhor dos Anéis: O Retorno do Rei (em atraso)
  (37, 11, 27, CURRENT_DATE - 14, CURRENT_DATE, NULL),  -- Juliana: Arquitetura Limpa (no prazo)
  (38, 26, 47, CURRENT_DATE - 47, CURRENT_DATE - 33, CURRENT_DATE - 34),  -- Beatriz: Grande Sertão: Veredas (devolvido)
  (39, 24, 48, CURRENT_DATE - 3, CURRENT_DATE + 11, NULL),  -- Yasmin: O Cortiço (no prazo)
  (40, 6, 4, CURRENT_DATE - 30, CURRENT_DATE - 16, CURRENT_DATE - 22),  -- Elisa: Harry Potter e a Pedra Filosofal (devolvido)
  (41, 15, 43, CURRENT_DATE - 13, CURRENT_DATE + 1, NULL),  -- Natália: São Bernardo (no prazo)
  (42, 20, 23, CURRENT_DATE - 51, CURRENT_DATE - 37, CURRENT_DATE - 41),  -- Thiago: Harry Potter e o Prisioneiro de Azkaban (devolvido)
  (43, 18, 4, CURRENT_DATE - 1, CURRENT_DATE + 13, NULL),  -- Rafael: Harry Potter e a Pedra Filosofal (no prazo)
  (44, 17, 36, CURRENT_DATE - 73, CURRENT_DATE - 59, CURRENT_DATE - 69),  -- Patrícia: O Fim da Eternidade (devolvido)
  (45, 7, 7, CURRENT_DATE - 63, CURRENT_DATE - 49, CURRENT_DATE - 42),  -- Felipe: Sistemas de Banco de Dados (devolvido)
  (46, 15, 37, CURRENT_DATE - 107, CURRENT_DATE - 93, CURRENT_DATE - 104),  -- Natália: Duna (devolvido)
  (47, 18, 23, CURRENT_DATE - 37, CURRENT_DATE - 23, NULL),  -- Rafael: Harry Potter e o Prisioneiro de Azkaban (em atraso)
  (48, 12, 45, CURRENT_DATE - 7, CURRENT_DATE + 7, NULL),  -- Kaique: Dona Flor e Seus Dois Maridos (no prazo)
  (49, 11, 5, CURRENT_DATE - 37, CURRENT_DATE - 23, NULL),  -- Juliana: O Hobbit (em atraso)
  (50, 23, 40, CURRENT_DATE - 54, CURRENT_DATE - 40, CURRENT_DATE - 37),  -- Wesley: Admirável Mundo Novo (devolvido)
  (51, 14, 20, CURRENT_DATE - 73, CURRENT_DATE - 59, CURRENT_DATE - 52),  -- Marcelo: Laços de Família (devolvido)
  (52, 5, 32, CURRENT_DATE - 109, CURRENT_DATE - 95, CURRENT_DATE - 104),  -- Diego: Sistema de Banco de Dados (devolvido)
  (53, 18, 36, CURRENT_DATE - 33, CURRENT_DATE - 19, NULL),  -- Rafael: O Fim da Eternidade (em atraso)
  (54, 5, 36, CURRENT_DATE - 3, CURRENT_DATE + 11, NULL),  -- Diego: O Fim da Eternidade (no prazo)
  (55, 19, 47, CURRENT_DATE - 13, CURRENT_DATE + 1, NULL),  -- Sabrina: Grande Sertão: Veredas (no prazo)
  (56, 17, 34, CURRENT_DATE - 41, CURRENT_DATE - 27, CURRENT_DATE - 39),  -- Patrícia: Projeto de Banco de Dados (devolvido)
  (57, 5, 48, CURRENT_DATE - 67, CURRENT_DATE - 53, CURRENT_DATE - 56),  -- Diego: O Cortiço (devolvido)
  (58, 21, 27, CURRENT_DATE - 71, CURRENT_DATE - 57, CURRENT_DATE - 66),  -- Úrsula: Arquitetura Limpa (devolvido)
  (59, 20, 19, CURRENT_DATE - 14, CURRENT_DATE, NULL),  -- Thiago: A Paixão Segundo G.H. (no prazo)
  (60, 10, 6, CURRENT_DATE - 68, CURRENT_DATE - 54, CURRENT_DATE - 51);  -- Igor: Clean Code (devolvido)

COMMIT;

-- ---------------------------------------------------------------------
-- Reajuste das sequencias (ids foram inseridos manualmente acima)
-- ---------------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('usuario',   'id_usuario'),   (SELECT MAX(id_usuario)   FROM usuario));
SELECT setval(pg_get_serial_sequence('editora',   'id_editora'),   (SELECT MAX(id_editora)   FROM editora));
SELECT setval(pg_get_serial_sequence('autor',     'id_autor'),     (SELECT MAX(id_autor)     FROM autor));
SELECT setval(pg_get_serial_sequence('categoria', 'id_categoria'), (SELECT MAX(id_categoria) FROM categoria));
SELECT setval(pg_get_serial_sequence('livro',     'id_livro'),     (SELECT MAX(id_livro)     FROM livro));
SELECT setval(pg_get_serial_sequence('emprestimo','id_emprestimo'),(SELECT MAX(id_emprestimo) FROM emprestimo));

-- ---------------------------------------------------------------------
-- Conferencia
-- ---------------------------------------------------------------------
SELECT 'usuario' AS tabela, COUNT(*) AS linhas FROM usuario
UNION ALL SELECT 'editora', COUNT(*) FROM editora
UNION ALL SELECT 'autor', COUNT(*) FROM autor
UNION ALL SELECT 'categoria', COUNT(*) FROM categoria
UNION ALL SELECT 'livro', COUNT(*) FROM livro
UNION ALL SELECT 'livro_autor', COUNT(*) FROM livro_autor
UNION ALL SELECT 'livro_categoria', COUNT(*) FROM livro_categoria
UNION ALL SELECT 'emprestimo', COUNT(*) FROM emprestimo;
