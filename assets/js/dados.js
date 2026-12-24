/* ÚNICO ARQUIVO A EDITAR DURANTE A CAMPANHA.
   Enquanto "conta.chave" estiver vazia, a página permanece fechada para doações. */
window.CAMPANHA = {
  // Conta que recebe o Pix. A pessoa digita o valor, e a página gera o QR Code e o código. Só preencha com a autorização de quem recebe.
  // A chave precisa ser ALEATÓRIA. Celular, CPF e e-mail são recusados, porque ficariam legíveis no código e neste arquivo, que é público.
  // Exemplo: { chave: "123e4567-e89b-12d3-a456-426614174000", nome: "Nome Completo da Titular", parentesco: "mãe de Matheus", banco: "Nome do Banco" }
  conta: { chave: "", nome: "", parentesco: "mãe de Matheus", banco: "" },

  // Meta da campanha, em reais.
  meta: 60000,

  // Foto principal, só dele, de um dia comum, na vertical e com 900 px de largura ou mais. Ocupa o espaço reservado na abertura.
  // Sem foto, o espaço some sozinho quando as doações abrem, e a foto do tribunal sobe para o lugar.
  // "foco" é o ponto que nunca pode ser cortado, em porcentagem: horizontal e vertical.
  // Exemplo: { arquivo: "assets/img/matheus.jpg", descricao: "Matheus sorrindo na calçada de casa", legenda: "Rio Preto, 2025", foco: "50% 30%" }
  retrato: null,

  // Outras fotos, de Matheus com a família. Coloque os arquivos em assets/img e descreva cada um.
  // Exemplo: { arquivo: "assets/img/familia-1.jpg", descricao: "Matheus e a mãe na varanda de casa", legenda: "Rio Preto, 2025" }
  // Com a lista vazia, a página não mostra espaço nenhum.
  fotos: [],

  // Notícias do caso, da mais nova para a mais antiga. A seção só aparece quando houver alguma.
  // Exemplo: atualizacoes: [["5 de janeiro", "A família contratou a defesa."]]
  atualizacoes: [],

  // Prestação de contas. Alimenta a barra de arrecadação e a tabela de gastos, com as doações abertas.
  // Exemplo: arrecadado: 8450, atualizado: "3 de janeiro de 2027",
  //          gastos: [["2 de janeiro", "Honorários, primeira parcela", 5000]]
  // Some os depósitos do extrato e atualize "arrecadado", "apoiadores" e "atualizado". A barra acompanha.
  arrecadado: 0,
  apoiadores: 0,
  atualizado: "",
  gastos: []
};
