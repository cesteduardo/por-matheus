// Lê o total arrecadado na página pública da vaquinha e escreve { arrecadado, apoiadores, em } na saída.
// Uso: node .github/placar.mjs [endereço]. Sem endereço, usa o "link" de assets/js/dados.js.
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const lerLink = async () => {
  const janela = {};
  vm.runInNewContext(await readFile(new URL('../assets/js/dados.js', import.meta.url), 'utf8'), { window: janela });
  return janela.CAMPANHA.link;
};

const link = process.argv[2] || await lerLink();
if (!link) throw new Error('A vaquinha ainda não tem link em assets/js/dados.js.');
const { protocol, hostname } = new URL(link);
if (protocol !== 'https:' || !/^(www\.)?vakinha\.com\.br$/.test(hostname)) throw new Error(`O placar só lê a Vakinha, e o link é de ${hostname}.`);

const resposta = await fetch(link, { signal: AbortSignal.timeout(20000) });
if (!resposta.ok) throw new Error(`A Vakinha respondeu ${resposta.status}.`);
const dados = (await resposta.text()).match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s);
const campanha = dados && JSON.parse(dados[1]).props?.pageProps?.campaign;
const arrecadado = campanha?.collectedValue;
if (!Number.isFinite(arrecadado) || arrecadado < 0) throw new Error('A página da Vakinha mudou: não achei o total.');

console.log(JSON.stringify({ arrecadado, apoiadores: Number(campanha.supporters) || 0, em: new Date().toISOString() }));
