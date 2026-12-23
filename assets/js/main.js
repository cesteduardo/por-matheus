/* Por Matheus: horas das duas cidades, prazo, fotos, modo aberto, menu e aparência. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;

  // ---------- a hora em cada cidade ----------
  const relogios = $$('time[data-fuso]').map(el => {
    const [hora, dia] = ['data-hora', 'data-dia'].map(a => $(`[${a}]`, el));
    const timeZone = el.dataset.fuso;
    return {
      el, hora, dia,
      h: new Intl.DateTimeFormat('pt-BR', { timeZone, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }),
      d: new Intl.DateTimeFormat('pt-BR', { timeZone, weekday: 'long' }),
    };
  });
  const acertar = () => {
    const agora = new Date();
    for (const r of relogios) {
      const p = Object.fromEntries(r.h.formatToParts(agora).map(x => [x.type, x.value]));
      r.hora.textContent = `${+p.hour}h${p.minute}`;
      r.dia.textContent = r.d.format(agora);
      r.el.dateTime = agora.toISOString();
      r.el.hidden = false;
    }
  };
  acertar();
  setInterval(acertar, 15000);

  // ---------- dias até a audiência (contados no calendário do Brasil) ----------
  const audiencia = Date.UTC(2027, 0, 21);
  const [ano, mes, dia] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()).split('-').map(Number);
  const faltam = Math.round((audiencia - Date.UTC(ano, mes - 1, dia)) / 864e5);
  const contagem = $('#contagem');
  if (faltam > 1) contagem.textContent = `Faltam ${faltam} dias`;
  else if (faltam === 1) contagem.textContent = 'É amanhã';
  else if (faltam === 0) contagem.textContent = 'É hoje';
  else contagem.textContent = 'de 2027';
  if (faltam < 0) $('#ate').remove();

  const c = window.CAMPANHA || {};
  const el = (tag, texto, attrs = {}) => Object.assign(document.createElement(tag), { textContent: texto }, attrs);

  // ---------- meta ----------
  const real = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: Number(v) % 1 ? 2 : 0 });
  const meta = Number(c.meta) || 0;
  if (meta) $$('[data-meta]').forEach(x => { x.textContent = meta % 1000 ? real(meta) : `R$\u00a0${(meta / 1000).toLocaleString('pt-BR')} mil`; });

  // ---------- retrato: ele abre a página, a cidade desce para "O caso" ----------
  if (c.retrato && c.retrato.arquivo) {
    const cidade = $('.cidade');
    const fig = document.createElement('figure');
    fig.className = 'retrato';
    const img = el('img', '', { src: c.retrato.arquivo, alt: c.retrato.descricao || 'Retrato de Matheus' });
    if (c.retrato.foco) img.style.objectPosition = c.retrato.foco;
    fig.append(img);
    if (c.retrato.legenda) fig.append(el('figcaption', c.retrato.legenda));
    cidade.replaceWith(fig);
    $('#lugar').append(cidade);
  }

  // ---------- fotos da família ----------
  const fotos = (c.fotos || []).filter(f => f.arquivo);
  if (fotos.length) {
    const album = $('#album');
    album.hidden = false;
    album.append(...fotos.map(f => {
      const fig = document.createElement('figure');
      fig.append(el('img', '', { src: f.arquivo, alt: f.descricao || '', loading: 'lazy' }));
      if (f.legenda) fig.append(el('figcaption', f.legenda));
      return fig;
    }));
  }

  // ---------- atualizações ----------
  const novas = Array.isArray(c.atualizacoes) ? c.atualizacoes : [];
  if (novas.length) {
    $('#atualizacoes').hidden = false;
    $('#atualizacoes dl').append(...novas.map(([dia, texto]) => {
      const div = document.createElement('div');
      div.append(el('dt', dia), el('dd', texto));
      return div;
    }));
  }

  // ---------- modo aberto: só com um endereço seguro em dados.js ----------
  if (/^https:\/\/\S+$/.test(c.link || '')) {
    raiz.dataset.doacoes = 'abertas';
    $$('[data-aberto]').forEach(x => { x.hidden = false; });
    $$('[data-fechado]').forEach(x => { x.hidden = true; });
    $$('[data-doar]').forEach(a => { a.href = c.link; a.textContent = 'Doar agora'; });
    const texto = `Matheus Nunes Barbosa, de Rio Preto, está preso na Malásia e precisa de um advogado. A meta da vaquinha é ${$('[data-meta]').textContent}. Entenda o caso e veja como ajudar: ${location.href.split('#')[0]}`;
    $$('[data-zap]').forEach(a => { a.href = `https://wa.me/?text=${encodeURIComponent(texto)}`; });

    // a barra só aparece depois da primeira doação; antes, o cartão mostra a meta
    const soma = Number(c.arrecadado) || 0;
    if (soma > 0) {
      $('#valor-nome').textContent = 'Arrecadado';
      $('#valor').textContent = real(soma);
      $('#valor-nota').textContent = meta ? `de ${$('[data-meta]:not(#valor)').textContent}` : '';
    }
    if (soma > 0 && meta) {
      const pct = Math.min(100, Math.round(soma / meta * 100));
      const barra = $('#barra');
      barra.hidden = false;
      barra.setAttribute('aria-valuenow', pct);
      barra.setAttribute('aria-valuetext', `${real(soma)} de ${real(meta)}`);
      $('i', barra).style.width = `${pct}%`;
    }
    if (c.apoiadores > 0) {
      $('#apoiadores').hidden = false;
      $('#apoiadores dd').textContent = Number(c.apoiadores).toLocaleString('pt-BR');
    }
    if (c.pix) {
      const pix = $('#pix'), copiar = $('button', pix);
      pix.hidden = false;
      $('b', pix).textContent = c.pix;
      copiar.setAttribute('aria-live', 'polite');
      copiar.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(c.pix); copiar.textContent = 'Chave copiada'; }
        catch { getSelection().selectAllChildren($('b', pix)); copiar.textContent = 'Chave selecionada, copie'; }
        setTimeout(() => { copiar.textContent = 'Copiar chave'; }, 4000);
      });
    }


    if (soma > 0) {
      $('#contas').hidden = false;
      $('#contas-data').textContent = c.atualizado ? `Atualizado em ${c.atualizado}.` : '';
      const gastos = Array.isArray(c.gastos) ? c.gastos : [];
      const total = gastos.reduce((s, g) => s + Number(g[2]), 0);
      const linha = (nome, nota, valor) => {
        const tr = document.createElement('tr');
        const th = el('th', nome, { scope: 'row' });
        if (nota) th.append(el('small', nota));
        tr.append(th, el('td', real(valor)));
        return tr;
      };
      $('#contas tbody').append(
        linha('Arrecadado', '', c.arrecadado),
        ...gastos.map(g => linha(g[1], g[0], -g[2])),
        linha('Em conta', '', c.arrecadado - total),
      );
    }
  }

  // ---------- ilha: marca a seção que está sendo lida ----------
  const itens = $$('nav a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    const a = itens.find(x => x.hash === `#${e.target.id}`);
    if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  }), { rootMargin: '-30% 0px -69% 0px' });
  $$('.corpo > section').forEach(s => io.observe(s));

  // ---------- menu do celular ----------
  const menu = $('.menu');
  document.addEventListener('click', e => { if (!menu.contains(e.target) || e.target.closest('.menu a')) menu.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

  // ---------- fontes: o número no texto abre a lista e vai até o item ----------
  const abrirFonte = hash => { if (/^#fonte-\d+$/.test(hash)) { $('#fontes').open = true; $(hash)?.scrollIntoView({ block: 'center' }); } };
  document.addEventListener('click', e => { const a = e.target.closest('sup a'); if (a) requestAnimationFrame(() => abrirFonte(a.hash)); });
  abrirFonte(location.hash);

  // ---------- aparência ----------
  const botao = $('#aparencia');
  const nomear = () => { botao.textContent = raiz.dataset.tema === 'escuro' ? 'Usar fundo claro' : 'Usar fundo escuro'; };
  botao.hidden = false;
  nomear();
  botao.addEventListener('click', () => {
    const escuro = raiz.dataset.tema !== 'escuro';
    if (escuro) raiz.dataset.tema = 'escuro'; else delete raiz.dataset.tema;
    try { localStorage.setItem('por-matheus-tema', escuro ? 'escuro' : 'claro'); } catch { /* navegação privada */ }
    nomear();
  });
}
