# Fred Rose — Portfólio

Site: https://portiflio-gold.vercel.app/ · English version: https://portiflio-gold.vercel.app/en/

Portfólio de Fred Rose, estudante de Análise e Desenvolvimento de Sistemas no IESB, em busca de estágio em TI.

O site apresenta os projetos que desenvolvi sozinho, as tecnologias que uso em cada um, formação, currículo em PDF e contatos.

## Projetos apresentados

| Projeto | Tipo | Stack | Links |
| --- | --- | --- | --- |
| Vértice Finance | Pessoal | React, TypeScript, Vite, Tailwind, Vitest, Playwright | [código](https://github.com/fred-rose/vertice-finance) · [demo](https://vertice-finance-sigma.vercel.app) |
| Vitrine Marketplace | Acadêmico (IESB) | Python, Django, DRF, Stripe (sandbox), Render | [código](https://github.com/fred-rose/vitrine-marketplace) · [demo](https://vitrine-marketplace.onrender.com) |
| Sistema de Biblioteca | Acadêmico (IESB) | Python, Django, SQLite | [código](https://github.com/fred-rose/iesb-biblioteca-django) |
| API REST de Tarefas | Acadêmico (IESB) | Python, Django REST Framework, SQLite | [código](https://github.com/fred-rose/Projeto-pratico-iesb-3) |
| DoceFluxo | Protótipo | JavaScript, HTML, CSS, localStorage | [código](https://github.com/fred-rose/projeto-loja-doces) |
| AgroDrone Tech / AgroBrasil | Fundamentos | HTML, CSS, JavaScript, Bootstrap | [AgroDrone](https://github.com/fred-rose/agrodrone-tech) · [AgroBrasil](https://github.com/fred-rose/projeto-interface-agro) |

## Como o site foi feito

- HTML, CSS e JavaScript sem framework e sem etapa de build.
- Camada visual opcional em Three.js/WebGL2 ao redor da foto. Ela só carrega no desktop, com movimento permitido e sem economia de dados. Sem ela, o site continua completo.
- Bloco "Como funciona o checkout" do Vitrine: lista ordenada em HTML com os três passos conferidos no código (reserva de estoque em transação atômica, Stripe em sandbox, webhook assinado). Em telas grandes há um desenho em camadas em CSS 3D, decorativo, que entra uma única vez; no celular e com economia de dados fica só a lista, e com movimento reduzido ou animações pausadas o desenho aparece parado.
- Respeita `prefers-reduced-motion`, tem botão para pausar animações, navegação por teclado e link para pular ao conteúdo.
- Fontes e bibliotecas locais: a página não faz requisições externas.
- Capturas dos projetos em AVIF e WebP, em dois tamanhos, com o JPG original como reserva.
- Vídeos curtos do Vértice Finance e do Vitrine Marketplace, gravados só com os dados de demonstração de cada projeto (sem dados pessoais) e com a legenda "Dados de demonstração" visível. O vídeo do Vitrine para no carrinho, antes do pagamento. Cada card lista os passos mostrados no vídeo.
  - O arquivo só é baixado quando o vídeo vai tocar. Toca sozinho uma vez, sem repetir, com pelo menos 50% do vídeo na tela, no desktop e no tablet (a partir de 768 px), com movimento ligado e sem economia de dados.
  - No celular, com movimento reduzido, com economia de dados ou com as animações pausadas, fica a imagem e o vídeo só toca pelo botão.
  - MP4 (H.264) em todos os navegadores; o Vitrine também tem WebM (AV1), usado só onde o navegador decodifica AV1, porque sai 22% menor com a mesma qualidade.

## Executar localmente

```text
node tools/preview.cjs
```

Abra `http://127.0.0.1:4173`. Os módulos visuais precisam ser servidos por HTTP; abrir o `index.html` direto pelo `file://` pode bloquear os ES Modules.

## Verificação

Com o Playwright disponível no ambiente:

```text
node tools/verify.cjs
```

Para verificar a versão em inglês, defina `PAGE_PATH=/en/` antes do comando. No PowerShell:

```text
$env:PAGE_PATH = "/"; node tools/verify.cjs
$env:PAGE_PATH = "/en/"; node tools/verify.cjs
```

O `verify.cjs` verifica layout em 12 larguras (de 320 a 1920 px), menu, âncoras, movimento reduzido, fallback sem WebGL, sem JavaScript, links dos projetos, os vídeos de demonstração (autoplay, pausa, legenda, celular, tablet) e ausência de erros no console. Ao final ele roda o `tools/verify-final.cjs`, com os casos de regressão: e-mail, teclado, pausa manual, economia de dados (sem 3D e sem vídeo), nós opcionais ausentes, falha de importação dos módulos e ciclo de vida da página. Detalhes em `docs/`.

Critérios de sucesso de cada mudança:

- `verify.cjs` e `verify-final.cjs` passam com `PAGE_PATH=/` e `PAGE_PATH=/en/`.
- Sem rolagem lateral e sem erro no console em 320, 390, 768, 1280 e 1920 px.
- Peso da página inteira: até 300 KB no celular e até 480 KB no desktop sem os vídeos; LCP e CLS sem piorar.

## Currículo

As fontes editáveis estão em `resume/curriculo.html` (português) e `resume/resume-en.html` (inglês). Para gerar os PDFs de novo:

```text
node resume/gerar-pdfs.cjs
```

São gerados `assets/documentos/curriculo-fred-rose.pdf` (visual) e `curriculo-fred-rose-ats.pdf` (texto linear para plataformas de recrutamento), além das versões em inglês `resume-fred-rose-en.pdf` e `resume-fred-rose-en-ats.pdf`.

## Contato

- E-mail: pato.p.rose@gmail.com
- LinkedIn: [fred-rose-a3b5451b2](https://www.linkedin.com/in/fred-rose-a3b5451b2/)
- GitHub: [fred-rose](https://github.com/fred-rose)
