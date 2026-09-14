# QA final — versão 1.0

Revisão local de 14/09/2026. A identidade visual, a arquitetura com runtime e os projetos AgroDrone Tech e AgroBrasil foram preservados. Nenhum commit, push ou publicação foi realizado. O README que já estava staged e as demais alterações anteriores foram preservados.

## Alterações

- `style.css`: organização por seção e responsividade, consolidação de 21 blocos repetidos e remoção de declarações sobrescritas. O fundo final passou para a regra base de `body`; skills e contatos compartilham regras. A definição do brilho foi centralizada em `styles/experience.css`. A folha principal passou de 42.309 para 37.757 bytes, sem minificação. Não há seletores exatamente repetidos dentro do mesmo contexto/media query nas duas folhas.
- `styles/experience.css`: brilho compartilhado para links e botões, acionado também com foco por teclado. A pausa manual agora desativa o `scroll-behavior` do próprio `html`; o brilho fica desativado com movimento reduzido. A inclinação ativa deixou de ter dois blocos separados.
- `index.html`: os dois controles de e-mail são botões sem `mailto`, com tipo explícito. Ícones decorativos ficam ocultos de leitores de tela; o toast tem anúncio atômico. A foto principal mantém prioridade alta e ganhou `decoding="async"`. As descrições profissionais e os metadados de texto foram mantidos, pois já são coerentes com o posicionamento solicitado.
- `script.js`: guards para DOM opcional e ResizeObserver, cabeçalho consultado uma única vez, medidas refeitas após fontes/carregamento, preservação das invalidações geradas durante um frame e medição de novos efeitos antes de atualizá-los. Cópia de e-mail com confirmação ou instrução de cópia manual quando a API está indisponível/bloqueada. Foco vai para a seção escolhida pelo menu; `scrollTo` usa `auto` na pausa. Retorno do cache da página sincroniza visibilidade e política; descarte evita liberar o mesmo efeito duas vezes.
- `scripts/depth-effects.js`: guards para hero, timeline, luz e host ausentes; conteúdo visível sem IntersectionObserver; profundidades convertidas uma vez; limpeza de estilos, classes e observadores. O carregamento 3D confere novamente visibilidade/viewport depois do import e reage a mudanças de Save-Data.
- `scripts/three-scene.js`: liberação dos recursos se a inicialização falhar e defesa adicional contra renderização com página oculta. Cena, geometria, materiais, quantidades e composição preservados.
- `tools/verify.cjs` e `tools/verify-final.cjs`: verificações de layout, teclado, cópia, brilho, política de movimento, recursos e ciclo de vida. Os testes de animação verificam movimento e limite máximo de desenho, sem exigir FPS mínimo do hardware de teste.
- `docs/segunda-evolucao.md`: atualização da descrição do fallback de e-mail. Este relatório registra a revisão atual.

## Validação

