---
order: 6
category: frontend
tier: complementar
badge: SITE INSTITUCIONAL
title: Máximo Motorsport
summary: Site institucional responsivo de uma oficina especializada em UTVs, em português e inglês, com tema claro e escuro, galeria e imagens otimizadas.
highlight: HTML, CSS e JavaScript puros em ES Modules, com tradução, temas e componentes acessíveis por teclado escritos sem framework.
techs: [HTML5, CSS3, JavaScript, Git, GitHub Pages]
repo: https://github.com/maximomotorsportbr-jpg/MaximoMotorsportHomePage-
demo: https://maximomotorsportbr-jpg.github.io/MaximoMotorsportHomePage-/
facts:
  - { value: "0", label: "frameworks ou etapa de build" }
  - { value: "2", label: "idiomas: português e inglês" }
  - { value: "2", label: "temas: escuro e claro" }
  - { value: "3", label: "módulos JavaScript" }
modal:
  category: "FRONT-END // SITE INSTITUCIONAL"
  description: "Site de um cliente real, que apresenta serviços, projetos e a marca da oficina e leva o visitante ao WhatsApp, ao Instagram ou ao e-mail. Precisa carregar bem no celular e ser simples de manter."
  solution: "Uma página estática publicada no GitHub Pages. O conteúdo fica no HTML com marcadores de tradução, e o JavaScript cuida do que é interativo: idioma, tema, galeria, ampliação de imagens e links de contato. Contatos e redes ficam em um único objeto de configuração."
  techs: [HTML5, CSS3, JavaScript, ES Modules, IntersectionObserver, localStorage, WebP, Lazy Loading, ARIA, Open Graph, Git, GitHub Pages]
architecture:
  text: "Para um site de uma página, um framework traria mais manutenção do que benefício. A organização vem da separação em módulos: um com os textos, um com o seletor reutilizável e um que inicializa a página."
  caption: "O main.js importa as traduções e o componente de seleção, monta cabeçalho e rodapé e liga os comportamentos ao HTML."
  diagram: |
    flowchart TD
      G["GitHub Pages"] --> H["index.html"]
      H --> C["main.css<br/>variáveis por tema"]
      H --> M["main.js"]
      T["translations.js<br/>textos PT e EN"] --> M
      D["dropdown.js<br/>seletor acessível"] --> M
      M --> A["Cabeçalho e rodapé"]
      M --> B["Galeria e<br/>ampliação de fotos"]
      M --> L["Links de contato"]
flows:
  - title: "Tema e idioma sem piscar"
    text: "Se a preferência salva fosse lida só no fim do carregamento, quem escolheu o tema claro veria um flash escuro a cada visita. Um script curto no início da página aplica a escolha antes de o navegador pintar a tela."
    caption: "A preferência salva é aplicada antes da primeira pintura; depois, os módulos traduzem os textos e respondem às trocas."
    diagram: |
      flowchart TD
        A["Abre a página"] --> B["Script inicial lê<br/>a preferência salva"]
        B --> C["Aplica o tema"]
        C --> D["Navegador<br/>pinta a tela"]
        D --> E["main.js traduz<br/>textos e atributos"]
        E --> F{"Visitante troca<br/>tema ou idioma?"}
        F -->|sim| G["Atualiza a página<br/>e salva a escolha"]
        G --> F
choices:
  - { tech: "Sem framework", why: "O site é estático e pequeno. Qualquer pessoa consegue editar o HTML, e não há dependências para atualizar." }
  - { tech: "WebP + lazy loading", why: "As fotos são o conteúdo mais pesado. O formato reduz o tamanho, e as que estão fora da tela só carregam quando necessário." }
  - { tech: "IntersectionObserver", why: "Marca a seção atual no menu e anima as fotos sem escutar cada evento de rolagem." }
decisions:
  - title: "Seletor próprio e acessível"
    problem: "O seletor nativo não acompanhava o visual, e versões estilizadas costumam perder o uso por teclado."
    decision: "Criar um componente com papéis ARIA, setas, Home, End, Enter e Esc."
    consequence: "Tema e idioma usam o mesmo componente e funcionam com mouse, toque e teclado."
  - title: "Respeito a quem reduz animações"
    problem: "Movimento na tela incomoda ou faz mal a parte das pessoas."
    decision: "Consultar prefers-reduced-motion no CSS e no JavaScript."
    consequence: "As fotos aparecem sem animação para quem configurou o sistema assim."
status:
  done:
    - "Site publicado, responsivo e em dois idiomas"
    - "Galeria com miniaturas, setas e ampliação de imagens"
    - "Imagem e textos de compartilhamento (Open Graph)"
  planned:
    - "Reduzir o peso do vídeo institucional"
evidence:
  - { label: "README do projeto", url: "https://github.com/maximomotorsportbr-jpg/MaximoMotorsportHomePage-/blob/main/README.md" }
  - { label: "Seletor acessível", url: "https://github.com/maximomotorsportbr-jpg/MaximoMotorsportHomePage-/blob/main/js/dropdown.js" }
---
