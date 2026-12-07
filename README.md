# Vagas TI: Scraper de Vagas de Estágio e Júnior

Aplicação que coleta vagas de estágio e júnior em tecnologia de várias fontes, filtra pelas palavras-chave escolhidas (ex.: `python`, `front-end`, `remoto`) e salva o resultado numa planilha Excel.

**Site no ar:** https://matiasartur.github.io/Vagas-TI/

## Como o site publicado funciona

O GitHub Pages só hospeda arquivos estáticos, então o site publicado funciona assim:

1. Todo dia às 6h (horário de Brasília), e a cada push na `main`, um fluxo do GitHub Actions ([pages.yml](.github/workflows/pages.yml)) roda os testes e o scraper em Python.
2. O scraper salva as vagas do dia num arquivo `vagas.json`.
3. O site é gerado em "modo estático": lê esse arquivo, aplica o filtro de palavras-chave no navegador (mesma lógica do Python) e gera a planilha `.xlsx` no próprio navegador com [ExcelJS](https://github.com/exceljs/exceljs).

Rodando localmente com o backend, a busca é feita na hora, direto nos sites.

## Fontes de vagas

| Fonte | Níveis | Como é coletada |
| ----- | ------ | --------------- |
| [Gupy](https://portal.gupy.io) | Estágio | Raspagem das páginas de busca (dados embutidos no HTML) |
| [Programathor](https://programathor.com.br/jobs) | Estágio e Júnior | Raspagem das listagens filtradas por estágio e por nível júnior |
| GitHub ([frontendbr/vagas](https://github.com/frontendbr/vagas) e [backend-br/vagas](https://github.com/backend-br/vagas)) | Estágio e Júnior | API oficial do GitHub, issues abertas com etiqueta de estágio ou júnior |

Vagas marcadas como júnior, mas com título de cargo sênior (Lead, Sênior, Pleno, Especialista…), são descartadas.

Antes de incluir cada site, foram conferidos o `robots.txt` e os termos de uso. O LinkedIn e a Vagas.com ficaram de fora: o primeiro bloqueia acesso automatizado e os termos do segundo proíbem reproduzir o conteúdo.

## Funcionalidades

- Raspagem com `requests` + `BeautifulSoup`
- Coleta em paralelo nas três fontes e cache de 10 minutos: a busca leva cerca de 2 segundos e, repetida, menos de 1
- Várias buscas combinadas (estágio TI, desenvolvedor, software…) com remoção de vagas duplicadas
- Se uma fonte falhar, as outras continuam funcionando
- Filtro por palavras-chave que ignora acentos, maiúsculas e hífens (`front-end` encontra "Frontend")
- Palavras de modelo de trabalho (`remoto`, `híbrido`, `presencial`) comparadas só com o modelo da vaga
- Modo "qualquer palavra" ou "todas as palavras"
- Localização padronizada em cidade, estado e país (ex.: "Campo Grande MS" vira Campo Grande, Mato Grosso do Sul, Brasil)
- Interface em React com:
  - filtros por nível, modelo de trabalho, fonte, país, estado e cidade
  - modo claro e escuro (lembra a escolha)
  - animações com [Motion](https://motion.dev), respeitando a configuração de "reduzir movimento" do sistema
- Planilha `.xlsx` montada no próprio site:
  - prévia ao vivo das primeiras linhas
  - escolha de colunas e do nome do arquivo
  - só as vagas filtradas e marcadas entram na planilha
  - aba de resumo com totais por nível, fonte, modelo e estado
  - linhas zebradas, filtros do Excel e links clicáveis
- Uso pela linha de comando, sem precisar do front

## Tecnologias

| Camada   | Ferramentas                                   |
| -------- | --------------------------------------------- |
| Backend  | Python, FastAPI, Requests, BeautifulSoup, openpyxl |
| Frontend | React, Vite, Motion                           |
| Testes   | pytest                                        |

## Estrutura

```
backend/
  app/
    sources/
      gupy.py           coleta da Gupy
      programathor.py   coleta do Programathor
      github.py         coleta dos repositórios do GitHub
    http_client.py  requisições HTTP, paralelismo e cache
    cache.py        cache com tempo de expiração
    locations.py    padronização de cidade, estado e país
    filters.py      filtro por palavras-chave
    spreadsheet.py  geração da planilha Excel
    job_search.py   junta coleta, filtro e planilha
    main.py         API (FastAPI)
    cli.py          uso pelo terminal
    export_jobs.py  gera o vagas.json do site estático
  tests/
frontend/
  src/
    components/     componentes da interface
    lib/            filtros, colunas e planilha no navegador
    services/       acesso aos dados (servidor ou site estático)
.github/workflows/
  pages.yml         coleta diária e publicação no GitHub Pages
```

### Gerar a versão estática localmente

```bash
cd backend
python -m app.export_jobs ../frontend/public/vagas.json

cd ../frontend
npm run build:pages
npx vite preview --mode pages
```

## Como rodar

### Jeito rápido (um terminal só)

O backend também entrega o site já compilado.

```bash
cd frontend
npm install
npm run build

cd ../backend
python -m venv .venv
.venv\Scripts\activate          # Windows
source .venv/bin/activate       # Linux/macOS
pip install -r requirements.txt
uvicorn app.main:app
```

Acesse `http://localhost:8000`. Depois de mudar algo no front, rode `npm run build` de novo.

### Modo desenvolvimento (recarrega sozinho)

#### Backend

Requer Python 3.10+.

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
source .venv/bin/activate       # Linux/macOS
pip install -r requirements.txt
uvicorn app.main:app --reload
```

A API fica em `http://localhost:8000` (documentação automática em `/docs`).

#### Frontend

Requer Node.js 20+.

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`.

### Pela linha de comando

```bash
cd backend
python -m app.cli python react remoto
python -m app.cli python remoto --todas
```

A planilha é salva em `backend/planilhas/vagas_estagio_ti.xlsx`.

### Testes

```bash
cd backend
pytest
```

## API

| Método | Rota                     | Descrição |
| ------ | ------------------------ | --------- |
| POST   | `/api/vagas/buscar`      | Busca vagas. Corpo: `{"keywords": [...], "match_all": false}` |
| GET    | `/api/planilha/colunas`  | Lista as colunas disponíveis para a planilha |
| POST   | `/api/planilha`          | Gera o `.xlsx`. Corpo: `{"vagas": [...], "colunas": [...], "incluir_resumo": true, "nome_arquivo": "..."}` |

## Observações

- No máximo 4 requisições simultâneas por site, e respostas reaproveitadas por 10 minutos, para não sobrecarregar os sites.
- Sem login, a API do GitHub permite 60 requisições por hora. Para aumentar o limite, defina a variável de ambiente `GITHUB_TOKEN` com um token pessoal.
- Se um site mudar a estrutura da página, o ajuste fica no módulo correspondente em `app/sources/`.
