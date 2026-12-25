---
order: 2
category: backend
tier: principal
badge: API REST // DDD
title: Cinema Reservation System
summary: API REST para cinemas, filmes, salas, sessões, assentos e reservas, feita com Node.js, TypeScript, Express 5, Prisma e PostgreSQL, organizada por domínios com Clean Architecture.
highlight: Cada domínio tem a mesma estrutura (domain, dto, mapper, use-case) e recebe o repositório por injeção; a reserva nasce como PENDING com prazo de 15 minutos.
techs: [Node.js, TypeScript, Express, Prisma ORM, PostgreSQL, Docker Compose, Clean Architecture, DDD]
repo: https://github.com/GabrielSampaioS/cinema-reservation-system
facts:
  - { value: "7", label: "domínios com a mesma estrutura" }
  - { value: "34", label: "testes E2E com node:test e Supertest" }
  - { value: "15 min", label: "de prazo gravado em cada reserva" }
  - { value: "8", label: "tabelas relacionais no PostgreSQL" }
modal:
  category: "SISTEMA BACKEND // GESTÃO DE RESERVAS"
  description: "API que cobre o caminho até uma reserva: cinema, sala, assento, filme, sessão, cliente e reserva. É um projeto pessoal de estudo de arquitetura, sem usuários reais, e o foco é organizar um backend que cresce em número de domínios sem virar um bloco só."
  solution: "O código é dividido por domínio, e não por tipo de arquivo. Cada caso de uso é uma classe que recebe a interface do repositório no construtor. Prisma e Express ficam em src/infrastructure, e as factories em src/main montam repositório, casos de uso, controller e rotas de cada domínio."
  techs: [Node.js, TypeScript, Express 5, Prisma 7, PostgreSQL 17, Docker Compose, node:test, Supertest, Pino, ESLint, Prettier, Postman]
architecture:
  text: "Uma requisição atravessa sempre as mesmas etapas, em qualquer domínio. Quem aprende a ler o módulo de filmes sabe ler o de reservas."
  caption: "A rota chama o controller, que aciona um caso de uso. O caso de uso depende da interface do repositório, implementada com Prisma, e um mapper converte o resultado em DTO de resposta."
  diagram: |
    flowchart TD
      C["Cliente HTTP"] --> R["Rotas e controller<br/>infrastructure/http"]
      R --> U["Caso de uso<br/>application/domínio"]
      U --> I["Interface do<br/>repositório"]
      P["Repositório Prisma<br/>infrastructure/database"] -. implementa .-> I
      P --> DB[("PostgreSQL 17")]
      U --> M["Mapper<br/>entidade para DTO"]
      M --> S["Resposta JSON"]
      F["Factories<br/>src/main"] -. monta .-> R
layers:
  - { name: "infrastructure/http", text: "Rotas e controllers Express, que só traduzem HTTP." }
  - { name: "application/<domínio>/use-case", text: "Uma classe por ação, como criar, buscar, atualizar ou excluir." }
  - { name: "application/<domínio>/domain, dto, mapper", text: "Contrato do repositório, formatos de entrada e saída e conversões." }
  - { name: "infrastructure/database/prisma", text: "Implementação dos repositórios e acesso ao PostgreSQL." }
  - { name: "main/factories", text: "Composição manual das dependências, sem framework de injeção." }
