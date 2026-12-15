# Changelog

## 0.1.10 — código editável e alinhamento da logo

- Alinhamento da logo funcionando de verdade: `left`, `center` e `right` movem a imagem e o texto da marca dentro da coluna, no canvas, na prévia e no código exportado (antes o `text-align` caía num elemento flex e não movia nada).
- A tela "Código gerado" virou editor de código: área de edição com números de linha, trecho do elemento selecionado destacado ao abrir, e botões Aplicar, Restaurar código original, Desfazer e Fechar.
- Aplicar valida o HTML antes: código quebrado (tag sem fechar, fechamento trocado) é recusado com o erro e a linha, sem aplicar e sem perder a edição. Código válido é relido para o modelo seção/linha/coluna/módulo e reflete no canvas, no salvamento local, na prévia e na exportação, entrando no Desfazer/Refazer.
- Proteção contra perda silenciosa: se a releitura for simplificar algo (tag ou style fora do vocabulário do editor, seção ou módulo faltando), o modal avisa o que se perde e só aplica no segundo clique, "Aplicar mesmo assim". Restaurar volta ao código de antes de abrir a tela e também é desfazível.

## 0.1.9 — cabeçalho maneiro e "+ módulo" discreto

- A caixa branca "+ Adicionar módulo" não aparece mais dentro de coluna que já tem módulo (nem no cabeçalho/rodapé prontos): virou uma pílula flutuante discreta "+ módulo" abaixo da coluna, que só aparece ao passar o mouse, focar ou selecionar a coluna, sem empurrar o layout nem cobrir o conteúdo. Coluna realmente vazia continua com a caixa tracejada grande.
- Barrinha flutuante com mais respiro acima do módulo, sem cobrir a logo, e as barrinhas dos níveis de fora somem ao passar o mouse num nível interno, para não empilhar três barrinhas no cabeçalho.
- Preset "Cabeçalho com menu" refeito com as próprias ferramentas: logo clicável à esquerda, menu à direita com espaçamento maior e hover sublinhado, botão de ação branco em pílula ("Fale conosco") ao lado do menu, colunas com larguras próprias (24/54/22), alinhamento vertical centrado e altura enxuta no azul Chelsea editável. Continua seção azul, linha verde, colunas e módulos pretos editáveis, apagável com um X e com comentários no código.
- Ajustes novos que o cabeçalho usa e ficam para qualquer módulo: peso da fonte (font-weight) no painel, botão respeitando cor de fundo, cor do texto, peso e raio dos cantos, largura da coluna valendo como flex de verdade e alinhamento vertical das colunas na linha verde (stretch/center/flex-start/flex-end), tudo refletindo no canvas, na prévia e no código exportado.

## 0.1.8 — linha verde em projeto salvo antigo

- Projeto salvo de versão anterior, com campos de caixa indefinidos, agora mostra no painel o valor efetivo de todos os campos numéricos (linha verde: Largura 92% e Largura máxima 1100px quando nunca mexidos), com o padrão legível ao lado do rótulo, em vez de campos vazios com placeholder "padrão".
- Botão "Sem limite" sempre visível na largura máxima e novo botão "100% sem limite" na linha verde: Largura 100% sem limite encosta nas duas bordas da seção azul, sem sobra de poucos pixels (margens laterais zeradas, `max-width:none` e `box-sizing:border-box` no canvas e no código exportado).
- Botão ↺ de restaurar padrão sempre visível ao lado de cada campo numérico, desabilitado quando o valor já é o padrão, para ser descobrível também em projeto antigo.
- O painel da linha verde explica que a faixa azul acima e abaixo é o padding vertical da seção azul e que o ajuste fica selecionando a seção azul.
- Atualização sem mistura de versões: CSS/JS com versão na URL, service worker buscando rede sem cache HTTP e recarregando uma vez quando a versão nova assume, para o painel novo não ficar preso em arquivo antigo.

## 0.1.7 — largura máxima da linha verde

- A linha verde nasce com largura máxima padrão de 1100px, e o painel agora mostra esse valor em vez de um "padrão" vazio. Apagar o campo ou clicar em "Sem limite" remove o limite de verdade: a linha abre até a largura da seção azul, respeitando a Largura (%). Antes, apagar voltava escondido aos 1100px.
- Largura máxima aplica ao digitar, no canvas, no código gerado/exportado e no autosave, nos quatro níveis (seção, linha, coluna e módulo), com a explicação no painel de que a seção azul é largura total e a linha verde é o contêiner interno.
- Campos numéricos do painel (largura, largura máxima, altura, margem, padding, borda e raio, nos quatro níveis) mostram o valor padrão ao lado do rótulo e ganham um botão discreto ↺ de restaurar, que só aparece quando o valor difere do padrão e volta só aquele campo, com Desfazer.

