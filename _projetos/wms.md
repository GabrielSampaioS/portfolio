---
# Repositório privado: descreva só arquitetura e escolhas técnicas. Nada de links, nome da empresa, endereços ou credenciais.
order: 1
category: backend
tier: principal
badge: EM USO REAL
title: "WMS: Gestão de Oficinas"
summary: Sistema web multiempresa para oficinas, do pedido de orçamento à entrega do veículo. API em Node.js e TypeScript com PostgreSQL e painel em Angular, em uso em uma empresa.
highlight: "Isolamento entre empresas garantido em três níveis (token, consulta e chave estrangeira composta) e ordem de serviço modelada como máquina de estados no domínio."
techs: [Node.js, TypeScript, PostgreSQL, Drizzle ORM, Angular, Docker, GitHub Actions]
private: true
private_note: "O código é privado porque o sistema está em uso em uma empresa. Esta página mostra a arquitetura e as decisões técnicas, sem dados do cliente."
facts:
  - { value: "420", label: "testes automatizados na API" }
  - { value: "3", label: "níveis de isolamento entre empresas" }
  - { value: "8", label: "status no ciclo da ordem de serviço" }
  - { value: "3", label: "dependências de produção na API" }
modal:
  category: "SISTEMA EM PRODUÇÃO // GESTÃO DE OFICINAS"
  description: "WMS aqui é Workshop Management System. O sistema reúne clientes, veículos, mecânicos, catálogo de serviços, pedidos de orçamento e ordens de serviço (OS). O cliente pede o orçamento em uma página pública; a oficina acompanha o pedido, transforma em OS, registra peças e mão de obra, controla o andamento e gera o PDF para assinatura."
  solution: "São duas aplicações separadas: uma API REST em Clean Architecture e um painel em Angular. As regras de negócio ficam só na API. O painel exibe o que ela permite, inclusive os próximos status válidos de cada OS, e por isso não duplica regra. Uma mesma instalação atende várias empresas, cada uma com seus usuários e dados isolados."
  techs: [Node.js 22, TypeScript, PostgreSQL 16, Drizzle ORM, Angular 20, Signals, RxJS, JWT, scrypt, pdfmake, Docker, Docker Compose, GitHub Actions, node:test, Karma, Jasmine]
architecture:
  text: "As dependências apontam para dentro: o domínio não conhece HTTP, banco nem biblioteca de PDF. A aplicação define portas (interfaces) e a infraestrutura as implementa. Um único módulo de composição liga as peças."
  caption: "O painel e a página pública consomem a API. Dentro dela, a apresentação chama os casos de uso, que usam o domínio e as portas implementadas pela infraestrutura."
  diagram: |
    flowchart TD
      P["Página pública<br/>de orçamento"] --> H
      W["Painel Angular<br/>oficina e administração"] --> H
      subgraph API["API REST"]
        H["Apresentação<br/>rotas, controllers, validação"] --> U["Aplicação<br/>casos de uso, DTOs"]
        U --> D["Domínio<br/>entidades e regras"]
        U --> T["Portas<br/>interfaces"]
        I["Infraestrutura<br/>repositórios, JWT, PDF"] -. implementa .-> T
      end
      I --> DB[("PostgreSQL")]
layers:
  - { name: "Domínio", text: "Entidades como a OS, com regras de status, edição e valores. Também valida CPF, CNPJ e telefone." }
  - { name: "Aplicação", text: "Um caso de uso por classe, DTOs de entrada e saída, política de permissões e as portas de repositório, relógio, ids e PDF." }
  - { name: "Infraestrutura", text: "Repositórios em PostgreSQL e em memória, transações, tokens, hash de senha e geração de PDF." }
  - { name: "Apresentação", text: "Traduz HTTP para casos de uso e erros de domínio para códigos de resposta. Não contém regra de negócio." }
  - { name: "Painel Angular", text: "Componentes standalone, signals, rotas sob demanda, guards por perfil e interceptors de autenticação e erro." }
flows:
  - title: "Ciclo de vida da ordem de serviço"
    text: "As transições permitidas ficam em uma tabela dentro da entidade. Qualquer mudança fora dela é recusada, a execução só começa com um mecânico atribuído e a OS concluída não aceita mais edição. Cada troca grava quem fez e quando."
    caption: "Da abertura à entrega, com retorno para execução quando falta peça ou a revisão reprova. O cancelamento é possível até a etapa de peças; em revisão, a OS só volta para execução ou é concluída."
    diagram: |
      stateDiagram-v2
        direction TB
        state "Aberta" as A
        state "Aguardando execução" as B
        state "Em execução" as C
        state "Aguardando peças" as D
        state "Em revisão" as E
        state "Concluída" as F
        state "Entregue" as G
        [*] --> A
        A --> B
        B --> C: com mecânico
        C --> D
        D --> C
        C --> E
        E --> C
        E --> F
        F --> G
        G --> [*]
  - title: "Do pedido de orçamento à OS"
    text: "Converter um pedido em OS mexe em cliente, veículo, OS e no próprio pedido. Tudo acontece em uma transação (Unit of Work): ou as quatro gravações entram, ou nenhuma. Uma restrição única no banco impede que o mesmo pedido gere duas OS."
    caption: "O caso de uso reaproveita cliente e veículo já cadastrados, cria o que falta, abre a OS e marca o pedido como convertido na mesma transação."
    diagram: |
      flowchart TD
        A["Pedido de orçamento"] --> B{"Já virou OS ou<br/>foi cancelado?"}
        B -->|sim| X["Recusa"]
        B -->|não| T["Inicia a transação"]
        T --> C{"Cliente já<br/>cadastrado?"}
        C -->|sim| V{"Veículo já<br/>cadastrado?"}
        C -->|não| N["Cria cliente<br/>e veículo"]
        V -->|não| M["Cria veículo"]
        V -->|sim| O
        N --> O["Gera o número<br/>e abre a OS"]
        M --> O
        O --> K["Marca o pedido<br/>como convertido"]
        K --> Z["Commit"]
  - title: "Isolamento entre empresas"
    text: "A empresa nunca vem do corpo nem da URL: sai do token e é conferida no banco a cada requisição. As consultas filtram por empresa e, se um erro de código escapar, as chaves estrangeiras compostas impedem que uma OS aponte para cliente, veículo ou mecânico de outra."
    caption: "Três barreiras independentes: o token identifica a empresa, o repositório filtra por ela e o banco recusa referências cruzadas."
    diagram: |
      flowchart TD
        R["Requisição"] --> A{"1. Token válido e<br/>empresa ativa?"}
        A -->|não| E1["Não autorizado"]
        A -->|sim| P{"Perfil tem<br/>permissão?"}
        P -->|não| E2["Proibido"]
        P -->|sim| Q["2. Consulta filtrada<br/>pela empresa do token"]
        Q -->|dado de outra empresa| E3["Não encontrado"]
        Q --> G["3. Gravação com chave<br/>estrangeira composta"]
        G --> OK["Resposta"]
