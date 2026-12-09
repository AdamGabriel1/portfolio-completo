# portfolio — template expansível de portfólio

Portfólio estático de Adam Gabriel Garcia de Souza publicado em `https://adamgabriel1.github.io/portfolio-completo/`. HTML, CSS e JS puros, **sem framework, sem bundler, sem build** — publicável direto no GitHub Pages (branch `main`, pasta `/`). É um **template**: as seções são ligadas/desligadas em `config.json` e cada seção carrega seu próprio JSON em `dados/`.

## O que é

- Renderização client-side: `js/app.js` lê `config.json`, busca `dados/<id>.json` e monta as seções na ordem configurada.
- Seções disponíveis: `sobre`, `pesquisa`, `linha-do-tempo`, `skills`, `projetos`, `certificacoes`.
- Certificações: catálogo dos 635 itens com busca, filtro por origem e paginação. Os **PDFs não são copiados**: cada item linka para `https://adamgabriel1.github.io/portfolio-completo/` + caminho do arquivo.
- Tema claro/escuro com persistência (`localStorage`, com try/catch) e script inline no `<head>` contra flash de tema.
- Acessibilidade: landmarks, um `h1`, skip-link, `:focus-visible`, alvos de 44px, tabelas com `<caption>` e `<th scope>`, `prefers-reduced-motion` desativa animações.

## Como rodar localmente

```sh
python3 -m http.server 8000
# abra http://localhost:8000
```

## Como publicar no GitHub Pages

1. Envie o conteúdo para o repositório `portfolio` (branch `main`, raiz).
2. Settings → Pages → *Deploy from a branch* → `main` / `/ (root)`. O `.nojekyll` já está incluído.

## Como criar uma nova instância (ex.: portfolio-dio)

1. Copie o repositório (ex.: `portfolio-dio`).
2. Edite `config.json`:
   - `"instancia": "portfolio-dio"`;
   - `"titulo": "Catálogo DIO — Adam Gabriel"`;
   - ative só as seções desejadas; para focar nos certificados DIO:
     `{ "id": "certificacoes", "ativo": true, "filtroOrigem": "DIO", "itensPorPagina": 24 }`
     e desative `pesquisa`, `projetos` e `linha-do-tempo`.
3. Substitua os JSONs de `dados/` pela sua versão (mantendo o schema).
4. Publique na branch `main` do novo repositório com Pages ativado.

## Schema dos dados

- `config.json`: `{ instancia, titulo, secoes: [ { id, ativo, filtroOrigem?, itensPorPagina? } ] }`.
- `dados/sobre.json`: `{ nome, cargo_atual, localizacao, formacao, paragrafos[], links[{rotulo,url}] }` — campos `[PREENCHER]` aparecem no site até serem completados.
- `dados/pesquisa.json`: título/autores/orientador/instituicao/ano, `resumo`, `abstract`, `palavrasChave[]`, `keywords[]`, `metodologia[]`, `reducoes[{rotulo,calculo,valor}]`, `tabela3|tabela4|tabela5 {legenda, linhas[]}`, `links[]`.
- `dados/linha-do-tempo.json`: `{ eventos: [ { data, titulo, descricao, tipo } ] }`.
- `dados/skills.json`: `{ grupos: [ { nome, itens: [ { nome, contexto } ] } ] }`.
- `dados/projetos.json`: `{ projetos: [ { nome, descricao, stack[], link, destaque } ] }` — sem API do GitHub.
- `dados/certificacoes.json`: `{ certificados: [ { id, titulo, origem, instituicao, data, tipo, hash, url_pdf } ] }` — sem CPF, endereço ou dado de documento.

## Estrutura

```
index.html  404.html  .nojekyll  .gitignore
config.json
css/styles.css
js/app.js
dados/{sobre,pesquisa,linha-do-tempo,skills,projetos,certificacoes}.json
CHECKLIST.md
```