flows:
  - title: "Criação de uma reserva"
    text: "O cliente informa sessão, assento e quem está reservando. O status e o prazo são definidos pelo caso de uso, e não aceitos do corpo da requisição."
    caption: "O caso de uso define PENDING e o prazo de 15 minutos, grava pelo repositório e devolve o DTO. A confirmação usa PATCH na mesma reserva."
    diagram: |
      sequenceDiagram
        participant C as Cliente
        participant H as Controller
        participant U as Caso de uso
        participant D as PostgreSQL
        C->>H: POST /booking
        H->>U: execute(dados)
        Note over U: status PENDING<br/>expira em 15 min
        U->>D: grava a reserva
        D-->>U: reserva criada
        U-->>H: DTO de resposta
        H-->>C: 201 Created
        C->>H: PATCH /booking/:id
        H-->>C: 200 com novo status
  - title: "Modelo de dados"
    text: "A reserva é o ponto de encontro do modelo: liga um cliente a um assento em uma sessão. O assento pertence à sala, e a sessão une filme e sala, com horário e preço."
    caption: "Relações entre as oito tabelas. Theatre tem salas, Room tem assentos e sessões, e Booking referencia cliente, sessão, assento e status."
    diagram: |
      erDiagram
        THEATRE ||--o{ ROOM : tem
        ROOM ||--o{ SEAT : tem
        ROOM ||--o{ SESSION : recebe
        MOVIE ||--o{ SESSION : exibido
        SESSION ||--o{ BOOKING : gera
        SEAT ||--o{ BOOKING : ocupa
        CLIENT ||--o{ BOOKING : faz
        STATUS ||--o{ BOOKING : define
choices:
  - { tech: "Prisma + PostgreSQL", why: "O modelo é relacional, com muitas chaves estrangeiras. O schema gera tipos para o TypeScript e as migrations ficam versionadas." }
  - { tech: "Express 5", why: "Erros em handlers assíncronos chegam ao middleware central sem try/catch em cada rota." }
  - { tech: "node:test + Supertest", why: "Runner nativo do Node. Os testes sobem a aplicação e passam por HTTP até o banco." }
  - { tech: "Pino", why: "Erros da aplicação e de segurança vão para arquivos separados, com senha e token ocultados do log." }
decisions:
  - title: "Reserva criada como PENDING com prazo"
    problem: "Um assento não deve ficar preso indefinidamente por uma reserva não concluída."
    decision: "A reserva é criada com status PENDING e expiresAt igual a agora + 15 minutos."
    consequence: "O prazo já é gravado, mas a expiração automática ainda não existe (veja Planejado)."
  - title: "Poucos endpoints para mudar o estado"
    problem: "Um endpoint por ação (confirmar, cancelar) infla a API."
    decision: "PATCH na própria reserva recebe o novo status no corpo."
    consequence: "API menor e previsível. A validação de quais mudanças de status são permitidas ainda está planejada."
  - title: "Organização por domínio"
    problem: "Pastas por tipo (controllers, services, models) espalham uma mesma regra pelo projeto."
    decision: "Cada domínio agrupa contrato, DTOs, mapper e casos de uso."
    consequence: "Mais arquivos por funcionalidade, em troca de mudanças concentradas em uma pasta."
quality:
  text: "Os testes E2E cobrem os sete domínios e limpam o banco antes de cada caso. Factories e helpers criam os dados de apoio, como cinema, sala e sessão para testar uma reserva."
  items:
    - "Testes E2E de cinema, sala, assento, filme, sessão, cliente e reserva"
    - "Coleção do Postman versionada no repositório"
    - "ESLint e Prettier configurados"
status:
  done:
    - "CRUD dos sete domínios"
    - "Reserva com status PENDING e expiresAt de 15 minutos"
    - "Testes E2E por domínio e coleção do Postman"
    - "Logs de erro com Pino e PostgreSQL via Docker Compose"
  planned:
    - "Expiração automática de reservas PENDING"
    - "Controle de concorrência (lock e unicidade sessão + assento) para evitar reserva duplicada"
    - "Validação das transições de status"
    - "Validação de entrada com Zod e autenticação"
    - "Cache e filas (Redis, RabbitMQ)"
evidence:
  - { label: "README do projeto", url: "https://github.com/GabrielSampaioS/cinema-reservation-system/blob/main/readme.md" }
  - { label: "Caso de uso: criar reserva", url: "https://github.com/GabrielSampaioS/cinema-reservation-system/blob/main/src/application/booking/use-case/CreateBookingUseCase.ts" }
  - { label: "Modelo de dados (Prisma)", url: "https://github.com/GabrielSampaioS/cinema-reservation-system/blob/main/prisma/schema.prisma" }
  - { label: "Testes E2E", url: "https://github.com/GabrielSampaioS/cinema-reservation-system/tree/main/test/e2e" }
---
