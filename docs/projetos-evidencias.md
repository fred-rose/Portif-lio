# Evidências dos projetos e competências

Revisão em 8 de setembro de 2026. Fonte de verdade: código público do GitHub > conteúdo existente do portfólio > inferências. Foram consultados os cinco repositórios indicados, suas árvores completas, linguagens, arquivos e commits disponíveis. Nenhum repositório remoto foi modificado.

## Atualização da segunda evolução

Na segunda evolução, o usuário solicitou explicitamente incluir sua stack de estudos. O [README de perfil](https://github.com/fred-rose/fred-rose/blob/main/README.md) foi consultado novamente e confirma TypeScript, Python, Django, Vite, MySQL, SQLite, Git e VS Code na apresentação, além de PostgreSQL e dos temas backend, SQL, cliente-servidor e HTTP/HTTPS em estudo.

O site agora distingue **Tecnologias que utilizo** e **Tecnologias e conceitos em estudo**. HTML, CSS, JavaScript, Bootstrap e publicação pelo GitHub seguem ligados aos projetos comprovados. Python/Django, TypeScript/Vite, Git, MySQL/SQLite/PostgreSQL e conceitos de backend aparecem em aprendizado. VS Code é apresentado como ferramenta do ambiente de estudo e desenvolvimento declarado pelo usuário, sem atribuir essa evidência aos repositórios. PostgreSQL recebe explicitamente o rótulo **Estudando**. Não foram atribuídos níveis, experiência profissional ou novos projetos a esses estudos.

A análise abaixo registra a evidência dos projetos da primeira revisão; a inclusão posterior em áreas de estudo não altera suas conclusões técnicas.

## Seleção dos projetos

| Repositório | Evidência observada | Decisão editorial |
| --- | --- | --- |
| [agrodrone-tech](https://github.com/fred-rose/agrodrone-tech/tree/5512759a3c9803e5814512db17caf67a609c8cca) | Cinco páginas HTML, CSS, JavaScript e três imagens locais. Bootstrap e Bootstrap Icons importados e utilizados. | Destaque como **AgroDrone Tech**, protótipo acadêmico de interface. Maior variedade de tecnologias e interações entre os projetos analisados. |
| [projeto-interface-agro](https://github.com/fred-rose/projeto-interface-agro/tree/7eafc530ee889af98900c03c6a91c1d9f2600237) | Quatro páginas HTML, folha de estilos compartilhada, tabelas, formulário e mídia externa. Sem JavaScript. | Projeto secundário como **AgroBrasil**, site informativo estático. |
| [projeto-interface-figma-2-BI-](https://github.com/fred-rose/projeto-interface-figma-2-BI-) | API de árvore e commits retorna `409: Git Repository is empty`; nenhuma linguagem. | Omitido. O nome não comprova Figma, UI/UX ou prototipação. |
| [fred-rose](https://github.com/fred-rose/fred-rose/tree/9c1f8582679c3d64ec151ee693acd3a2c6a772da) | Apenas README de perfil, com badges e declarações de estudo. | Mantido como contexto pessoal, sem tratar badges como prova de uso de tecnologias. |
| [Portif-lio](https://github.com/fred-rose/Portif-lio/tree/ddecf1eb12eff5ba0cf95dc5c75e4fee17731383) | Apenas README com o título do repositório. O código local deste site ainda não está nessa versão pública. | Removido dos cards de projetos publicados. Pode ser incluído quando o código estiver disponível no repositório. |

Os dois projetos selecionados não têm README. Seus commits disponíveis consistem em um envio de arquivos por `fred-rose` em cada repositório. Isso sustenta a publicação dos arquivos, mas não permite atribuir tarefas individuais, liderança de equipe ou autoria exclusiva. Os nomes e cargos na página de equipe do AgroDrone pertencem ao conteúdo da empresa fictícia; não são créditos de desenvolvimento.

## Competências sustentadas pelo código

| Tecnologia ou competência | Evidência concreta |
| --- | --- |
| HTML: páginas, navegação e conteúdo estruturado | [Página inicial do AgroBrasil](https://github.com/fred-rose/projeto-interface-agro/blob/7eafc530ee889af98900c03c6a91c1d9f2600237/videos/index.html), com `header`, `nav`, `main`, seções e listas. |
| Tabelas e campos de formulário | [dados.html](https://github.com/fred-rose/projeto-interface-agro/blob/7eafc530ee889af98900c03c6a91c1d9f2600237/paginas/videos/dados.html) contém tabelas HTML estáticas; [contato.html](https://github.com/fred-rose/projeto-interface-agro/blob/7eafc530ee889af98900c03c6a91c1d9f2600237/Contato/contato.html) contém campos, rótulos e agrupamentos. |
| CSS e adaptação de layouts | [style.css do AgroBrasil](https://github.com/fred-rose/projeto-interface-agro/blob/7eafc530ee889af98900c03c6a91c1d9f2600237/videos/style.css): Grid, Flexbox, variáveis, transições e media query em 768 px. A presença desses recursos demonstra prática de responsividade, sem garantir que todas as páginas estejam livres de problemas. |
| JavaScript: filtro de serviços e lógica no navegador | [script.js do AgroDrone](https://github.com/fred-rose/agrodrone-tech/blob/5512759a3c9803e5814512db17caf67a609c8cca/js/script.js): consulta ao DOM, leitura do campo, `toLowerCase`, `forEach`, `includes`, condição e atualização de `display`. A busca é acionada por `oninput` no HTML. |
| Bootstrap e integração de componentes | [index.html do AgroDrone](https://github.com/fred-rose/agrodrone-tech/blob/5512759a3c9803e5814512db17caf67a609c8cca/index.html): imports de Bootstrap 5.3.3, colunas `col-md-*`, navegação recolhível, carrosséis, acordeão e modal. As interações desses componentes são fornecidas pelo Bootstrap. |
| Conteúdo multimídia | [Galeria do AgroBrasil](https://github.com/fred-rose/projeto-interface-agro/blob/7eafc530ee889af98900c03c6a91c1d9f2600237/Galeria/galeria.html): imagens externas e vídeo do YouTube incorporado. As imagens locais do AgroDrone são referenciadas no CSS. |
| Organização dos arquivos | AgroDrone separa `css/`, `js/`, `imagem/` e pastas de páginas; AgroBrasil compartilha uma folha de estilos. Há limitações nos caminhos de navegação, registradas abaixo. |
| GitHub | Arquivos públicos e histórico de commits nos dois projetos. Não foram inferidos domínio de Git CLI, branches, revisão de código ou colaboração por pull requests. |
| Projeto acadêmico | [sobre.html do AgroDrone](https://github.com/fred-rose/agrodrone-tech/blob/5512759a3c9803e5814512db17caf67a609c8cca/sobre/sobre.html) identifica explicitamente uma empresa fictícia criada para um trabalho de Projeto de Interface. O AgroBrasil foi classificado apenas como Web, pois não traz a mesma declaração explícita. |

## Limites considerados na redação

- Os repositórios analisados não contêm implementação em Python, SQL, TypeScript, Django ou Vite, nem evidência de uso de MySQL ou PostgreSQL. Badges do perfil não foram usados para adicioná-los às tecnologias do site.
- Não foram encontrados modelos de banco, consultas SQL, servidor de aplicação, API de envio, documentação de requisitos ou arquivos/protótipos Figma. Foram retiradas as respectivas alegações de competências técnicas. Interesses acadêmicos já declarados continuam identificados como interesses.
- Tabelas HTML não demonstram banco de dados. O formulário do AgroBrasil usa `action="#"`; o formulário de orçamento do AgroDrone fecha o modal sem enviar dados. Os cards descrevem interfaces de formulário, sem prometer cadastro, orçamento recebido ou persistência.
- Há links relativos inconsistentes: a página inicial do AgroDrone aponta para arquivos na raiz como `./produtos.html` e `./sobre.html`, mas eles ficam em subpastas. No AgroBrasil, alguns links de início/logo também apontam para caminhos inexistentes. Não foram apresentados como sites prontos para produção.
- Não há URL de demonstração informada nos metadados dos projetos. Os botões **Ver código** levam ao repositório exato; **Abrir prévia** abre uma captura local, sem sugerir que exista um deploy verificado.
- Não foram atribuídos níveis de domínio nem experiência profissional com clientes.

## Prévias e verificação

`assets/projetos/agrodrone-tech.jpg` e `assets/projetos/agrobrasil.jpg` são capturas em 1280 × 800 das páginas iniciais renderizadas a partir dos arquivos originais baixados. A captura do AgroDrone usa as imagens do próprio repositório e Bootstrap 5.3.3. Fontes, ícones e imagens remotas adicionais foram bloqueados na renderização local; o navegador utilizou os estilos e fontes de fallback existentes. As capturas não acrescentam funcionalidades nem alteram o código dos projetos.

O filtro do AgroDrone foi executado no navegador: `pulveriza` exibiu um serviço, `sem resultado` exibiu zero e limpar o campo restaurou os três serviços. A verificação é restrita a esse comportamento, sem certificar todas as funcionalidades dos repositórios.

O portfólio atualizado foi verificado no Edge headless em 320, 375, 390, 650, 768, 850, 980, 1024, 1200, 1280, 1440 e 1920 px, com recursos externos bloqueados. Não houve transbordamento horizontal, corte nos blocos de conteúdo inspecionados, âncoras internas ausentes ou erros de JavaScript. As duas prévias carregaram após entrar na área visível, e o menu fechou ao selecionar a seção de competências. Os dois links de código foram conferidos contra os repositórios exatos. Houve inspeção visual em 390 e 1440 px; `node --check script.js` e `git diff --check` passaram.
