/* ÚNICO ARQUIVO A EDITAR DURANTE A CAMPANHA.
   Para fechar as doações, esvazie "chave" e "celular". */
window.CAMPANHA = {
  // Conta que recebe o Pix. A pessoa digita o valor, e a página gera o QR Code e o código.
  // "chave" é a chave aleatória, a mais discreta. Quando existir, preencha-a: ela passa na frente do celular.
  // Exemplo: chave: "123e4567-e89b-12d3-a456-426614174000"
  // "celular" está codificado para não ficar em texto puro, mas quem lê o QR Code vê o número.
  conta: { chave: "", celular: "KzU1MTc5OTc1ODQxNTQ=", nome: "Deborah Nunes Barbosa", parentesco: "irmã de Matheus", banco: "Santander" },

  // Meta da campanha, em reais.
  meta: 60000,

  // Outras fotos, de Matheus com a família e pessoas próximas. Coloque os arquivos em assets/img e descreva cada um.
  // Exemplo: { arquivo: "assets/img/familia-1.jpg", descricao: "Matheus e a mãe na varanda de casa", legenda: "Rio Preto, 2025" }
  // Use fotos na vertical (proporção 4 por 5). Com três ou mais, elas giram em um carrossel, na ordem da lista. Com a lista vazia, a página não mostra nada.
  fotos: [
    { arquivo: "assets/img/matheus-casal.webp", descricao: "Matheus e a namorada de costas, de mãos dadas, em uma calçada com árvores e lanternas coloridas", legenda: "Matheus e a namorada" },
    { arquivo: "assets/img/matheus-irma.webp", descricao: "Selfie de Matheus, de óculos e camiseta clara, ao lado da irmã, sorridente, de óculos e blusa marrom, à noite, em um gramado com outras pessoas ao fundo", legenda: "Matheus e a irmã" },
    { arquivo: "assets/img/matheus-crianca.webp", descricao: "Porta-retrato com uma foto de Matheus criança, de cartola, paletó e gravata, segurando uma bengala", legenda: "Matheus criança, em foto na casa da avó" },
    { arquivo: "assets/img/acai-pote.webp", descricao: "Matheus, com um leve sorriso, ao lado de um amigo com um pote grande de açaí; à frente, outro pote com colher roxa", legenda: "Nunes comendo açaí com os amigos no final de semana" },
    { arquivo: "assets/img/quadra.webp", descricao: "Matheus, ao fundo, sorri ao lado de três amigos na beira de uma quadra, à noite", legenda: "Matheus Nunes com os amigos esperando para jogar o rachinha (futebol)" }
  ],

  // Notícias do caso, da mais nova para a mais antiga. A seção só aparece quando houver alguma.
  // Exemplo: atualizacoes: [["5 de janeiro", "A família contratou a defesa."]]
  atualizacoes: [],

  // Prestação de contas. Alimenta a barra de arrecadação e a tabela de gastos, com as doações abertas.
  // Exemplo: arrecadado: 8450, atualizado: "3 de janeiro de 2027",
  //          gastos: [["2 de janeiro", "Honorários, primeira parcela", 5000]]
  // Some os depósitos do extrato e atualize "arrecadado", "apoiadores" e "atualizado". A barra acompanha. Centavos com ponto: 153.98.
  arrecadado: 1081.66,
  apoiadores: 0,
  atualizado: "29 de dezembro",
  gastos: []
};
