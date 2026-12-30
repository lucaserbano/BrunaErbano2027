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

## Antes de publicar no domínio

1. Trocar todos os marcadores: `grep -n "pendente" *.html`
2. Preencher `js/contato.js`
3. Remover a linha `noindex` de todas as páginas, menos da 404
4. Mover `brunaerbano.com.br` do repositório antigo para este (Settings > Pages)
