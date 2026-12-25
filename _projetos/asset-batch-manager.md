---
order: 4
category: mobile
tier: complementar
badge: FLUTTER // FIREBASE
title: Gestão e Rastreabilidade de Ativos
summary: App Flutter para registrar lotes de ativos com leitura de QR Code e coletores Zebra, usando Firebase Auth e Firestore.
highlight: Lote e itens são gravados juntos em um WriteBatch do Firestore, e a tela só oferece os status permitidos para cada tipo de ativo.
techs: [Flutter, Dart, Provider, go_router, Firebase Auth, Cloud Firestore, Zebra DataWedge]
repo: https://github.com/GabrielSampaioS/asset-batch-manager
facts:
  - { value: "6", label: "tipos de ativo, cada um com seus status" }
  - { value: "2", label: "formas de leitura: câmera e coletor Zebra" }
  - { value: "1", label: "gravação atômica por lote" }
  - { value: "4", label: "camadas: tela, aplicação, domínio e dados" }
modal:
  category: "APLICATIVO MOBILE // RASTREABILIDADE"
  description: "Em laboratórios, equipamentos, amostras, vidrarias e documentos mudam de situação o tempo todo, e registrar um a um é lento e sujeito a erro. O app registra essas mudanças em lote: escolhe o tipo de ativo, lê os códigos e grava tudo de uma vez. É um projeto pessoal, e o backend é o próprio Firebase."
  solution: "O domínio define contratos de repositório e de leitor, e a camada de dados os implementa com Firebase, câmera e Zebra. Cada lote (Batch) guarda quem registrou, a empresa, o status e a quantidade; os itens ficam em uma subcoleção. Cadastro e login por e-mail conferem se a empresa existe e se o domínio do e-mail é permitido."
  techs: [Flutter, Dart, Provider, go_router, Firebase Auth, Google Sign-In, Cloud Firestore, WriteBatch, UUID, QR Code, Zebra DataWedge]
architecture:
  text: "A arquitetura separa o que o negócio precisa (ler um código, salvar um lote) de como isso é feito. Trocar o leitor ou o banco significa escrever outra implementação do mesmo contrato."
  caption: "As telas usam controllers, que chamam casos de uso. Os contratos do domínio são implementados na camada de dados com Firebase, câmera e Zebra DataWedge."
  diagram: |
    flowchart TD
      T["Telas Flutter<br/>presentation"] --> C["Controllers<br/>application"]
      C --> U["Casos de uso<br/>domain"]
      U --> K["Contratos<br/>repositório e leitor"]
      F["Firestore e<br/>Firebase Auth"] -. implementa .-> K
      Q["Leitor de QR<br/>pela câmera"] -. implementa .-> K
      Z["Coletor Zebra<br/>DataWedge"] -. implementa .-> K
layers:
  - { name: "presentation", text: "Telas, componentes e tradução de erros em mensagens para o usuário." }
  - { name: "application", text: "Controllers com o estado da tela, como a lista de itens do lote em edição." }
  - { name: "domain", text: "Tipos de ativo, regras de status, casos de uso e contratos." }
  - { name: "data", text: "Firebase Auth, Firestore, câmera e DataWedge." }
  - { name: "app", text: "Rotas, tema e factories que montam as dependências." }
flows:
  - title: "Registro de um lote"
    text: "As duas formas de leitura chegam ao mesmo ponto. O coletor Zebra envia os códigos por um stream, sem tocar na tela, e a câmera lê um QR Code por vez. Código repetido no lote é recusado antes de entrar na lista."
    caption: "Da escolha do tipo de ativo à gravação atômica do lote com seus itens."
    diagram: |
      flowchart TD
        A["Escolhe o<br/>tipo de ativo"] --> S["Escolhe um status<br/>permitido para o tipo"]
        S --> Q["Lê com a câmera"]
        S --> Z["Lê com o Zebra"]
        Q --> D{"Código já<br/>está no lote?"}
        Z --> D
        D -->|sim| X["Recusa o item"]
        D -->|não| L["Adiciona à lista"]
        L --> V{"Tem itens<br/>e status?"}
        V -->|não| Y["Não grava"]
        V -->|sim| W["WriteBatch:<br/>lote + itens"]
        W --> F[("Firestore")]
choices:
  - { tech: "Flutter", why: "Interface e regras em uma só linguagem, com plugins para câmera e para o DataWedge dos coletores Zebra." }
  - { tech: "Firebase", why: "Autenticação e banco prontos deixaram o esforço no domínio e na leitura dos códigos." }
  - { tech: "Provider + ChangeNotifier", why: "Suficiente para o estado de um formulário, sem a estrutura extra de soluções maiores." }
  - { tech: "Sealed classes", why: "Cada resultado de login é um tipo. O compilador avisa se a tela deixar algum caso sem tratamento." }
decisions:
  - title: "Gravação atômica de lote e itens"
    problem: "Gravar o lote e os itens separadamente pode deixar o lote sem itens se algo falhar."
    decision: "Usar um WriteBatch do Firestore para salvar o lote e todos os itens juntos."
    consequence: "Ou tudo é salvo, ou nada é; ids UUID evitam colisão ao criar registros no dispositivo."
  - title: "Leitores atrás de contratos"
    problem: "Câmera e coletor funcionam de formas opostas: uma responde a um toque, o outro envia dados quando quer."
    decision: "Um contrato que devolve um código (câmera) e outro que expõe um stream (Zebra), ambos entregando ao mesmo controller."
    consequence: "A regra de item repetido é uma só, e a tela não sabe de onde o código veio."
status:
  done:
    - "Login com e-mail e Google"
    - "Criação de lotes com itens em WriteBatch"
    - "Status por tipo de ativo"
    - "Leitura por QR Code e por coletor Zebra"
  planned:
    - "Sincronização robusta e resolução de conflitos offline"
    - "Integração com um banco central corporativo"
    - "Testes automatizados (hoje só o widget_test padrão)"
evidence:
  - { label: "README do projeto", url: "https://github.com/GabrielSampaioS/asset-batch-manager/blob/main/README.md" }
  - { label: "Regras de status por ativo", url: "https://github.com/GabrielSampaioS/asset-batch-manager/blob/main/lib/domain/enums/asset_status_rules.dart" }
  - { label: "Gravação em WriteBatch", url: "https://github.com/GabrielSampaioS/asset-batch-manager/blob/main/lib/data/batch/firestore_batch_repository.dart" }
  - { label: "Código em lib/", url: "https://github.com/GabrielSampaioS/asset-batch-manager/tree/main/lib" }
---
