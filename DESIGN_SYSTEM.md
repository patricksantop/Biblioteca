# Design system — frontend da Biblioteca virtual

Regras do frontend em React e de como trazer o design do Figma para o código.
O protótipo do Figma é **referência visual**; quando ele e este documento divergirem, vale este documento.

- **Fonte do design:** Figma `GX99eCT8T3HyWiB4CVILF3` ("Untitled"), página `Page 1`.
- **Identidade visual do design:** marca "folio", tom calmo e editorial, verde-sálvia + serifada.
- **Backend que o frontend consome:** esta mesma pasta (FastAPI). Ver `CLAUDE.md`.

---

## 1. Estado atual

| Aspecto | Onde está |
|---|---|
| Tokens | `frontend/src/styles/tokens.css` (variáveis CSS). O Figma **não tem variáveis**: os valores foram extraídos das camadas. |
| Componentes | `frontend/src/components/` (um `.jsx` + um `.module.css` cada). Sem Storybook. |
| Telas | `frontend/src/pages/` e `frontend/src/pages/admin/` |
| Ícones | `frontend/src/assets/icons/` (9 SVGs exportados do Figma) |
| Estilos globais | `frontend/src/styles/global.css` (reset, fontes, foco) |
| Build | Vite; `npm run dev`, `npm run build`, `npm run lint` (oxlint) |

---

## 2. Stack e estrutura do frontend

- **React + Vite** (JavaScript), em `frontend/` dentro deste repositório.
- **Estilo:** CSS Modules (`Componente.module.css`) + variáveis CSS globais em `src/styles/tokens.css`.
  **Não usar Tailwind.** O Figma devolve código Tailwind; ele é só referência e deve ser convertido para CSS Modules usando os tokens.
- **Fontes:** `@fontsource/inter` e `@fontsource/lora` (instaladas pelo npm, sem CDN).
- **Rotas:** `react-router-dom`.
- **Chamadas à API:** `fetch` em `src/api/` (um arquivo por assunto, espelhando os `routers/` do backend).
  A URL base fica em `VITE_API_URL` no `frontend/.env`.

```
frontend/
  src/
    api/            cliente.js (fetch + token), auth, usuarios, livros, catalogo, emprestimos
    assets/icons/   SVGs exportados do Figma
    components/     peças reutilizáveis (Botao, CapaLivro, CartaoLivro, BarraProgresso, ...)
    contexto/       Autenticacao.jsx (usuário logado, entrar, sair, temPerfil)
    layouts/        BarraLateral + LayoutComBarraLateral (área principal com <Outlet/>)
    pages/          Descobrir, DetalhesLivro, MeusEmprestimos, Entrar, Cadastro
    pages/admin/    AdminLivros, FormularioLivro, AdminCatalogo, AdminEmprestimos, AdminUsuarios
    styles/         tokens.css, global.css
    util/           formatos.js (datas, rótulos), useDados.js (carregar dados da API)
    main.jsx, App.jsx
```

- O token de login fica no `localStorage`; o usuário é recarregado de `/usuarios/me` ao abrir o app.
- `RotaProtegida` esconde telas sem login ou sem perfil, mas quem garante é a API (401/403).
- Datas da API (`"2026-12-17"`) são formatadas sem `new Date()`, para não perder um dia no fuso -03:00.
- Formulários atualizam o estado com a forma funcional (`setDados((atual) => ...)`).

Padrão de componente:

```jsx
// src/components/Botao.jsx
import estilos from "./Botao.module.css";

export default function Botao({ variante = "primario", children, ...props }) {
  return (
    <button className={`${estilos.botao} ${estilos[variante]}`} {...props}>
      {children}
    </button>
  );
}
```

```css
/* src/components/Botao.module.css */
.botao {
  font: var(--fonte-peso-semibold) var(--texto-13) / 1.5 var(--fonte-ui);
  padding: 13px 22px;
  border: 0;
  border-radius: var(--raio-botao);
  cursor: pointer;
}
.primario   { background: var(--cor-acao); color: var(--cor-sobre-acao); }
.secundario { background: var(--cor-superficie-suave); color: var(--cor-texto-sucesso); }
```

Nomes de componentes, props e classes **em português**, como no backend.

---

