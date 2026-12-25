---
order: 3
category: backend
tier: principal
badge: EVENT SOURCING
title: LedgerFlow
summary: API de crédito ("fiado") em Node.js e TypeScript. Cada operação vira um evento imutável e o saldo é reconstruído a partir desses eventos.
highlight: Event Sourcing com eventos imutáveis (ClienteCadastrado, DividaRegistrada, PagamentoEfetuado), taxas por Strategy/Factory e CI com lint, testes, build e imagem Docker.
techs: [Node.js, TypeScript, Express, MongoDB, Mongoose, JWT, Docker, Nginx, GitHub Actions]
repo: https://github.com/GabrielSampaioS/LedgerFlow
facts:
  - { value: "3", label: "tipos de evento formam o histórico do cliente" }
  - { value: "29", label: "testes unitários, de integração e E2E" }
  - { value: "2", label: "instâncias da API atrás do Nginx" }
  - { value: "5", label: "jobs no pipeline de CI" }
modal:
  category: "SISTEMA BACKEND // EVENT SOURCING & CRÉDITO"
  description: "Pequenos comércios que vendem fiado precisam responder \"por que o cliente deve este valor?\", e não só quanto ele deve. O LedgerFlow registra dívidas e pagamentos como eventos e mostra o caminho completo até o saldo. É um projeto pessoal de estudo."
  solution: "Nenhum saldo é gravado. Cada operação acrescenta um evento em ordem de data, e o contrato do repositório só permite salvar e consultar: não existe alterar nem excluir. Para saber o saldo, a entidade Cliente é reconstruída a partir dos eventos. As rotas de clientes exigem JWT, e as senhas usam PBKDF2 com salt."
  techs: [Node.js, TypeScript, Express 5, MongoDB 7, Mongoose, JWT, PBKDF2, Docker, Docker Compose, Nginx, GitHub Actions, Supertest, ESLint]
architecture:
  text: "A aplicação não guarda sessão em memória: o estado está no MongoDB e a identidade está no token. Por isso qualquer instância atende qualquer requisição, e o Nginx pode distribuir a carga entre elas."
  caption: "Ambiente local com Docker Compose: o Nginx alterna entre duas instâncias da API, que compartilham o mesmo banco de eventos."
  diagram: |
    flowchart TD
      C["Cliente HTTP"] --> N["Nginx<br/>round-robin"]
      N --> A1["API 1"]
      N --> A2["API 2"]
      A1 --> H
      A2 --> H
      subgraph DENTRO["Dentro de cada instância"]
        H["Rotas, controllers e JWT"] --> U["Casos de uso"]
        U --> D["Domínio<br/>eventos e taxas"]
        U --> R["Repositório<br/>de eventos"]
      end
      R --> M[("MongoDB 7")]
layers:
  - { name: "interfaces", text: "Rotas e controllers. O middleware de JWT protege as rotas de clientes." }
  - { name: "application/useCases", text: "Criar cliente, registrar dívida, registrar pagamento, obter histórico e localizar clientes." }
  - { name: "domain", text: "Entidade Cliente, tipos de evento, validações, estratégias de taxa e contratos de repositório." }
  - { name: "infrastructure", text: "Repositórios no MongoDB via Mongoose e hash de senha." }
flows:
  - title: "Registro de um pagamento"
    text: "O caso de uso confirma que o cliente existe, pede ao domínio o cálculo da taxa da forma de pagamento e grava um novo evento. Nada que já foi gravado é alterado."
    caption: "A Factory escolhe a estratégia de taxa conforme a forma de pagamento, e o resultado vira um evento PagamentoEfetuado."
    diagram: |
      flowchart TD
        A["POST pagamento"] --> B{"JWT válido?"}
        B -->|não| X1["401"]
        B -->|sim| C{"Cliente tem<br/>eventos?"}
        C -->|não| X2["404"]
        C -->|sim| F["TaxaStrategyFactory"]
        F --> P["Pix"]
        F --> D["Dinheiro"]
        F --> K["Crédito"]
        P --> E["Evento<br/>PagamentoEfetuado"]
        D --> E
        K --> E
        E --> S[("Acrescenta<br/>no MongoDB")]
        S --> R["201"]
  - title: "Reconstrução do saldo"
    text: "O histórico é lido em ordem de data e reaplicado. Cada dívida soma, cada pagamento abate, e a resposta traz o saldo junto com os eventos que o explicam."
    caption: "Exemplo: dívida de R$ 80, dívida de R$ 40 e pagamento de R$ 50 resultam em saldo devedor de R$ 70."
    diagram: |
      flowchart TD
        E1["ClienteCadastrado<br/>saldo 0"] --> E2["DividaRegistrada 80<br/>saldo 80"]
        E2 --> E3["DividaRegistrada 40<br/>saldo 120"]
        E3 --> E4["PagamentoEfetuado 50<br/>saldo 70"]
        E4 --> S(["Saldo devedor: R$ 70<br/>com histórico completo"])
