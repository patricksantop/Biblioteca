-- =====================================================================
-- Biblioteca virtual - acesso da aplicacao ao banco (PostgreSQL)
--
-- Cria o papel (usuario) "biblioteca_app" com privilegios minimos.
-- A aplicacao NUNCA deve conectar como "postgres" (superusuario).
--
-- Execute conectado ao banco "biblioteca", como "postgres" (ou dono das
-- tabelas), DEPOIS de biblioteca_criacao_postgres.sql:
--   psql -U postgres -d biblioteca -f biblioteca_acessos_postgres.sql
--
-- Senha de desenvolvimento local; se trocar aqui, troque também no DATABASE_URL do .env.
-- =====================================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'biblioteca_app') THEN
    CREATE ROLE biblioteca_app LOGIN PASSWORD 'senha_app_local';
  END IF;
END
$$;

GRANT CONNECT ON DATABASE biblioteca TO biblioteca_app;
GRANT USAGE   ON SCHEMA public       TO biblioteca_app;

-- Catalogo: operacoes completas de dados
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  livro, autor, categoria, editora, livro_autor, livro_categoria
  TO biblioteca_app;

-- Usuarios e emprestimos: sem DELETE (preserva o historico)
GRANT SELECT, INSERT, UPDATE ON TABLE
  usuario, emprestimo
  TO biblioteca_app;

-- Views: somente leitura
GRANT SELECT ON TABLE
  vw_livros_disponiveis, vw_emprestimos_abertos
  TO biblioteca_app;

-- Observacao: as colunas IDENTITY (auto incremento) nao exigem permissao
-- separada na sequencia; o INSERT na tabela ja basta.
