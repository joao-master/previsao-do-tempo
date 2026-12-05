# Previsão do Tempo 2.0

Site simples que mostra o clima atual de qualquer cidade, com dados reais da API gratuita **Open-Meteo** — sem cadastro e sem chave de API.

## O que ele faz

- Busca por cidade (com sugestões quando há mais de uma cidade com o mesmo nome)
- Mostra temperatura, sensação térmica, condição do tempo, umidade e vento
- Trata os erros: cidade vazia, cidade não encontrada e sem internet
- Favoritos salvos no navegador (localStorage) — clique para ver de novo, ✕ para remover
- Ao abrir, já carrega a previsão de Cidade Ocidental (GO)

## Tecnologias

HTML, CSS e JavaScript puro. Sem framework, sem build, sem chave de API.

## Como rodar

Opção 1 — abrir o arquivo: dê dois cliques em `index.html`.

Opção 2 — servidor local (recomendado):

```bash
python3 -m http.server
```

Depois abra http://localhost:8000 no navegador.

## Como publicar no GitHub Pages

```bash
git init
git add .
git commit -m "Previsão do Tempo 2.0: busca por cidade com Open-Meteo"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/previsao-do-tempo.git
git push -u origin main
```

Depois, no GitHub, em **Settings → Pages → Branch: main → Save**. O site fica em `https://SEU-USUARIO.github.io/previsao-do-tempo/`. Troque `SEU-USUARIO` pelo seu nome de usuário.

## Próximos passos (ideias)

- Previsão dos próximos 5 dias
- Buscar a cidade pela localização do navegador (geolocalização)
- Ícone do tempo conforme a condição

## Créditos

Dados de clima: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