## 3. Tokens (`src/styles/tokens.css`)

Valores extraídos do Figma. Os tons de cinza-esverdeado quase iguais do design
(`#737973`, `#767d75`, `#777e76`, `#777d77`...) foram **consolidados** num token só.
Use sempre o token; nunca escreva um hex direto num componente.

```css
:root {
  /* Fundos e superfícies */
  --cor-fundo: #fbfbf8;              /* área principal */
  --cor-barra-lateral: #f3f3f0;
  --cor-borda: #e7e8e3;
  --cor-superficie-destaque: #e6ede7; /* banner "Featured story" */
  --cor-superficie-suave: #e9ede7;    /* cartão de meta, botão secundário, chips */
  --cor-campo: #f0f1ed;               /* campo de busca */
  --cor-nav-ativo: #e0e8e1;
  --cor-branco: #ffffff;

  /* Texto */
  --cor-texto-titulo: #202522;        /* títulos de página */
  --cor-texto: #2b312c;               /* títulos de seção e de livro */
  --cor-texto-secundario: #5f6b59;    /* parágrafos de apoio */
  --cor-texto-suave: #767d75;         /* autores, metadados, placeholders */
  --cor-texto-marca: #253e32;         /* wordmark, títulos serifados */
  --cor-nav-ativo-texto: #254e37;
  --cor-texto-sucesso: #41623d;       /* "✓ In your library" */

  /* Ação */
  --cor-acao: #0066cc;                /* botão primário e links ("Read now", "View my library") */
  --cor-sobre-acao: #ffffff;

  /* Alertas: não existem no Figma; usados em atraso, erros e exclusão */
  --cor-perigo: #a8432c;
  --cor-perigo-suave: #f7e6e0;
  --cor-alerta-sucesso-suave: #e3ede1;
  --cor-acao-hover: #0057ad;
  --cor-foco: rgba(0, 102, 204, 0.35);

  /* Progresso */
  --cor-progresso-trilha: #ced9ca;
  --cor-progresso: #537353;

  /* Tipografia */
  --fonte-ui: "Inter", system-ui, sans-serif;
  --fonte-serifa: "Lora", Georgia, serif;
  --fonte-peso-regular: 400;
  --fonte-peso-medium: 500;
  --fonte-peso-semibold: 600;
  --texto-10: 10px;  /* sobretítulos em CAIXA ALTA, tracking 1.2–1.8px */
  --texto-11: 11px;  /* autor no cartão, rodapé */
  --texto-12: 12px;
  --texto-13: 13px;  /* título no cartão, botões */
  --texto-14: 14px;  /* navegação, subtítulo de página */
  --texto-17: 17px;  /* autor em detalhes, números de "fatos" */
  --texto-21: 21px;  /* título de seção (Inter semibold) */
  --texto-32: 32px;  /* título de página (Inter semibold) */
  --texto-36: 36px;  /* destaque do banner (Lora) */
  --texto-38: 38px;  /* título do livro em detalhes (Lora) */
  --sobretitulo-espacamento: 1.5px;

  /* Espaçamento e layout */
  --largura-barra-lateral: 224px;
  --largura-conteudo: 1120px;
  --margem-principal: 38px 48px 36px;
  --espaco-secao: 28px;
  --espaco-bloco: 20px;
  --espaco-item: 12px;

  /* Raios e sombras */
  --raio-capa: 3px;
  --raio-progresso: 4px;
  --raio-botao: 9px;
  --raio-campo: 10px;
  --raio-cartao: 12px;
  --raio-banner: 16px;
  --sombra-capa: 1px 5px 10px rgba(24, 42, 32, 0.14);
}
```

### Tema escuro

- `tokens.css` redefine os mesmos tokens em `:root[data-tema="escuro"]`; componentes não mudam.
  Nunca usar cor fixa num componente, senão ela não acompanha o tema.
- `--cor-superficie` é o fundo de cartões, tabelas e do botão claro (branco no claro).
- O tema vem do que a pessoa escolheu (`localStorage` `biblioteca.tema`) ou, sem escolha, do sistema
  (`prefers-color-scheme`). Um script no `index.html` aplica antes do React, para a tela não piscar.