choices:
  - { tech: "MongoDB", why: "Cada tipo de evento tem um conteúdo diferente. O documento aceita essa variação sem uma tabela por tipo." }
  - { tech: "União de tipos no TypeScript", why: "O tipo do evento define quais campos ele carrega. Um evento montado errado não compila." }
  - { tech: "Interfaces separadas", why: "Quem grava depende de EventStore e quem consulta depende de EventReader. Cada caso de uso enxerga só o que usa." }
  - { tech: "Nginx + Docker Compose", why: "Permite verificar, na própria máquina, que a API funciona com mais de uma instância." }
decisions:
  - title: "Event Sourcing em vez de saldo atualizado"
    problem: "Um saldo sobrescrito perde o histórico e dificulta a auditoria."
    decision: "Gravar só eventos imutáveis e calcular o saldo reaplicando-os."
    consequence: "Histórico completo e auditável; a leitura do saldo custa mais conforme os eventos crescem (sem snapshots por enquanto)."
  - title: "Taxas por Strategy e Factory"
    problem: "Cada forma de pagamento tem uma regra de taxa diferente."
    decision: "Uma estratégia por forma de pagamento, escolhida por uma Factory."
    consequence: "Uma forma nova entra como mais uma classe, sem alterar o cálculo das outras."
quality:
  text: "O pipeline roda a cada pull request para a main. O build depende dos três jobs anteriores, e a imagem só é construída depois dele."
  caption: "Lint, testes unitários e testes com MongoDB rodam em paralelo; depois vêm o build e a imagem Docker."
  diagram: |
    flowchart TD
      P["Pull request"] --> L["Lint"]
      P --> U["Testes<br/>unitários"]
      P --> I["Integração e E2E<br/>com MongoDB 7"]
      L --> B["Build"]
      U --> B
      I --> B
      B --> D["Imagem Docker<br/>para o Docker Hub"]
status:
  done:
    - "Eventos imutáveis e reconstrução de saldo"
    - "Autenticação JWT (registro e login) nas rotas de clientes"
    - "Testes unitários, de integração e E2E, com CI até a imagem Docker"
    - "Nginx com duas instâncias da API em ambiente local"
  planned:
    - "Chave de idempotência nos pagamentos (ainda não existe)"
    - "Snapshots de saldo para históricos longos"
    - "Validação com Zod, documentação Swagger e CQRS"
examples:
  - title: "Registrar um pagamento"
    request: "POST /clientes/{clienteId}/pagamentos\nAuthorization: Bearer <token>\nContent-Type: application/json\n\n{\n  \"valor\": 50,\n  \"forma_pagamento\": \"PIX\"\n}"
    response: "201 Created\n{\n  \"message\": \"Pagamento registrado\",\n  \"type\": \"PAGAMENTO_CRIADO\",\n  \"data\": {\n    \"valor\": 50,\n    \"forma_pagamento\": \"PIX\"\n  }\n}"
evidence:
  - { label: "README do projeto", url: "https://github.com/GabrielSampaioS/LedgerFlow/blob/main/README.md" }
  - { label: "Entidade Cliente (saldo por eventos)", url: "https://github.com/GabrielSampaioS/LedgerFlow/blob/main/src/domain/entities/Cliente.ts" }
  - { label: "Pipeline de CI", url: "https://github.com/GabrielSampaioS/LedgerFlow/blob/main/.github/workflows/ci.yml" }
  - { label: "Docker Compose de infraestrutura (Nginx)", url: "https://github.com/GabrielSampaioS/LedgerFlow/blob/main/docker-compose.infra.yml" }
  - { label: "Testes", url: "https://github.com/GabrielSampaioS/LedgerFlow/tree/main/test" }
---
