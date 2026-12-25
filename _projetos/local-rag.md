---
order: 5
category: ia
tier: complementar
badge: IA LOCAL // RAG
title: Local RAG
summary: Projeto de estudo em Python que responde perguntas sobre documentos PDF com busca semântica e modelos executados localmente via Ollama.
highlight: Classificador de metadados baseado em regras que filtra a busca vetorial sem depender de LLM, e respostas acompanhadas do arquivo e da página de origem.
techs: [Python, LangChain, Ollama, ChromaDB, Nomic Embed Text, PyPDFLoader, RAG]
repo: https://github.com/GabrielSampaioS/rag
facts:
  - { value: "100%", label: "local, sem API paga" }
  - { value: "7", label: "categorias de conteúdo reconhecidas" }
  - { value: "500", label: "caracteres por chunk, com overlap de 100" }
  - { value: "8", label: "trechos recuperados por pergunta" }
modal:
  category: "IA LOCAL // RETRIEVAL-AUGMENTED GENERATION"
  description: "Aplicação de terminal para perguntar, em linguagem natural, sobre PDFs. Hoje ela consulta currículos em português e uma carta de apresentação em inglês. O objetivo é entender cada etapa de um RAG, e não só conectar um modelo a documentos. É um projeto de estudo."
  solution: "O projeto tem dois fluxos. A indexação lê os PDFs, divide o texto, classifica cada trecho e guarda vetores e metadados. A consulta classifica a pergunta com o mesmo vocabulário de categorias, busca os trechos mais prováveis e entrega só eles ao modelo. Tudo roda na máquina, pelo Ollama."
  techs: [Python 3.12, LangChain, Ollama, Qwen 3.5 4B, Nomic Embed Text, ChromaDB, PyPDFLoader, RecursiveCharacterTextSplitter, Regex, Busca vetorial, RAG]
architecture:
  text: "O ChromaDB é o ponto de contato entre os dois fluxos: a indexação escreve nele uma vez, e cada pergunta apenas consulta. O modelo de linguagem só aparece no fim, quando o contexto já foi escolhido."
  caption: "Indexação e consulta são independentes e se encontram no banco vetorial. Os dois modelos rodam no Ollama."
  diagram: |
    flowchart TD
      subgraph IDX["Indexação: só com o banco vazio"]
        A["PDFs"] --> B["Extração<br/>PyPDFLoader"]
        B --> C["Chunks de 500<br/>caracteres"]
        C --> D["Classificador<br/>por regras"]
        D --> E["Embeddings<br/>nomic-embed-text"]
      end
      E --> G[("ChromaDB<br/>vetores + metadados")]
      subgraph QRY["Consulta: a cada pergunta"]
        Q["Pergunta"] --> R["Retriever<br/>com filtro"]
        R --> L["LLM local<br/>Qwen 3.5 4B"]
        L --> S["Resposta<br/>e fontes"]
      end
      G --> R
layers:
  - { name: "document_loader.py", text: "Encontra os PDFs, extrai e limpa o texto, mantendo arquivo e página." }
  - { name: "embeddings.py", text: "Divide em chunks e configura o modelo de embeddings." }
  - { name: "metadata_classifier.py", text: "Classifica trechos e perguntas e monta o filtro da busca." }
  - { name: "vector_store.py", text: "Grava no ChromaDB e expõe o retriever com filtro." }
  - { name: "qa_chain.py", text: "Monta a cadeia de resposta e imprime as fontes." }
flows:
  - title: "Classificação de cada trecho"
    text: "Um trecho de 500 caracteres costuma misturar seções. Por isso o classificador soma pontos por categoria (título de seção pesa mais que palavra solta) e pode marcar mais de uma."
    caption: "Trechos com poucos sinais herdam a categoria do trecho anterior do mesmo documento. A seção entra como cabeçalho no texto e influencia o embedding."
    diagram: |
      flowchart TD
        A["Chunk"] --> B["Limpa e normaliza"]
        B --> C["Pontua cada<br/>categoria"]
        C --> D{"Pontuação<br/>suficiente?"}
        D -->|sim| E["Categoria principal<br/>+ secundárias"]
        D -->|não| F["Herda do<br/>chunk anterior"]
        E --> G["Cabeçalho com<br/>documento e seção"]
        F --> G
        G --> H["Embedding"]
  - title: "Busca com filtro suave"
    text: "Se a classificação da pergunta errar, um filtro rígido esconderia a resposta. Aqui o filtro só define a prioridade: quando ele traz poucos trechos, a busca é completada sem filtro."
    caption: "A busca filtrada vem primeiro; a busca geral completa o que faltar, sem repetir trechos."
    diagram: |
      flowchart TD
        P["Pergunta"] --> C{"Categoria<br/>identificada?"}
        C -->|sim| F["Busca filtrada<br/>pela categoria"]
        C -->|não| G["Busca geral"]
        F --> K{"Trouxe 8<br/>trechos?"}
        K -->|não| N["Completa com<br/>a busca geral"]
        K -->|sim| L["Contexto para o LLM"]
        N --> L
        G --> L
        L --> R["Resposta com<br/>arquivo e página"]
choices:
  - { tech: "Ollama", why: "Os documentos são pessoais. Rodar localmente evita enviar o conteúdo a terceiros e elimina o custo por chamada." }
  - { tech: "Classificador por regras", why: "Sem GPU potente nem API paga, classificar com LLM seria lento. Regras são rápidas e dá para ver exatamente por que um trecho recebeu uma categoria." }
  - { tech: "ChromaDB", why: "Persiste em disco, roda embutido e filtra por metadados na mesma consulta vetorial." }
  - { tech: "Temperatura 0", why: "O objetivo é responder com base nos trechos, e não criar variações de texto." }
decisions:
  - title: "Metadados em vez de só similaridade"
    problem: "\"Técnico de laboratório\" (cargo) e \"técnico em desenvolvimento\" (curso) ficam próximos no espaço vetorial."
    decision: "Classificar cada trecho e acrescentar documento e seção ao texto antes do embedding."
    consequence: "A busca distingue experiência de formação. Em troca, as regras são específicas para currículos e cartas."
  - title: "Fontes junto da resposta"
    problem: "Uma resposta fluente pode estar errada, e o leitor não tem como saber."
    decision: "Devolver os trechos usados, com arquivo e página."
    consequence: "Dá para conferir a resposta e descobrir se a falha foi da busca ou do modelo."
status:
  done:
    - "Ingestão de PDFs, chunking e armazenamento no ChromaDB"
    - "Classificador de metadados com múltiplas categorias por trecho"
    - "Busca com filtro por categoria e complemento sem filtro"
    - "Respostas com referência a documento e página"
  planned:
    - "Ordenação por data para perguntas como \"primeiro emprego\""
    - "Métricas de recuperação (Precision@K e Recall@K)"
    - "Busca híbrida com BM25 e reranking"
    - "Chunking estrutural e testes automatizados"
evidence:
  - { label: "README do projeto", url: "https://github.com/GabrielSampaioS/rag/blob/main/readme.md" }
  - { label: "Classificador de metadados", url: "https://github.com/GabrielSampaioS/rag/blob/main/src/metadata_classifier.py" }
  - { label: "Retriever com filtro", url: "https://github.com/GabrielSampaioS/rag/blob/main/src/vector_store.py" }
---
