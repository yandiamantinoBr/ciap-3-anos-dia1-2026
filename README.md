# 3 Anos do CIAP · III Encontro Nacional — Dia 1 (01/12/2026)

Galeria audiovisual e fotográfica oficial da cobertura do **Dia 1** do III Encontro Nacional do **CIAP/UFG** (Goiânia, 01/12/2026):

- **12 filmes temáticos** em `16:9` (horizontal) e `9:16` (vertical), **com e sem legenda** gravada, além de faixas WebVTT e downloads em Full HD (1080p) e versão leve para compartilhamento rápido (`96` MP4s verificados via SHA-256).
- **Galeria fotográfica oficial (Gate 3):** `51` fotografias tratadas (`15` destaques + `36` registros gerais) + `11` cortes sociais `4:5` (`1080×1350`), com filtros por momento, visualizador em tela cheia e pacotes ZIP em alta resolução no GitHub Release (`dia1-2026-v1`).

## Construção local

```powershell
$env:MEDIA_SOURCE_DIR = "..\03_SITE_MIDIA"
node build.mjs
```

Desenvolvido por **Yan Diamantino** · [CIAP/UFG](https://ciap.org.br/)

Para um deploy editorial enquanto a release de distribuição estiver em atualização, `MEDIA_FROM_DEPLOYED_SITE=1` permite baixar os MP4s leves do site publicado. O build confere tamanho e SHA-256 contra `arquivos.json`.
