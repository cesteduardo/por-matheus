/* Por Matheus: horas das duas cidades, prazo, fotos, modo aberto, menu e aparência. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;

  // ---------- a hora em cada cidade, ao vivo ----------
  const relogios = $$('time[data-fuso]').map(el => {
    const [hora, seg, dia] = ['data-hora', 'data-seg', 'data-dia'].map(a => $(`[${a}]`, el));
    const timeZone = el.dataset.fuso;
    return {
      el, hora, seg, dia,
      h: new Intl.DateTimeFormat('pt-BR', { timeZone, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }),
      d: new Intl.DateTimeFormat('pt-BR', { timeZone, weekday: 'long' }),
    };
  });

  // dias até a audiência, contados no calendário do Brasil
  const audiencia = Date.UTC(2027, 0, 21);
  const hojeNoBrasil = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });
  const contar = agora => {
    const [ano, mes, dia] = hojeNoBrasil.format(agora).split('-').map(Number);
    const faltam = Math.round((audiencia - Date.UTC(ano, mes - 1, dia)) / 864e5);
    $('#contagem').textContent = faltam > 1 ? `Faltam ${faltam} dias` : faltam === 1 ? 'É amanhã' : faltam === 0 ? 'É hoje' : 'de 2027';
    if (faltam < 0) $('#ate')?.remove();
  };

  // hora, dia da semana e prazo só mudam na virada do minuto; os segundos são os mesmos nas duas cidades
  let minuto, espera, naTela = true;
  const bater = () => {
    clearTimeout(espera);
    const agora = new Date(), m = Math.floor(agora / 6e4);
    if (m !== minuto) {
      minuto = m;
      for (const r of relogios) {
        const p = Object.fromEntries(r.h.formatToParts(agora).map(x => [x.type, x.value]));
        r.hora.textContent = `${+p.hour}h${p.minute}`;
        r.dia.textContent = r.d.format(agora);
        r.el.dateTime = agora.toISOString();
        r.el.hidden = false;
      }
      contar(agora);
    }
    const s = String(agora.getSeconds()).padStart(2, '0');
    for (const r of relogios) r.seg.textContent = `${s}s`;
    // fora da tela, basta acertar uma vez por minuto; com a aba escondida, nada roda
    if (!document.hidden) espera = setTimeout(bater, naTela ? 1000 - agora % 1000 : 6e4 - agora % 6e4);
  };
  bater();
  document.addEventListener('visibilitychange', bater);
  new IntersectionObserver(es => { naTela = es.at(-1).isIntersecting; bater(); }).observe($('.cidade'));

  const c = window.CAMPANHA || {};
  const el = (tag, texto, attrs = {}) => Object.assign(document.createElement(tag), { textContent: texto }, attrs);

  // ---------- meta ----------
  const real = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: Number(v) % 1 ? 2 : 0 });
  const meta = Number(c.meta) || 0;
  if (meta) $$('[data-meta]').forEach(x => { x.textContent = meta % 1000 ? real(meta) : `R$\u00a0${(meta / 1000).toLocaleString('pt-BR')} mil`; });

  // ---------- doações: abrem com o nome de quem recebe e uma chave Pix, aleatória ou celular codificado, em dados.js ----------
  const conta = c.conta || {};
  const aleatoria = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(conta.chave || '') ? conta.chave.toLowerCase() : '';
  const celular = (() => { try { return atob(conta.celular || '').match(/^\+55\d{11}$/)?.[0] || ''; } catch { return ''; } })();
  const chave = conta.nome ? aleatoria || celular : '';
  if (conta.chave && !aleatoria) console.warn('A chave Pix em "chave" precisa ser aleatória.');

  // ---------- a página nasce aberta; sem chave, fecha ----------
  if (!chave) {
    delete raiz.dataset.doacoes;
    $$('[data-aberto]').forEach(x => { x.hidden = true; });
    $$('[data-fechado], #valor-nota').forEach(x => { x.hidden = false; });
    $('#extrato').hidden = true;
  }

  // ---------- fotos: com três ou mais, um carrossel sem fim ----------
  const carrossel = (album, palco, figs) => {
    const n = figs.length, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let pos = 0, alvo = 0, vel = 0, quadro = 0, antes = 0;
    const volta = d => d - n * Math.round(d / n);  // de uma foto a outra pelo lado mais curto
    const passo = () => figs[0].offsetWidth + 14;
    const desenhar = () => figs.forEach((f, i) => {
      const d = volta(i - pos);
      f.style.transform = `translateX(calc(${d * 100}% + ${d * 14}px))`;
      f.lastChild.style.opacity = Math.max(0, 1 - 2.5 * Math.abs(d));
    });
    const mola = t => {
      const dt = Math.min(.032, (t - antes) / 1000 || .016);
      antes = t;
      vel += (81 * (alvo - pos) - 18 * vel) * dt;
      pos += vel * dt;
      if (Math.abs(alvo - pos) < .0005 && Math.abs(vel) < .005) { pos = alvo; vel = quadro = 0; } else quadro = requestAnimationFrame(mola);
      desenhar();
    };

    // guia: um ponto por foto; o da vez vira uma barra que se enche
    const guia = el('div', '', { className: 'guia' }), pontos = el('div', '', { className: 'pontos' });
    const botoes = figs.map((f, i) => {
      const b = el('button', '', { type: 'button' });
      b.setAttribute('aria-label', `Foto ${i + 1} de ${n}`);
      b.append(document.createElement('i'));
      b.addEventListener('click', () => ir(alvo + volta(i - alvo)));
      return b;
    });
    const ir = k => {
      alvo = Math.round(k);
      const vez = (alvo % n + n) % n;
      botoes.forEach((b, i) => { if (i === vez) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      cancelAnimationFrame(quadro);
      if (quieto) { pos = alvo; desenhar(); } else quadro = requestAnimationFrame(t => { antes = t - 16; mola(t); });
    };
    pontos.addEventListener('animationend', () => ir(alvo + 1));
    pontos.append(...botoes);

    const toca = el('button', '', { type: 'button', className: 'toca' });
    toca.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pausa" d="M8.5 6.5v11M15.5 6.5v11"/><path class="segue" d="M8.5 6.2v11.6L18 12z"/></svg>';
    const tocar = sim => { album.toggleAttribute('data-toca', sim); toca.setAttribute('aria-label', sim ? 'Pausar as fotos' : 'Passar as fotos'); };
    toca.addEventListener('click', () => tocar(!album.hasAttribute('data-toca')));
    guia.append(pontos, toca);
    album.append(guia);
    tocar(!quieto);

    // dedo, mouse e trackpad
    let x0 = null, p0 = 0, ux = 0, ut = 0, v = 0, andou = false, solta = 0;
    palco.addEventListener('pointerdown', e => {
      if (e.button) return;
      x0 = ux = e.clientX; p0 = pos; ut = e.timeStamp; v = 0; andou = false;
    });
    palco.addEventListener('pointermove', e => {
      if (x0 === null || (!andou && Math.abs(e.clientX - x0) < 6)) return;
      if (!andou) { andou = true; x0 = e.clientX; p0 = pos; cancelAnimationFrame(quadro); palco.setPointerCapture(e.pointerId); album.dataset.arrasta = ''; }
      v = (ux - e.clientX) / passo() / Math.max(8, e.timeStamp - ut) * 1000;
      ux = e.clientX; ut = e.timeStamp;
      pos = p0 + (x0 - e.clientX) / passo();
      desenhar();
    });
    const soltar = e => {
      if (x0 === null) return;
      x0 = null;
      delete album.dataset.arrasta;
      if (andou) { vel = Math.max(-4, Math.min(4, v)); ir(Math.max(alvo - 1, Math.min(alvo + 1, Math.round(pos + v * .18)))); }
      else if (e.type === 'pointerup') {
        const r = palco.getBoundingClientRect(), k = Math.round((e.clientX - r.left - r.width / 2) / passo());
        if (k) ir(alvo + k);
      }
    };
    palco.addEventListener('pointerup', soltar);
    palco.addEventListener('pointercancel', soltar);
    palco.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      cancelAnimationFrame(quadro);
      vel = 0;
      pos = Math.max(alvo - 1, Math.min(alvo + 1, pos + e.deltaX / passo()));
      desenhar();
      clearTimeout(solta);
      solta = setTimeout(() => ir(Math.abs(pos - alvo) > .15 ? alvo + Math.sign(pos - alvo) : alvo), 90);
    }, { passive: false });

    // só anda quando está à vista; as fotos carregam um pouco antes
    new IntersectionObserver(es => album.toggleAttribute('data-vista', es.at(-1).isIntersecting), { threshold: .4 }).observe(palco);
    const chega = new IntersectionObserver(es => { if (es.at(-1).isIntersecting) { figs.forEach(f => { f.firstChild.loading = 'eager'; }); chega.disconnect(); } }, { rootMargin: '600px' });
    chega.observe(palco);
    ir(0);
    desenhar();
  };
  const fotos = (c.fotos || []).filter(f => f.arquivo);
  if (fotos.length) {
    const album = $('#album'), palco = el('div', '', { className: 'palco' });
    const figs = fotos.map(f => {
      const fig = document.createElement('figure');
      fig.append(el('img', '', { src: f.arquivo, alt: f.descricao || '', loading: 'lazy', draggable: false }), el('figcaption', f.legenda || ''));
      return fig;
    });
    palco.append(...figs);
    album.append(palco);
    album.hidden = false;
    if (figs.length > 2) carrossel(album, palco, figs); else palco.classList.add('fixo');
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

  // ---------- Pix com valor: a pessoa digita, e o QR Code e o código mudam na hora, no aparelho dela ----------
  // "15", "15,5", "1.500" e "1.500,00" viram número; o resto vira NaN
  const lerValor = texto => {
    const s = texto.replace(/R\$|\s/g, '');
    if (/^\d+(,\d{0,2})?$/.test(s) || /^\d{1,3}(\.\d{3})+(,\d{0,2})?$/.test(s)) return Number(s.replace(/\./g, '').replace(',', '.'));
    return /^\d+\.\d{1,2}$/.test(s) ? Number(s) : NaN;
  };
  const codigoPix = valor => {
    const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
    const nome = conta.nome.normalize('NFD').replace(/[^A-Za-z ]/g, '').toUpperCase().slice(0, 25).trim();
    const s = campo('00', '01') + campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', chave)) + campo('52', '0000') + campo('53', '986')
      + (valor ? campo('54', valor.toFixed(2)) : '') + campo('58', 'BR') + campo('59', nome) + campo('60', 'S J RIO PRETO') + campo('62', campo('05', 'PORMATHEUS')) + '6304';
    let crc = 0xFFFF;
    for (const l of s) {
      crc ^= l.charCodeAt(0) << 8;
      for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? crc << 1 ^ 0x1021 : crc << 1) & 0xFFFF;
    }
    return s + crc.toString(16).toUpperCase().padStart(4, '0');
  };
  const abrirPix = () => {
    const form = $('#doar'), campo = $('#quanto'), erro = $('#erro'), copiar = $('[type=submit]', form);
    const qr = $('.qr', form), nota = $('#nota'), codigo = $('.codigo', form), atalhos = $$('.valores button', form);
    const maximo = meta || 60000;
    const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: v % 1 ? 2 : 0 });
    let rotulo, volta;

    $('#titular').textContent = conta.nome;
    $('#titular').after(`${conta.parentesco ? `, ${conta.parentesco}` : ''}${conta.banco ? ` (${conta.banco})` : ''}.`);
    if (c.atualizado) $('#extrato').textContent = `Total atualizado em ${c.atualizado}.`;

    const desenhar = () => {
      if (!window.QR) return;
      const { data, size } = window.QR.encode(codigo.textContent, { ecc: 'M', border: 0 });
      const d = data.map((l, y) => l.map((p, x) => p ? `M${x} ${y}h1v1h-1z` : '').join('')).join('');
      qr.innerHTML = `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="QR Code do Pix" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
    };
    const problema = () => {
      const v = lerValor(campo.value);
      if (!campo.value.trim()) return '';
      return Number.isNaN(v) ? 'Digite só o valor, como 15 ou 15,50.' : v < 1 ? 'O valor mínimo é R$ 1.' : v > maximo ? `O valor máximo é o da meta: ${metaTexto}.` : '';
    };
    const avisar = () => {
      erro.textContent = problema();
      if (erro.textContent) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
      return erro.textContent;
    };
    // sem valor, ou com valor errado, o código sai em branco e o app do banco pergunta quanto é
    const atualizar = () => {
      const v = campo.value.trim() && !problema() ? lerValor(campo.value) : 0;
      codigo.textContent = codigoPix(v);
      codigo.hidden = true;
      clearTimeout(volta);
      copiar.textContent = rotulo = v ? `Copiar Pix de ${reais(v)}` : 'Copiar código Pix';
      nota.textContent = v ? `QR Code de ${reais(v)}` : 'QR Code sem valor definido';
      atalhos.forEach(b => b.setAttribute('aria-pressed', Number(b.value) === v));
      if (erro.textContent) avisar();
      desenhar();
    };
    atualizar();
    // o desenho só é baixado com as doações abertas; se falhar, o código para copiar continua valendo
    if (window.QR) desenhar();
    else document.head.append(Object.assign(document.createElement('script'), { src: 'assets/js/qr.js', onload: desenhar, onerror: () => { qr.hidden = true; } }));

    campo.addEventListener('input', atualizar);
    campo.addEventListener('change', avisar);
    atalhos.forEach(b => b.addEventListener('click', () => { campo.value = b.value; atualizar(); }));
    copiar.setAttribute('aria-live', 'polite');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (avisar()) { campo.focus(); return; }
      try { await navigator.clipboard.writeText(codigo.textContent); copiar.textContent = 'Código copiado'; }
      catch { codigo.hidden = false; getSelection().selectAllChildren(codigo); copiar.textContent = 'Código selecionado: copie'; }
      clearTimeout(volta);
      volta = setTimeout(() => { copiar.textContent = rotulo; }, 4000);
    });
  };

  // ---------- placar das doações: total, barra, apoiadores e contas ----------
  const metaTexto = $('tfoot [data-meta]').textContent;
  const exato = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const barra = $('#barra');
  let soma = 0;

  const mostrar = (total, apoiadores) => {
    const pct = meta ? total / meta * 100 : 0;
    soma = total;
    $('i', barra).style.width = total > 0 ? `max(12px, ${Math.min(100, pct)}%)` : 0;
    barra.setAttribute('aria-valuenow', Math.min(100, Math.floor(pct)));
    barra.setAttribute('aria-valuetext', `${exato(total)} de ${metaTexto}`);
    // antes da primeira doação, o número grande é a meta; depois, o total arrecadado
    $('#valor-nota').hidden = !(total > 0);
    if (total > 0) {
      $('#valor-nome').textContent = 'Arrecadado';
      $('#valor').textContent = exato(total);
      $('#valor-nota').textContent = `de ${metaTexto}`;
      $('#placar-pct').textContent = pct < 1 ? 'Menos de 1% da meta' : `${Math.floor(pct)}% da meta`;
      $('#placar-resto').textContent = total < meta ? `Faltam ${exato(Math.round((meta - total) * 100) / 100)}` : 'Meta alcançada';
    }
    if (apoiadores > 0) {
      $('#apoiadores').hidden = false;
      $('#apoiadores dd').textContent = Number(apoiadores).toLocaleString('pt-BR');
    }
    contas();
  };
  const contas = () => {
    const gastos = Array.isArray(c.gastos) ? c.gastos : [];
    if (!(soma > 0) || !gastos.length) return;  // sem gastos lançados, a tabela só repetiria o total
    $('#contas').hidden = false;
    $('#contas-data').textContent = c.atualizado ? `Gastos atualizados em ${c.atualizado}.` : '';
    const linha = (nome, nota, valor) => {
      const tr = document.createElement('tr');
      const th = el('th', nome, { scope: 'row' });
      if (nota) th.append(el('small', nota));
      tr.append(th, el('td', real(valor)));
      return tr;
    };
    $('#contas tbody').replaceChildren(
      linha('Arrecadado', '', soma),
      ...gastos.map(g => linha(g[1], g[0], -g[2])),
      linha('Saldo', '', soma - gastos.reduce((s, g) => s + Number(g[2]), 0)),
    );
  };

  // ---------- modo aberto ----------
  if (chave) {
    const texto = `Matheus Nunes Barbosa, de Rio Preto, foi vítima de tráfico de pessoas e está preso na Malásia. Ele precisa de um advogado. A meta da campanha é ${metaTexto}. Entenda o caso e veja como ajudar: ${location.href.split('#')[0]}`;
    $$('[data-zap]').forEach(a => { a.href = `https://wa.me/?text=${encodeURIComponent(texto)}`; });

    mostrar(Number(c.arrecadado) || 0, c.apoiadores);
    abrirPix();
  }

  // ---------- cartão: acompanha a rolagem; mais alto que a tela, desliza o que faltar, sem esconder o QR Code sob o menu ----------
  const cartao = $('.apoio');
  let topo = 92, antes = scrollY;
  const acompanhar = () => {
    const qr = $(chave ? '.qr' : '.vaga--qr', cartao);
    const fim = Math.min(92, Math.max(innerHeight - cartao.offsetHeight - 16, 86 - qr.offsetTop));
    topo = Math.min(92, Math.max(fim, topo - (scrollY - antes)));
    antes = scrollY;
    cartao.style.top = `${topo}px`;
  };
  addEventListener('scroll', acompanhar, { passive: true });
  addEventListener('resize', acompanhar);
  new ResizeObserver(acompanhar).observe(cartao);

  // ---------- ilha: marca a seção que está sendo lida ----------
  // Com a lista de fontes aberta e na tela, só "Notícias" fica marcado: ela fica no fim da página e não chega à linha das seções.
  const itens = $$('nav a'), fontes = $('#fontes'), lidas = new Set();
  let fontesNaTela = false;
  const marcarMenu = () => {
    const noticias = fontesNaTela && fontes.open;
    itens.forEach(a => { const id = a.hash.slice(1); if (noticias ? id === 'fontes' : lidas.has(id)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? lidas.add(e.target.id) : lidas.delete(e.target.id)); marcarMenu(); }, { rootMargin: '-30% 0px -69% 0px' });
  $$('.corpo > section').forEach(s => io.observe(s));
  new IntersectionObserver(es => { fontesNaTela = es.at(-1).isIntersecting; marcarMenu(); }, { rootMargin: '0px 0px -40% 0px' }).observe(fontes);
  fontes.addEventListener('toggle', marcarMenu);

  // ---------- menu do celular ----------
  const menu = $('.menu');
  document.addEventListener('click', e => { if (!menu.contains(e.target) || e.target.closest('.menu a')) menu.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

  // ---------- fontes: o número no texto abre a lista e vai até o item; "Notícias", no menu, abre a lista inteira ----------
  const abrirFonte = hash => {
    if (hash === '#fontes') { $('#fontes').open = true; $('#fontes').scrollIntoView(); }
    else if (/^#fonte-\d+$/.test(hash)) { $('#fontes').open = true; $(hash)?.scrollIntoView({ block: 'center' }); }
  };
  document.addEventListener('click', e => { const a = e.target.closest('sup a, a[href="#fontes"]'); if (a) requestAnimationFrame(() => abrirFonte(a.hash)); });
  abrirFonte(location.hash);

  // ---------- interruptor de luz, no topo ----------
  const botao = $('#aparencia');
  const marcar = () => botao.setAttribute('aria-checked', raiz.dataset.tema === 'escuro');
  marcar();
  botao.addEventListener('click', () => {
    const escuro = raiz.dataset.tema !== 'escuro';
    if (escuro) raiz.dataset.tema = 'escuro'; else delete raiz.dataset.tema;
    try { localStorage.setItem('por-matheus-tema', escuro ? 'escuro' : 'claro'); } catch { /* navegação privada */ }
    marcar();
  });
}
