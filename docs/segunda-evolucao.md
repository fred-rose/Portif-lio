# Segunda evolução do portfólio

Implementada nos arquivos locais em 8 de setembro de 2026. Identidade escura, azul e roxo, seções, fotografia, currículo, contatos e os projetos AgroDrone Tech/AgroBrasil preservados. Não houve push, commit, alteração de histórico ou migração de framework.

## Arquivos

Modificados nesta etapa:

- `index.html`: hero com planos decorativos, controle de movimento, competências praticadas e estudos, grupos de tecnologias, PostgreSQL em estudo e contatos com feedback acessível.
- `style.css`: fonte Inter local, limpeza dos estilos obsoletos e duplicados, retirada dos movimentos contínuos de fundo/foto/tag e atualização da barra de progresso para `scaleX`.
- `script.js`: coordenação do loop, navegação, preferências de movimento, teclado, visibilidade da página e Clipboard API. O menu trata a perda de foco no WebKit; “Voltar ao topo” devolve o foco ao conteúdo.
- `docs/projetos-evidencias.md`: inclusão explícita dos estudos declarados, sem mudar as evidências dos projetos.

Novos nesta etapa:

- `styles/experience.css`: camada visual complementar, responsividade, perspectivas, materiais, microinterações e regras de movimento reduzido.
- `scripts/depth-effects.js`: parallax, entradas coordenadas, iluminação do cursor, tilt e ciclo de vida da cena.
- `scripts/three-scene.js`: composição procedural Three.js.
- `assets/vendor/three/`: módulos oficiais `three.module.min.js`, `three.core.min.js`, `LICENSE` e registro de versão/origem.
- `assets/fonts/`: Inter variável WOFF2 local, `OFL.txt` e registro de origem.
- `assets/icons/favicon.svg`: ícone local para o caminho que já era referenciado, mas estava ausente.
- `tools/preview.cjs`: servidor local sem dependências.
- `tools/verify.cjs`: verificação em Chromium/Edge ou WebKit com Playwright instalado no ambiente de desenvolvimento.
- Este documento.

As imagens em `assets/projetos/` são as prévias da etapa anterior e foram preservadas. O README que já estava staged também foi preservado.

## Arquitetura e direção da cena

`script.js` é um script clássico com carregamento adiado: navegação e contatos funcionam independentemente do módulo visual. Ele mantém um único agendador `requestAnimationFrame`, com medições agrupadas antes das escritas e uma coleção de efeitos que informam se precisam continuar animando. O loop dorme quando não existe trabalho contínuo nem interação em acomodação.

`depth-effects.js` carrega a cena somente quando a fotografia entra na viewport e a política permite movimento. O teste de WebGL2 ocorre antes do download do Three.js. A importação usa caminhos relativos e arquivos locais, compatíveis com publicação em subpastas no GitHub Pages.

A cena tem um único canvas decorativo ao redor da fotografia, uma câmera em perspectiva, iluminação hemisférica/direcional/pontual e névoa de profundidade. Três molduras representam planos de uma composição de software; nós conectados, dois pequenos módulos sólidos e um anel completam o enquadramento. Cada conjunto tem movimento lento próprio. O cursor influencia levemente orientação e luz; o scroll desloca a composição. A fotografia, o nome e os CTAs permanecem em HTML, à frente da cena.

Geometrias e materiais são compartilhados. As conexões usam um único buffer e acompanham a posição dos nós. Não há GLB, GLTF, textura 3D, mapas de sombra ou pós-processamento. `dispose()` libera geometrias, materiais, renderer, contexto e canvas; o carregamento pendente é descartado se a política mudar ou a página for encerrada.

