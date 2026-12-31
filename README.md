# Site da Dra. Bruna Erbano (2027)

Site estático em HTML, CSS e JavaScript puros, sem etapa de build. Publicado pelo GitHub Pages a partir da branch `main`.

## Ver no computador

```
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Onde mexer

| O que | Onde |
|---|---|
| Textos | direto no HTML de cada página |
| Números de WhatsApp | `js/contato.js` |
| Cores, tipos e layout | `css/estilo.css` |
| Animação do Início | ritmo em `js/animacao.js`; duração em `.animacao`, no `css/estilo.css` |
| Fotos e logos leves | `public/`, gerados por `tools/build-assets.sh` |

## No ar

Publicado em https://brunaerbano.com.br (domínio no arquivo `CNAME`; não apagar).

- Mudou o conteúdo de uma página: atualize a data dela (`lastmod`) em `sitemap.xml`.
- Página nova: inclua em `sitemap.xml` e no menu e rodapé das outras.
- A `404.html` é a única com `noindex`.