- Interruptor "Tema escuro" na barra lateral (`components/BotaoTema.jsx`).
- Os SVGs do Figma têm cores fixas: no escuro, a classe `.icone` recebe
  `filter: invert(1) hue-rotate(180deg)` (inverte o brilho e mantém o tom).
- As capas dos livros mantêm as cores nos dois temas.

### Paleta das capas

O banco **não guarda imagens de capa**. A capa é **tipográfica**, como no design:
fundo colorido, autor em caixa alta, filete, título em Lora e um ornamento grande.
A cor vem de 5 pares fixos, escolhidos por `id_livro % 5`, então o mesmo livro tem sempre a mesma capa.

```js
// src/components/coresCapa.js
export const CORES_CAPA = [
  { fundo: "#183e36", tinta: "#e0cf9b" }, // verde-garrafa / dourado
  { fundo: "#cfb99d", tinta: "#352f28" }, // areia / marrom
  { fundo: "#414b77", tinta: "#e8e4d6" }, // índigo / creme
  { fundo: "#ac4f36", tinta: "#f7e8c9" }, // terracota / creme
  { fundo: "#e3decd", tinta: "#373e33" }, // pergaminho / grafite
];
export const corDaCapa = (idLivro) => CORES_CAPA[idLivro % CORES_CAPA.length];
```

Tamanhos de `CapaLivro`: `p` (0,33×, listas e tabelas), `m` (176 × 222, cartão) e `g` (1,43×, detalhes).
Título em 23 px; 19 px acima de 16 caracteres e 15 px acima de 34. Rodapé da capa: "BIBLIOTECA VIRTUAL".

Medidas da capa (`CapaLivro`): 176 × 222 px no cartão, `--raio-capa`, `--sombra-capa`,
padding 17 px, autor 8 px Inter medium (tracking 1px), título 23 px Lora, ornamento 55 px Lora itálico
(opacidade 0.72), rodapé "THE FOLIO COLLECTION" 6 px. Ornamento = inicial do título.
Em outros tamanhos, use a mesma proporção (`aspect-ratio: 176 / 222`) e escale as fontes.

---

## 4. Componentes do design

| Componente | Nós no Figma | Uso |
|---|---|---|
| `BarraLateral` | `2:3` | marca "folio", navegação, rodapé. Item ativo: fundo `--cor-nav-ativo`, `--raio-botao`, padding 13/14 |
| `CabecalhoPagina` | `2:5` | título 32 px + subtítulo 14 px à esquerda; busca (268 × 44) à direita |
| `CampoBusca` | `2:140` | fundo `--cor-campo`, `--raio-campo`, ícone 18 px |
| `BannerDestaque` | `2:6` | 280 px de altura, `--cor-superficie-destaque`, `--raio-banner`, capa à direita |
| `CapaLivro` | `2:179` | ver acima |
| `CartaoLivro` | `2:178` | capa + título (13 px semibold) + autor (11 px). 176 px de largura, gap 10 |
| `PrateleiraLivros` | `2:177` | linha de `CartaoLivro`; use `grid` com `repeat(auto-fill, 176px)` e `justify-content: space-between` |
| `Botao` | `2:321`, `2:323`, `2:165` | `primario` (azul de ação), `secundario` (fundo suave, texto verde), `claro` (fundo branco, raio 8) |
| `BarraProgresso` | `2:58`, `2:238` | trilha 4 px, `--raio-progresso` |
| `Chip` | `2:330` | 29 px de altura, padding 7/11, texto 10–11 px |
| `FatoLivro` | `2:311` | número 17 px semibold + legenda 10 px |
| `JanelaBusca` | `2:379` | modal 640 × 360, resultado com miniatura da capa |

---

### Adaptações do protótipo

| No Figma | No projeto |
|---|---|
| Marca "folio" | "biblioteca *virtual*" em Lora |
| "Your collections" na barra lateral | seção **Administração** (só admin/superadmin) |
| Cartão "A little, every day" | cartão da **conta** (nome, perfil, Sair) ou Entrar/Criar conta |
| "The editor's pick" | **Livro do dia**: um livro disponível, trocado diariamente |
| "Read now" / "In your library" | **Emprestar** / "✓ Emprestado com você" |
| Fatos (publicação, páginas, tempo) | ano, exemplares, disponíveis |
| Temas (chips) | categorias |
| Continue reading | cartões de empréstimo com barra de prazo |
| — | telas de login, cadastro e administração (tabelas em `Tabela.module.css`) |

