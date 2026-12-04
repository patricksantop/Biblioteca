# Biblioteca virtual

Aplicação web de uma biblioteca virtual: catálogo de livros, empréstimos e devoluções, com
login e três perfis de acesso (leitor, admin e superadmin). Projeto da disciplina Laboratório de Banco de Dados.

- **Frontend:** React + Vite (pasta `frontend/`)
- **Backend:** Python, FastAPI, SQLAlchemy 2 e psycopg 3
- **Banco:** PostgreSQL (estrutura, restrições, índices e views definidos nos scripts SQL)
- **Segurança:** senhas com bcrypt e login com token JWT

O banco é definido **somente pelos scripts SQL** da pasta `sql/`. A API não cria tabelas:
ela se conecta com um usuário de privilégios mínimos (`biblioteca_app`) e respeita as
regras do banco.

---

## Pré-requisitos

| Programa | Versão | Observação |
|---|---|---|
| PostgreSQL | 12 ou superior | testado no 18 |
| Python | **3.11 ou superior** | testado no 3.14 |
| Node.js | **20.19 ou superior** | testado no 24; só para o frontend |
| Git | qualquer | para clonar o repositório |

O `psql` (terminal do PostgreSQL) é usado nos comandos abaixo. No Windows ele fica em
`C:\Program Files\PostgreSQL\<versão>\bin`. Também dá para usar o **pgAdmin**: em cada passo,
abra o *Query Tool* no banco indicado, cole o conteúdo do script e execute.

---

## 1. Clonar o repositório

```bash
git clone <url-do-repositorio>
cd biblioteca_API
```

## 2. Criar e popular o banco

Execute como `postgres` (ou outro superusuário), **nesta ordem**:

```bash
# 2.1 Cria o banco (uma única vez)
psql -U postgres -c "CREATE DATABASE biblioteca WITH ENCODING 'UTF8'"

# 2.2 Tabelas, chaves, restrições, índices e views
psql -U postgres -d biblioteca -v ON_ERROR_STOP=1 -f sql/biblioteca_criacao_postgres.sql

# 2.3 Usuário da aplicação (biblioteca_app) com privilégios mínimos
psql -U postgres -d biblioteca -v ON_ERROR_STOP=1 -f sql/biblioteca_acessos_postgres.sql

# 2.4 Dados de exemplo
psql -U postgres -d biblioteca -v ON_ERROR_STOP=1 -f sql/biblioteca_populacao_postgres.sql
```

| Script | O que faz |
|---|---|
| `biblioteca_criacao_postgres.sql` | 8 tabelas, chaves estrangeiras, `CHECK`s, índices (inclusive um índice único parcial) e 2 views. Roda numa transação: se algo falhar, nada fica pela metade. |
| `biblioteca_acessos_postgres.sql` | Cria o papel `biblioteca_app` (senha `senha_app_local`). Ele não tem `DELETE` em `usuario` nem em `emprestimo`, para preservar o histórico. |
| `biblioteca_populacao_postgres.sql` | Usuários, editoras, autores, categorias, livros e empréstimos de exemplo. |

## 3. Rodar a API

**Windows (PowerShell):**

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

**Linux / macOS:**

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Abra o `.env` e troque o valor de `SECRET_KEY` por uma chave gerada com:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

O `DATABASE_URL` do `.env.example` já usa a senha do script de acessos. Só mude se você
trocou a senha do `biblioteca_app` ou se o PostgreSQL não estiver em `localhost:5432`.

Suba a API:

```bash
uvicorn main:app --reload
```

A API fica em `http://127.0.0.1:8000`, e a documentação interativa em
**`http://127.0.0.1:8000/docs`**.

## 4. Rodar o frontend

Em **outro terminal**, com a API rodando:

```bash
cd frontend
npm install
npm run dev
```

Abra **`http://localhost:5173`**. O frontend chama a API em `http://127.0.0.1:8000`; para mudar,
copie `frontend/.env.example` para `frontend/.env` e ajuste `VITE_API_URL`.