choices:
  - { tech: "PostgreSQL", why: "O domínio é relacional e precisa de transações. Restrições, CHECKs e chaves compostas fazem o banco proteger as regras junto com o código." }
  - { tech: "Drizzle ORM", why: "Schema em TypeScript e migrations em SQL versionado, que dá para revisar antes de aplicar. As consultas continuam próximas do SQL." }
  - { tech: "HTTP nativo do Node", why: "Roteador próprio e pequeno em vez de framework. A API tem só três dependências de produção (Drizzle, pg e pdfmake), o que reduz a superfície a manter e auditar." }
  - { tech: "Angular", why: "Formulários reativos, rotas com guards e injeção de dependências já resolvidos, em um painel com muitos cadastros e perfis de acesso." }
  - { tech: "Valores em centavos", why: "Dinheiro é sempre número inteiro. A formatação em reais acontece só na exibição, sem erro de arredondamento de ponto flutuante." }
decisions:
  - title: "Número da OS sem duplicidade"
    problem: "Duas pessoas abrindo OS ao mesmo tempo poderiam receber o mesmo número se ele viesse de um contar + 1."
    decision: "Um contador por empresa e ano, incrementado de forma atômica no PostgreSQL (INSERT com ON CONFLICT DO UPDATE)."
    consequence: "Numeração sequencial por empresa, segura sob concorrência, com restrição única como segunda garantia."
  - title: "Regra de status só na API"
    problem: "Repetir no painel quais status são válidos criaria duas fontes de verdade."
    decision: "A API devolve em cada OS as transições permitidas, e o painel só mostra essas opções."
    consequence: "Mudar o fluxo da oficina exige alterar um único lugar."
  - title: "PDF atrás de uma porta"
    problem: "Acoplar o caso de uso à biblioteca de PDF dificulta testar e trocar a ferramenta."
    decision: "O caso de uso monta um documento de dados puros e o entrega a uma interface. Só a infraestrutura conhece o pdfmake."
    consequence: "O conteúdo é testado sem gerar arquivo, e a geração pode ir para uma fila no futuro sem mudar a regra."
  - title: "Histórico de migrations protegido"
    problem: "O Drizzle decide o que aplicar pela data registrada. Editar uma migration já aplicada pode fazê-la rodar de novo."
    decision: "Um script compara o histórico com a branch principal no CI e com o banco antes de migrar."
    consequence: "O CI reprova o pull request que alterar uma migration existente. Correção é sempre uma migration nova."
quality:
  text: "O mesmo contrato de testes roda contra o repositório em memória e contra um PostgreSQL real, o que garante que os dois se comportam igual. O build só acontece depois que todas as etapas anteriores passam."
  caption: "Pipeline da API no GitHub Actions: qualidade, banco e segurança em paralelo, depois os testes, o build da imagem e, na branch principal, as migrations."
  diagram: |
    flowchart TD
      A["Pull request"] --> Q["Lint e tipos"]
      A --> M["Schema e<br/>migrations"]
      A --> S["Auditoria de<br/>dependências"]
      Q --> T["Testes: unitários,<br/>integração com PostgreSQL, E2E"]
      M --> T
      T --> B["Build e<br/>imagem Docker"]
      S --> B
      B -->|merge na main| D["Migrations<br/>em produção"]
  items:
    - "Teste de contrato de rotas: toda rota nova exige autenticação, a menos que seja declarada pública"
    - "Testes de isolamento: uma empresa sempre recebe \"não encontrado\" ao pedir dados de outra"
    - "Teste de mutação semanal, que altera o código de propósito para medir se a suíte percebe"
    - "Senhas com scrypt e salt por usuário, e limite de tentativas nas rotas públicas"
    - "Painel com testes em Karma e Jasmine e pipeline própria"
status:
  done:
    - "Clientes, veículos, mecânicos e catálogo de serviços"
    - "Ordens de serviço com itens, histórico e PDF"
    - "Página pública de orçamento e conversão em OS"
    - "Administração de empresas, usuários e perfis"
  planned:
    - "Inspeção técnica do veículo com fotos (em desenvolvimento)"
    - "Peças e estoque, financeiro e relatórios"
    - "Controle de edição simultânea da mesma OS"
---
