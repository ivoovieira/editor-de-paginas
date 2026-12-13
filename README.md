# Editor de Páginas

Editor visual de **HTML, CSS e JS** que roda direto no navegador — sem build,
sem servidor e sem cadastro. É um MVP open source (MIT), inspirado no jeito de
montar páginas do Divi, Beaver Builder e Elementor, sem copiar código, marca
ou assets deles.

## Como montar uma página

A hierarquia tem três níveis, cada um com sua cor:

1. **Seção azul** — a div grandona, de largura total. Só cria linha.
2. **Linha verde** — dentro da seção, onde você escolhe as colunas
   (1, 2, 3, 4, maior à esquerda ou à direita).
3. **Módulo preto** — dentro da coluna, a ferramenta final: título, texto,
   imagem, botão, menu, sanfona e separador.

Cada **+** mostra só as opções daquele nível. Página em branco começa com um
retângulo tracejado no meio da tela. Clique num nível para ajustar fundo,
altura, fonte e espaçamento, duplicar, mover para cima/baixo ou apagar com
um **X** (com Desfazer).

O projeto é uma pasta de arquivos: `index.html`, `servicos.html` e os outros
HTML lado a lado, compartilhando `style.css` e `script.js`. Link de menu pode
apontar para uma âncora (`#sobre`, seção da mesma página) ou para outro
arquivo (`servicos.html`). Em **Pré-visualizar**, os cliques funcionam como
para um visitante. O trabalho salva sozinho no navegador (`localStorage`) e
**Exportar** baixa o ZIP do site ou arquivo por arquivo.

## Usar online (GitHub Pages)

https://ivoovieira.github.io/editor-de-paginas/

Quando uma versão nova é publicada neste repositório, basta recarregar a
página: o editor busca a versão nova e, se houver, mostra o aviso
"Há uma versão nova do editor". Depois do primeiro acesso ele também
funciona **offline** nesse navegador, graças ao service worker.

> Se o Pages ainda não estiver ligado neste repositório: em
> **Settings → Pages**, escolha **Source: Deploy from a branch**,
> branch `main`, pasta `/ (root)`, e salve. Cada push na `main` atualiza
> o site publicado.

## Usar offline no seu computador

Baixe o ZIP do repositório (botão verde **Code → Download ZIP**) ou clone:

```bash
git clone https://github.com/ivoovieira/editor-de-paginas.git
cd editor-de-paginas
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Servir a pasta localmente é o jeito
recomendado: o service worker e o salvamento funcionam por completo.
Abrir o `index.html` com dois cliques também edita e exporta, mas alguns
navegadores limitam recursos offline em `file://`.

Para atualizar sua cópia local depois de uma versão nova:

```bash
git pull
```

e recarregue a página. Se baixou o ZIP, baixe de novo e substitua a pasta —
seus projetos ficam salvos no navegador, não na pasta do editor.

## Estrutura

```text
index.html              o editor
css/editor.css          visual do editor
js/editor.js            lógica do editor (sem dependências)
manifest.webmanifest    instalação como app (PWA)
service-worker.js       cache offline e atualização
```

## Licença

[MIT](LICENSE) — use, copie e modifique livremente, mantendo o aviso de
copyright.