| Tela | Quem vê |
|---|---|
| Descobrir (catálogo com busca, categorias e "livro do dia") | todos |
| Detalhes do livro, com o botão **Emprestar** | todos (emprestar exige login) |
| Entrar / Criar conta | todos |
| Meus empréstimos (prazos, atrasos, devolução e histórico) | logado |
| Administração: livros, autores/categorias/editoras, empréstimos, usuários | admin e superadmin |

---

## 5. Testar

### Usuários de teste

Todos usam a senha **`senha123`**.

| E-mail | Perfil |
|---|---|
| `admin@biblioteca.com` | superadmin |
| `helena.prado@email.com` | admin |
| `ana.souza@email.com` | leitor |
| `rafael.cardoso@email.com` | leitor (com 5 empréstimos em aberto) |

O script de população cria 30 usuários, 50 livros e 60 empréstimos. As datas são relativas
ao dia em que ele roda, então sempre há empréstimos no prazo, atrasados e devolvidos.

### Pela interface

Abra `http://localhost:5173`, clique em **Entrar** na barra lateral e use um dos usuários acima.
O roteiro abaixo também pode ser feito pela interface (Descobrir → livro → Emprestar;
Meus empréstimos → Devolver; Administração → Livros, Empréstimos, Usuários).

### Pela página `/docs`

1. Abra `http://127.0.0.1:8000/docs`.
2. Clique em **Authorize**, informe o e-mail no campo `username` e a senha em `password`.
3. Chame qualquer rota com **Try it out → Execute**.

### Roteiro sugerido

Leitor: `ana.souza@email.com`. Admin: `helena.prado@email.com`. Os números valem para um
banco recém-populado.

| # | Como | Rota | Resultado esperado |
|---|---|---|---|
| 1 | sem login | `GET /livros?busca=banco` | 4 livros com "banco" no título, cada um com os exemplares disponíveis |
| 2 | sem login | `GET /livros/7` | "Sistemas de Banco de Dados": Pearson, Elmasri e Navathe, 2 de 3 disponíveis |
| 3 | leitor | `GET /usuarios/me` | dados da Ana, sem a senha |
| 4 | leitor | `POST /emprestimos` com `{"id_livro": 3}` | 201: empréstimo de "1984" com prazo de 14 dias; anote o `id_emprestimo` |
| 5 | leitor | repetir o passo 4 | 409: já está com o livro |
| 6 | leitor | `POST /emprestimos/{id_emprestimo}/devolucao` | 200: data de devolução = hoje |
| 7 | leitor | `GET /emprestimos` | 403: só admin |
| 8 | admin | `GET /emprestimos?situacao=atrasado` | 9 empréstimos em atraso (calculado, não gravado) |
| 9 | admin | `DELETE /livros/7` | 409: livro com histórico de empréstimos não pode ser excluído |
| 10 | admin | `PATCH /usuarios/1/perfil` com `{"perfil": "leitor"}` | 403: admin não altera superadmin |

> Atenção: o que for feito pela API fica gravado. Como o `biblioteca_app` não pode apagar
> usuários nem empréstimos, para voltar ao estado inicial recrie o banco (passo 2).

---

## Rotas

| Rota | Quem pode | Descrição |
|---|---|---|
| `POST /auth/registro` | qualquer um | cadastro, sempre como leitor |
| `POST /auth/login` | qualquer um | devolve o token (`username` = e-mail) |
| `GET /usuarios/me` | logado | dados do usuário logado |
| `GET /livros` | qualquer um | busca (título ou autor), filtros (autor, categoria, editora, ano, disponível) e paginação |
| `GET /livros/{id}` | qualquer um | detalhes do livro |
| `GET /autores`, `/categorias`, `/editoras` | qualquer um | listas em ordem alfabética, com `busca` |
| `POST /emprestimos` | logado | empresta um livro ao usuário do token |
| `GET /emprestimos/meus` | logado | empréstimos do usuário, com filtro de situação |
| `POST /emprestimos/{id}/devolucao` | dono ou admin | registra a devolução |
| `GET /emprestimos` | admin | todos os empréstimos, com filtros e paginação |
| `POST /livros`, `PUT /livros/{id}`, `DELETE /livros/{id}` | admin | cadastro, edição e exclusão de livros |
| `POST`/`PUT` em `/autores`, `/categorias`, `/editoras` | admin | cadastro e edição |
| `GET /usuarios` | admin | lista de usuários |
| `PATCH /usuarios/{id}/perfil` | admin | muda o perfil (regras abaixo) |