## 5. Ícones

- O design usa 9 ícones de traço fino: `book`, `compass`, `books`, `circle-check`, `search`,
  `close`, `arrow-left`, `chevron-right`, `open-book`.
- Exportar os SVGs do Figma para `frontend/src/assets/icons/`, com o nome da camada em
  kebab-case (`compass.svg`, `search.svg`...). Não redesenhar nem trocar por outra biblioteca.
- **Não usar as URLs temporárias do Figma** em produção (elas expiram em 7 dias): baixar os arquivos.
- Importar como URL e usar em `<img>` com `alt=""` quando o texto ao lado já descreve a ação:

```jsx
import iconeBusca from "../assets/icons/search.svg";
<img src={iconeBusca} alt="" width={18} height={18} />
```

- Tamanhos do design: 24 (marca), 20 (navegação), 18 (busca, meta), 14–17 (migalhas).

---

## 6. Estilo e responsividade

- `src/styles/global.css`: reset leve, `body { background: var(--cor-fundo); font-family: var(--fonte-ui); color: var(--cor-texto); }`
  e importação das fontes. Nada de estilo de componente aqui.
- Layout: o Figma usa posições absolutas; converter para **flex/grid**. Barra lateral fixa de 224 px
  e área principal flexível com largura máxima `--largura-conteudo`.
- O design só tem a versão desktop (1440 px). Regras mínimas para telas menores:
  - até 1024 px: prateleira com rolagem horizontal ou quebra em grade;
  - até 768 px: barra lateral vira barra superior compacta; banner empilha texto e capa.
- Contraste: textos `--cor-texto-suave` só em 11 px ou maior.

---

## 7. Do design para o projeto (diferenças de escopo)

O design foi feito para um app de **leitura**; o projeto é uma **biblioteca com empréstimos**.
Ao implementar uma tela, use o visual do design com os dados reais da API e **não implemente**
o que a API não tem (perguntar antes de adicionar algo novo ao escopo):

| Tela do Figma | Tela no projeto | Dados (API) |
|---|---|---|
| Discover (`2:2`) | Descobrir (catálogo) | `GET /livros` (busca, filtros, paginação), `GET /categorias` |
| My library (`2:9`) | Meus empréstimos | `GET /emprestimos/meus`; "Continue reading" vira empréstimo em aberto com prazo e atraso |
| Book details (`2:16`) | Detalhes do livro | `GET /livros/{id}`; "Read now" vira **Emprestar** (`POST /emprestimos`); fatos = ano, exemplares, disponíveis; chips = categorias |
| Search preview (`2:378`) | Busca | `GET /livros?busca=` |
| Reader (`2:22`) | — | **Fora do escopo**: a API não tem conteúdo dos livros |

Sem equivalente na API (não implementar sem decisão): coleções do usuário, meta diária de leitura,
progresso de leitura, páginas e tempo estimado, sinopse e temas do livro.

Faltam no Figma e serão necessárias: **login/registro** e **telas de admin** (livros, autores,
categorias, editoras, usuários, todos os empréstimos). Criá-las com os mesmos tokens e componentes.

Textos da interface em **português do Brasil** (o design está em inglês). A marca "folio" é só
do protótipo; o nome da aplicação na tela é "Biblioteca virtual", até decisão em contrário.

---

## 8. Fluxo de trabalho com o Figma (MCP)

1. `create_session` com a chave do arquivo; reusar o `sessionId` em todas as chamadas.
2. `get_metadata` para achar o nó; `get_design_context` no nó **da tela ou componente** (não do arquivo inteiro).
3. Converter o código Tailwind devolvido para JSX + CSS Modules, **trocando cada valor por um token**
   da seção 3. Se um valor não tiver token, use o token mais próximo ou crie um novo em `tokens.css`
   (nunca um hex solto).
4. Reusar componentes de `src/components/` antes de criar novos.
5. Baixar os SVGs usados para `src/assets/icons/`.
6. Conferir a tela renderizada contra o `get_screenshot` do nó.