## 0.1.6 — cabeçalho e rodapé no menu de criar seção

- Os botões soltos "Cabeçalho com menu" e "Rodapé" saíram do canvas: a página vazia mostra só o retângulo tracejado centralizado, e com seções na página fica só o botão "+ Seção" embaixo da última. Clicar em qualquer um dos dois abre um menu com "Seção em branco", "Cabeçalho com menu" e "Rodapé", criando a mesma seção de antes. O menu fecha ao escolher, ao clicar fora ou com Esc.

## 0.1.5 — canvas acompanha o conteúdo

- Com seções na página, o canvas branco agora termina logo abaixo do conteúdo, com um respiro abaixo da linha "+ Seção", em vez de esticar até quase o fim da tela deixando um vão vazio embaixo. O fundo cinza do editor aparece embaixo e a página cresce para baixo conforme novas seções entram. A tela inicial vazia continua centralizada como na v0.1.4.

## 0.1.4 — estado inicial centralizado

- Página vazia: o retângulo tracejado "Criar a primeira seção" e a linha "Começar com: Cabeçalho com menu / Rodapé" agora ficam centralizados juntos, na horizontal e na vertical, dentro do canvas — antes ficavam na parte de cima com um vazio grande embaixo.

## 0.1.3 — logo fácil e presets minimalistas

- Cabeçalho e rodapé pré-formatados mais minimalistas: menos altura e padding, menu mais leve e enxuto, rodapé discreto em uma linha quando cabe.
- Módulo de logo de verdade onde ficava "Minha marca": clicar abre enviar imagem do computador/celular, colar URL, trocar, remover e voltar ao texto, com altura/largura e texto alternativo. Projetos já salvos com o texto da marca viram logo clicável automaticamente.
- Valores que vão literalmente para o código gerado ficam em inglês no painel (`left`/`center`/`right`), como aparecem no CSS.
- Logo enviada sobrevive ao autosave local, é reduzida quando grande para não estourar o salvamento e entra no ZIP exportado como asset em `assets/`, referenciado no HTML.

## 0.1.2 — tela inicial limpa

- Removido o painel lateral "Como funciona" da tela inicial; sem seleção, o canvas ocupa a largura toda e o painel só aparece ao adicionar ou ajustar um nível.
- Cabeçalho com menu e Rodapé pré-formatados, discretos ao lado do criar seção: um clique cria a seção azul montada e editável.
- Estado vazio sem duplicidade: só o retângulo tracejado central com + e "Criar a primeira seção", sem texto explicativo e sem o botão "+ Seção" repetido embaixo. Com seções na página, o "+ Seção" continua no fluxo normal.

## 0.1.1 — correções do primeiro teste no Pages

- Arquivos: botão + pequeno para adicionar, excluir arquivo atual com confirmação e renomear, sem excluir o último arquivo nem o `index.html`.
- Título e texto editáveis no lugar, clicando direto neles, sincronizados com o painel lateral.
- Alinhamento do módulo botão corrigido (esquerda, centro e direita).
- Link sem protocolo (`www.google.com`) vira `https://…`; âncora rola na prévia, arquivo troca de arquivo e link externo abre em nova aba.
- Outline (três pontos com traços) com a arquitetura Seção > Linha > Coluna > Módulo.
- Ver no código: abre o código gerado no trecho do elemento, com linha destacada e numerada.
- Comentários no HTML exportado com o nome de cada seção, linha, coluna e módulo; nome da seção editável.
- Painel de ajustes completo em todos os níveis: largura, largura máxima, altura mínima, margem, padding, borda, raio, fundo e alinhamento.
- Desfazer e Refazer visíveis na barra superior, com Ctrl+Z e Ctrl+Shift+Z/Ctrl+Y.
- Barra superior reorganizada: Outline, Código e Pré-visualizar bem visíveis; barrinha da seção não fica mais cortada no topo.

## 0.1.0 — MVP

- Editor visual HTML/CSS/JS sem build, direto no navegador.
- Hierarquia Seção azul > Linha verde (colunas) > Módulo preto, com + dentro de cada nível.
- Módulos: título, texto, imagem, botão, menu, sanfona e separador.
- Arquivos do projeto (`index.html`, `servicos.html`, …) compartilhando `style.css` e `script.js`.
- Pré-visualizar com clique de menu, âncora e troca de arquivo.
- Autosave em `localStorage`, importar HTML colado e exportar ZIP ou arquivo por arquivo.
- Offline depois do primeiro acesso (service worker) e pronto para GitHub Pages.