"admin" inclui o superadmin, que pode tudo o que o admin pode.

### Regras de perfil

- O admin alterna usuários entre leitor e admin.
- Só o superadmin atribui o perfil superadmin ou altera quem já é superadmin.
- Ninguém altera o próprio perfil.

---

## Regras de negócio: banco × aplicação

| Regra | Onde é garantida |
|---|---|
| E-mail único, sem diferenciar maiúsculas | banco: índice único em `lower(email)` |
| ISBN com 13 dígitos e único; exemplares ≥ 0 | banco: `CHECK` e `UNIQUE` |
| Perfil só pode ser leitor, admin ou superadmin | banco: `CHECK` |
| Mesmo usuário não pode ter o mesmo livro em aberto duas vezes | banco: índice único parcial `uk_emprestimo_aberto` (e checado antes pela API) |
| Prazo padrão de 14 dias | banco: `DEFAULT CURRENT_DATE + 14` |
| Livro com empréstimos não pode ser excluído | banco: chave estrangeira `ON DELETE RESTRICT` |
| Histórico de usuários e empréstimos não é apagado | banco: `biblioteca_app` sem `DELETE` nessas tabelas |
| Atraso | calculado na consulta (`data_devolucao IS NULL AND data_prevista < CURRENT_DATE`), nunca gravado |
| Livro com ao menos um autor e uma categoria | aplicação |
| Empréstimos em aberto não passam do número de exemplares | aplicação, com a linha do livro travada (`SELECT ... FOR UPDATE`) durante o empréstimo |

Quando o banco recusa uma operação, a API responde com uma mensagem clara (409, 422)
em vez de erro 500.

---

## Estrutura do projeto

```
main.py               cria a aplicação e registra as rotas
database.py           conexão (engine), sessões e a dependência get_db
models.py             tabelas do banco mapeadas no SQLAlchemy (não cria nada no banco)
schemas.py            formatos de entrada e saída da API (Pydantic)
seguranca.py          hash de senha (bcrypt) e token (JWT)
dependencias.py       usuário logado e controle de perfil
erros.py              traduz recusas do banco em respostas HTTP
routers/              rotas, separadas por assunto
services/             regras de negócio
repositories/         consultas ao banco
sql/                  scripts de criação, acessos e população
frontend/             interface em React + Vite (ver DESIGN_SYSTEM.md)
  src/api/            chamadas à API, um arquivo por assunto
  src/components/     componentes do design system (capa, cartão, botão, campo...)
  src/pages/          telas; src/pages/admin/ para as de administração
  src/styles/         tokens.css (cores, fontes, espaçamentos) e global.css
```

---

## Problemas comuns

| Erro | Causa provável |
|---|---|
| `password authentication failed for user "biblioteca_app"` | a senha no `DATABASE_URL` do `.env` é diferente da do script de acessos |
| `relation "livro" does not exist` | os scripts não foram executados no banco `biblioteca` (faltou `-d biblioteca`) |
| `DATABASE_URL não definida` ou `SECRET_KEY não definida` | falta o arquivo `.env` na pasta do projeto (passo 3) |
| erro ao instalar o `requirements.txt` | versão do Python menor que 3.11 |
| `connection refused` na porta 5432 | o PostgreSQL não está rodando, ou está em outra porta (ajuste o `DATABASE_URL`) |
| frontend mostra "Não foi possível falar com a API" | a API não está rodando na porta 8000 |
| erro de CORS no console do navegador | o frontend não está em `localhost:5173`; ajuste `ORIGENS_FRONTEND` no `.env` da API |
| `npm run dev` falha ao iniciar | versão do Node menor que 20.19 |
