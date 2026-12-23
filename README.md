# Por Matheus

Página da campanha para ajudar a família de Matheus Nunes Barbosa a pagar a defesa dele na Malásia.

**Rascunho.** As doações estão fechadas até a família autorizar. Não envie dinheiro a ninguém em nome desta página.

## Como editar

- Durante a campanha, só `assets/js/dados.js` precisa mudar: link da vaquinha, chave Pix, meta, fotos, atualizações e contas. Cada campo traz um exemplo.
- Com `link` vazio, a página fica fechada. Com o link preenchido, os botões de doação aparecem.
- Os textos estão em `index.html`. O visual está em `assets/css/style.css`.

Site estático, sem etapa de montagem: basta abrir `index.html`.

## Placar ao vivo

A página mostra o total, a barra e os apoiadores. Sem o placar ligado, valem os números digitados em `dados.js`.

Para ligar, com a vaquinha já criada na Vakinha e o repositório público:

1. Em `assets/js/dados.js`, preencher `link` com o endereço da vaquinha e `placar` com `https://raw.githubusercontent.com/cesteduardo/por-matheus/placar/doacoes.json`.
2. Em `.github/workflows/placar.yml`, tirar o `#` das duas linhas de `schedule`.
3. Na aba Actions, rodar "Placar das doações" uma vez.

O GitHub lê a página pública da vaquinha mais ou menos a cada 5 minutos, e o site busca o resultado a cada minuto. Entre a doação e a barra, conte de 5 a 15 minutos. A página sempre diz há quanto tempo o total foi lido.

## Antes de divulgar

1. Ter a autorização da família e o aval do advogado.
2. Em `index.html`, apagar a linha `noindex`, que impede o Google de listar a página.
3. Se o site sair do GitHub Pages para um domínio próprio, trocar `og:url` e `og:image` em `index.html`.

## Créditos

- Foto: [Kuala Lumpur Courts Complex in April 2020 01](https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Courts_Complex_in_April_2020_01.jpg), de Renek78, no Wikimedia Commons, recortada, escurecida e tingida de azul, sob licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Fonte: [Inter](https://github.com/rsms/inter), sob licença SIL Open Font License 1.1.