Referências técnicas usadas: [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html), [dimensionamento responsivo](https://threejs.org/manual/en/responsive.html) e [liberação de recursos](https://threejs.org/manual/en/cleanup.html).

## Efeitos e comportamento

- Parallax com velocidades distintas no fundo, molduras, fotografia e notas de primeiro plano. Conteúdo textual permanece estável.
- Tilt limitado a aproximadamente 2 graus por eixo nos projetos e grupos de tecnologias, com reflexo localizado e retorno suave.
- Previews preservados como protagonistas, zoom de 2,5% no hover e tags/botões em planos discretos.
- Entradas coordenadas com intervalos de até 130 ms; a propriedade `translate` é separada do `transform` do tilt.
- Luz discreta acompanhando o cursor nativo apenas com mouse; nenhuma substituição do cursor.
- Progresso de leitura na linha do tempo e na barra superior, usando transformações em vez de alterar a altura/largura a cada frame.
- Relevo em CSS nos símbolos das categorias, brilho de passagem nos CTAs, foco visível, estados de pressão e aviso de e-mail copiado por região `aria-live`.

O efeito de digitação antigo foi substituído pelo texto estável “Desenvolvedor em formação”, evitando alterações de leitura e altura. Os keyframes antigos e estilos de componentes removidos foram excluídos, junto de 90 declarações sobrescritas e um bloco de media query duplicado. A limpeza reduziu a folha principal em aproximadamente 21%, preservando a ordem da cascata. A comparação de posições e dimensões dos 403 elementos em 320, 768 e 1440 px não encontrou diferenças de layout antes dos ajustes intencionais de toque.

Os controles “Conheça minha trajetória” e “Pausar animações” têm área de toque com pelo menos 44 px de altura. No menu, uma perda de foco sem novo alvo não interrompe o clique do WebKit; Escape, foco fora do cabeçalho e clique externo continuam fechando a navegação. O botão “Voltar ao topo” foca o conteúdo principal sem exibir o atalho de pular conteúdo.

## Performance, mobile e fallbacks

| Situação | Comportamento |
| --- | --- |
| Desktop | DPR máximo 1,5; até 48 partículas, 24 nós e desenho limitado a 60 fps. O loop de estilos também limita suas atualizações em monitores de alta frequência. |
| Tablet / ponteiro de toque acima de 650 px | DPR máximo 1; 16 partículas e 12 nós visíveis; módulos secundários ocultos; desenho limitado a 30 fps. |
| Até 650 px | Composição CSS estática. Não baixa Three.js, não cria WebGL e desativa parallax/tilt. |
| `Save-Data` | Mantém a composição CSS, sem iniciar Three.js. |
| Cena fora da viewport | Interrompe os desenhos. Após a acomodação do ponteiro, o loop fica sem novos frames até surgir trabalho. |
| Aba oculta | Cancela o frame pendente. Retoma ao voltar à página, sem acumular tempo de animação. |
| Pausa manual | Salva a preferência localmente, libera WebGL e mantém toda a navegação. |
| `prefers-reduced-motion: reduce` | Prevalece sobre a preferência salva. Sem WebGL, parallax ou animações contínuas; revela imediatamente os blocos. Mudanças durante a navegação são respeitadas. |
| WebGL indisponível / perda de contexto / falha de importação | Retorna à composição CSS. Foto, conteúdo, menu e links continuam independentes do canvas. |
| JavaScript desativado | Conteúdo visível, menu acessível, links e PDF funcionais. Na revisão 1.0, o e-mail permanece em texto e os controles de cópia ficam ocultos; detalhes em `qa-final-v1.md`. |

Após uma janela de 120 desenhos, o custo persistente de submissão acima de 12 ms em mais de 24 amostras reduz o perfil gráfico. Essa medição é de CPU/submissão, não mede diretamente o tempo da GPU. Há apenas um listener de scroll e um de movimento do ponteiro. Um timer curto é usado exclusivamente para dispensar o aviso de e-mail copiado.

Os módulos minificados do Three.js somam 750.938 bytes sem compressão e só são solicitados quando necessários. A fonte local tem 48.256 bytes e usa `font-display: swap`. Toda a página carrega sem requests externos, incluindo fontes e dependências visuais.

## Conteúdo e estudos

Frontend reúne HTML, CSS, JavaScript e Bootstrap praticados nos projetos, e TypeScript/Vite em estudo. Backend apresenta Python e Django em aprendizado. Banco de dados destaca **PostgreSQL — Estudando**, ao lado dos estudos de MySQL e SQLite. Ferramentas distingue GitHub aplicado, Git em estudo e VS Code como ambiente declarado. Conceitos inclui Desenvolvimento Web, Cliente-Servidor, HTTP/HTTPS, Banco de Dados e SQL. Não há barras, porcentagens, níveis fictícios nem novas alegações de experiência profissional.

## Executar e verificar

Na raiz do projeto:

```text
node tools/preview.cjs
```

Abrir `http://127.0.0.1:4173`. Os módulos de efeitos devem ser servidos por HTTP; abertura direta por `file://` pode bloquear ES Modules. Isso não se aplica ao GitHub Pages, que serve o site por HTTPS.

O verificador usa Playwright disponível no ambiente, sem adicioná-lo às dependências de produção:

```text
node tools/verify.cjs
```

Se o módulo estiver fora da resolução padrão do Node, definir `PLAYWRIGHT_MODULE` com o caminho da instalação antes do comando. No Windows, o teste usa o Edge instalado; em outros sistemas, usa o Chromium do Playwright. As capturas vão para uma pasta temporária informada na saída.

Para testar no WebKit, instalar esse navegador pelo Playwright e definir `BROWSER_ENGINE=webkit`. Se a instalação usar uma pasta personalizada, definir também `PLAYWRIGHT_BROWSERS_PATH` com o mesmo caminho usado na instalação. Exemplo em PowerShell, com Playwright já disponível:

```powershell
$env:BROWSER_ENGINE = 'webkit'
node tools/verify.cjs
```

Validação realizada no Edge e no WebKit 26 do Playwright, ambos headless no Windows:

- 12 larguras: 320, 375, 390, 650, 768, 850, 980, 1024, 1200, 1280, 1440 e 1920 px. Sem transbordamento horizontal, corte nos blocos inspecionados, imagens ausentes ou âncoras quebradas.
- Menu, Escape seguido de reabertura, saída com Tab, clique externo, seleção por toque, foco ao voltar ao topo, links dos dois repositórios, carregamento local e ausência de erros no console verificados. A conferência final também verificou a fonte herdada pelos botões nos dois motores.
- Tilt, pausa persistente, alteração de movimento reduzido durante a navegação, perda real do contexto pelo `WEBGL_lose_context`, fallback sem WebGL e modo sem JavaScript exercitados.
- Mobile com toque e DPR 3 não baixou Three.js; tablet com toque e DPR 2 usou renderer com DPR 1.
- A pausa por visibilidade foi verificada com evento e estado de visibilidade simulados. A cena fora da viewport parou de agendar frames após acomodar o ponteiro.
- Desenhos WebGL foram contados separadamente dos callbacks rAF para verificar o limite configurado. O WebKit neste ambiente registrou 13 desenhos em uma janela aproximada de um segundo; essa medição não representa o desempenho do Safari em Mac ou iPhone. O teste concede até seis segundos para acomodação do ponteiro em renderização lenta e verifica que a cena fora da viewport não desenha durante esse período.
- Inspeção visual da hero, tecnologias e mobile, além de `node --check`, caminhos locais e `git diff --check`.

## Limites da validação

Os testes automatizados em Edge e WebKit não substituem a avaliação no Safari de um Mac/iPhone ou em aparelhos físicos de entrada. Esses dispositivos não foram testados. FPS e custo de GPU variam por hardware; o limite configurado não é garantia de 60 fps. Os módulos de produção permanecem distribuições oficiais completas. A entrega é local, sem publicação, commit ou push.