- Comparação com uma cópia dos arquivos anteriores à revisão: 403 elementos, dimensões e estilos computados em 18 larguras de 320 a 1920 px, sem diferenças. Hover comparado em 320, 768 e 1440 px, também sem diferenças. A comparação isolou o CSS usando o HTML original; transições foram desativadas para obter medições estáveis.
- Suite do Edge/Chromium aprovada: 12 larguras (320, 375, 390, 650, 768, 850, 980, 1024, 1200, 1280, 1440 e 1920 px), sem rolagem horizontal, conteúdo cortado nos elementos inspecionados, imagens ausentes, âncoras quebradas ou erros de console.
- WebKit aprovado nas mesmas 12 larguras, no ciclo de vida/qualidade da cena e nos casos adicionais de cópia, brilho, Save-Data, falhas de módulos, DOM opcional e retorno à página, com a ressalva de Tab descrita abaixo. Os casos adicionais foram executados separadamente após ajustar o teste à preferência nativa desse navegador. Nenhum erro de JavaScript ou console nesses casos. Testes realizados em navegadores headless no Windows; Safari/iPhone físicos não foram testados.
- Teclado: atalho para conteúdo, Tab/Shift+Tab, Enter/Espaço, Escape, foco do menu/seção, controle de movimento, copiar e-mail e retorno ao topo. A Clipboard API foi simulada nos casos de sucesso, rejeição e ausência; nenhum deles navega para cliente de e-mail.
- Three.js: WebGL2, DPR máximo 1,5 no desktop e 1 no modo econômico, partículas com draw range de 48/16, compartilhamento e descarte de geometria/material, `renderer.dispose()`, `forceContextLoss()` e perda de contexto exercitados. Até 650 px não baixa o Three.js. Touch/tablet usa modo econômico. Fora da viewport não desenha; aba oculta suspende o loop.
- Fallbacks: JavaScript desativado, WebGL2 indisponível, módulos de efeitos/Three com falha simulada, Save-Data, movimento reduzido, ausência de observadores e remoção de elementos opcionais. O conteúdo continua visível. Sem JavaScript os botões de copiar ficam ocultos e o endereço continua em texto.
- `pagehide/pageshow` e visibilidade foram exercitados com eventos/estados simulados; isso não substitui testes em aparelhos físicos ou restauração real de histórico em todos os navegadores.
- No WebKit do Playwright para Windows, a travessia nativa com Tab pula links por configuração do MiniBrowser. A travessia completa foi validada no Edge; no WebKit, os links são focados pelo teste antes de exercitar Enter e o destino do foco. Essa limitação do ambiente é registrada separadamente, sem adicionar tabindex redundante aos links. [Discussão no projeto Playwright](https://github.com/microsoft/playwright/issues/5609).
- Imagens: retrato 960 × 1280, projetos 1280 × 800; dimensões HTML corretas. Previews com lazy loading e decoding async. Fonte Inter local (48.256 bytes), com `font-display: swap`. CSS crítico mantido no head para evitar mudança visual durante o carregamento; não foram adicionadas dependências de produção.
- Os hashes dos dois módulos locais do Three.js conferem com `assets/vendor/three/README.md`. Caminhos de imagens, PDF, favicon, fonte, CSS e módulos foram conferidos.
- Treze recursos locais retornaram HTTP 200 com bytes iguais aos arquivos do projeto. Sem IDs duplicados, botões sem tipo, links externos sem proteção, imagens sem alt ou tabindex positivo. `node --check` passou nos scripts de produção e de QA; `git diff --check` passou.

## Links e currículo

Retornaram HTTP 200 nesta revisão:

- GitHub: https://github.com/fred-rose
- AgroDrone Tech: https://github.com/fred-rose/agrodrone-tech
- AgroBrasil: https://github.com/fred-rose/projeto-interface-agro
- Implementação do filtro: https://github.com/fred-rose/agrodrone-tech/blob/main/js/script.js
- WhatsApp: https://wa.me/5561999647075 (redireciona para a API oficial de envio com o mesmo número; nenhuma mensagem foi enviada).

O LinkedIn https://www.linkedin.com/in/fred-rose-a3b5451b2/ respondeu **999**, bloqueio de acesso automatizado. O endereço foi preservado e precisa ser aberto manualmente para confirmar o perfil.

As árvores e linguagens dos dois repositórios foram reconferidas pela API pública: os commits permanecem `5512759a3c9803e5814512db17caf67a609c8cca` e `7eafc530ee889af98900c03c6a91c1d9f2600237`, iguais aos analisados em `projetos-evidencias.md`. AgroDrone tem HTML/CSS/JavaScript e AgroBrasil HTML/CSS; as descrições e os status dos cards continuam sustentados pela análise desses arquivos.

O currículo foi remodelado em `resume/curriculo.html` e `resume/curriculo.css`. O PDF principal foi substituído por uma versão de uma página alinhada ao posicionamento **“Desenvolvedor Web em formação | Estudante de ADS”**, e uma versão linear adicional foi criada em `assets/documentos/curriculo-fred-rose-ats.pdf`. AgroDrone Tech, AgroBrasil e o Portfólio Profissional aparecem como projetos reais, com escopo e tecnologias factuais. As duas versões têm texto real, estrutura marcada e links clicáveis.

## Publicação no GitHub Pages

O repositório remoto é `fred-rose/Portif-lio`, mas a API pública informa `has_pages: false` e `homepage: null`. Portanto, nenhuma URL pública foi presumida. A tag `og:image` relativa foi substituída por uma instrução no `<head>`; canonical e `og:url` ainda não foram inseridos.

Depois de publicar e confirmar a URL exibida em **Settings → Pages**:

1. No comentário de publicação em `index.html`, adicione `<link rel="canonical" href="…">` e `<meta property="og:url" content="…">` usando a URL HTTPS definitiva.
2. Adicione `<meta property="og:image" content="…">` com a URL absoluta de `assets/imagens/minha-foto.jpeg` nessa publicação. Preserve a subpasta do repositório, quando existir. Não publique as reticências como valores.
3. Abra essa URL de imagem diretamente, baixe o PDF e confira a página publicada em um celular real e no Safari. Confirme manualmente o perfil do LinkedIn.

Todos os caminhos de recursos do site continuam relativos, adequados à publicação em subpasta. Nenhuma etapa de build é necessária. O download/import do Three.js exige servidor HTTP/HTTPS, por isso a prévia local deve usar `node tools/preview.cjs`.

O código e o currículo estão preparados para publicação, condicionados à configuração dos metadados com a URL definitiva e à confirmação manual do LinkedIn. A publicação permanece a cargo do usuário.
