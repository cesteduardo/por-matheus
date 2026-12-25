# Por Matheus

Página da campanha para ajudar a família de Matheus Nunes Barbosa a pagar a defesa dele na Malásia.

As doações estão abertas, por Pix, na conta da irmã de Matheus. A página ainda não aparece no Google.

## Como editar

- Durante a campanha, só `assets/js/dados.js` precisa mudar: conta do Pix, meta, fotos, atualizações e contas. Cada campo traz um exemplo.
- As doações ficam abertas enquanto `conta` tiver `chave` ou `celular`. Para fechar, esvazie os dois.
- Os textos estão em `index.html`. O visual está em `assets/css/style.css`.
- Ao mudar `style.css` ou `main.js`, aumente o `?v=` deles no `index.html`. O GitHub Pages guarda os arquivos por 10 minutos, e sem isso quem já abriu a página pode receber o texto novo com o script velho.

Site estático, sem etapa de montagem: basta abrir `index.html`.

## Pix

Quem doa digita o valor, e a página gera o QR Code e o código Pix para a conta da família. Tudo acontece no aparelho da pessoa: nenhum dado passa pelo site.

Em `assets/js/dados.js`, `conta` aceita dois tipos de chave:

- `chave`: a chave aleatória, criada no app do banco. Não revela nada sobre a titular. Quando existir, passa na frente do celular.
- `celular`: o número com `+55`, codificado em base64. Não aparece em texto puro, mas quem lê o QR Code vê o número.

Depois de mudar a chave, fazer um Pix de R$ 1 e conferir o nome que aparece no banco.

## Barra das doações

A página não sabe quem pagou, só quem gerou o código. Por isso a barra é atualizada à mão: some os depósitos do extrato e mude `arrecadado`, `apoiadores` e `atualizado` em `dados.js`. No extrato, os Pix feitos por aqui podem aparecer com o identificador `PORMATHEUS`, se o banco o mostrar.

## Antes de divulgar

1. Ter a autorização da família e o aval do advogado.
2. Em `index.html`, apagar a linha `noindex`, que impede o Google de listar a página.
3. Se o site sair do GitHub Pages para um domínio próprio, trocar `og:url` e `og:image` em `index.html`.

## Créditos

- Foto do tribunal: [Kuala Lumpur Courts Complex in April 2020 01](https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Courts_Complex_in_April_2020_01.jpg), de Renek78, no Wikimedia Commons, recortada, escurecida e tingida de azul, sob licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- QR Code: [uqr](https://github.com/unjs/uqr), sob licença MIT, sobre o gerador do Project Nayuki.
- Fonte: [Inter](https://github.com/rsms/inter), sob licença SIL Open Font License 1.1.
