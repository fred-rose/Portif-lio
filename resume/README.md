# Fonte editável do currículo

`curriculo.html` contém o conteúdo das duas versões. `curriculo.css` define a apresentação profissional e o modo linear ATS. O endereço público do portfólio foi omitido porque ainda não há URL comprovada; os links dos repositórios permanecem clicáveis.

Para regenerar os PDFs na raiz do projeto:

```powershell
node resume/gerar-pdfs.cjs
```

O gerador usa o Edge/Chromium pelo Playwright já disponível no ambiente. Se o módulo estiver em outro local, defina `PLAYWRIGHT_MODULE` antes do comando.

Arquivos gerados:

- `assets/documentos/curriculo-fred-rose.pdf`: versão visual-profissional usada pelo portfólio.
- `assets/documentos/curriculo-fred-rose-ats.pdf`: versão monocromática e linear para plataformas de recrutamento.

As prévias `.preview-principal.png` e `.preview-ats.png` são geradas em `resume/` para revisão visual e não fazem parte do currículo publicado.
