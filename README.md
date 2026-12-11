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
- Respeita `prefers-reduced-motion`, tem botão para pausar animações, navegação por teclado e link para pular ao conteúdo.
- Fontes e bibliotecas locais: a página não faz requisições externas.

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

Para verificar a versão em inglês, defina `PAGE_PATH=/en/` antes do comando.

O script verifica layout em 12 larguras (de 320 a 1920 px), menu, âncoras, movimento reduzido, fallback sem WebGL, sem JavaScript, links dos projetos e ausência de erros no console. Detalhes em `docs/`.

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
