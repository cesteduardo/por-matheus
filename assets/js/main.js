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

  // ---------- Pix direto: valor digitado -> código Pix, tudo no aparelho de quem doa ----------
  const conta = c.conta || {};
  const chave = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(conta.chave || '') && conta.nome ? conta.chave.toLowerCase() : '';
  if (conta.chave && !chave) console.warn('Doações fechadas: a chave Pix precisa ser aleatória, e o nome, preenchido.');

  // "15", "15,5", "1.500" e "1.500,00" viram número; o resto vira NaN
  const lerValor = texto => {
    const s = texto.replace(/R\$|\s/g, '');
    if (/^\d+(,\d{1,2})?$/.test(s) || /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) return Number(s.replace(/\./g, '').replace(',', '.'));
    return /^\d+\.\d{1,2}$/.test(s) ? Number(s) : NaN;
  };
  const codigoPix = valor => {
    const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
    const nome = conta.nome.normalize('NFD').replace(/[^A-Za-z ]/g, '').toUpperCase().slice(0, 25).trim();
    const s = campo('00', '01') + campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', chave)) + campo('52', '0000') + campo('53', '986')
      + campo('54', valor.toFixed(2)) + campo('58', 'BR') + campo('59', nome) + campo('60', 'S J RIO PRETO') + campo('62', campo('05', 'PORMATHEUS')) + '6304';
    let crc = 0xFFFF;
    for (const l of s) {
      crc ^= l.charCodeAt(0) << 8;
      for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? crc << 1 ^ 0x1021 : crc << 1) & 0xFFFF;
    }
    return s + crc.toString(16).toUpperCase().padStart(4, '0');
  };
  // o desenho do QR Code só é baixado por quem vai doar
  const carregarQR = () => window.QR ? Promise.resolve() : new Promise((ok, falha) => {
    document.head.append(Object.assign(document.createElement('script'), { src: 'assets/js/qr.js', onload: ok, onerror: falha }));
  });
  const pixDireto = () => {
    const form = $('#doar'), campo = $('#quanto'), erro = $('#erro'), gerar = $('[type=submit]', form);
    const janela = $('#janela'), copiar = $('#copiar'), codigo = $('.codigo', janela), qr = $('.janela-qr', janela);
    const maximo = meta || 60000;
    const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: v % 1 ? 2 : 0 });
    let volta;

    $('#titular').textContent = conta.nome;
    $('#titular').after(`${conta.parentesco ? `, ${conta.parentesco}` : ''}${conta.banco ? ` (${conta.banco})` : ''}.`);
    $('#extrato').hidden = false;
    $('#extrato').textContent = c.atualizado ? `Total conferido no extrato em ${c.atualizado}.` : 'Atualizamos o total conforme conferimos o extrato.';

    const mudar = () => {
      const v = lerValor(campo.value);
      gerar.textContent = v >= 1 && v <= maximo ? `Gerar Pix de ${reais(v)}` : 'Gerar Pix';
      $$('.valores button', form).forEach(b => b.setAttribute('aria-pressed', Number(b.value) === v));
      erro.textContent = '';
      campo.removeAttribute('aria-invalid');
    };
    mudar();
    campo.addEventListener('input', mudar);
    campo.addEventListener('focus', () => carregarQR().catch(() => {}), { once: true });
    $$('.valores button', form).forEach(b => b.addEventListener('click', () => { campo.value = b.value; mudar(); }));
    $$('a[data-doar]').forEach(a => { a.href = '#doar'; a.addEventListener('click', () => campo.focus({ preventScroll: true })); });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const v = lerValor(campo.value);
      const problema = !campo.value.trim() ? 'Digite o valor da doação.' : Number.isNaN(v) ? 'Digite só o valor, como 15 ou 15,50.'
        : v < 1 ? 'O valor mínimo é R$ 1.' : v > maximo ? `O valor máximo é o da meta: ${metaTexto}.` : '';
      if (problema) {
        erro.textContent = problema;
        campo.setAttribute('aria-invalid', 'true');
        campo.focus();
        return;
      }
      codigo.textContent = codigoPix(v);
      codigo.hidden = true;
      clearTimeout(volta);
      copiar.textContent = 'Copiar código Pix';
      $('#janela-valor').textContent = reais(v);
      try {
        await carregarQR();
        const { data, size } = window.QR.encode(codigo.textContent, { ecc: 'M', border: 0 });
        const d = data.map((l, y) => l.map((p, x) => p ? `M${x} ${y}h1v1h-1z` : '').join('')).join('');
        qr.innerHTML = `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="QR Code do Pix" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
        qr.hidden = false;
      } catch { qr.hidden = true; /* sem o desenho, o código para copiar continua valendo */ }
      if (!janela.open) janela.showModal();
      copiar.focus({ preventScroll: true });
    });
    copiar.setAttribute('aria-live', 'polite');
    copiar.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(codigo.textContent); copiar.textContent = 'Código copiado'; }
      catch { codigo.hidden = false; getSelection().selectAllChildren(codigo); copiar.textContent = 'Código selecionado: copie'; }
      clearTimeout(volta);
      volta = setTimeout(() => { copiar.textContent = 'Copiar código Pix'; }, 4000);
    });
    janela.addEventListener('click', e => { if (e.target === janela) janela.close(); });
  };

  // ---------- placar das doações: total, barra, apoiadores e contas ----------
  const metaTexto = $('tfoot [data-meta]').textContent;
  const inteiro = v => real(Math.floor(v));
  const barra = $('#barra'), calmo = matchMedia('(prefers-reduced-motion:reduce)');
  let soma = 0, quadro;

  const escreverTotal = v => {
    $('#valor-nome').textContent = 'Arrecadado';
    $('#valor').textContent = inteiro(v);
    $('#valor-nota').textContent = `de ${metaTexto}`;
  };
  const mostrar = (total, apoiadores, animar) => {
    const antes = soma, pct = meta ? total / meta * 100 : 0;
    soma = total;
    $('i', barra).style.width = `${Math.min(100, pct)}%`;
    barra.setAttribute('aria-valuenow', Math.min(100, Math.floor(pct)));
    barra.setAttribute('aria-valuetext', `${inteiro(total)} de ${metaTexto}`);
    // antes da primeira doação, o número grande é a meta; depois, o total arrecadado
    if (total > 0) {
      $('#placar-pct').textContent = pct < 1 ? 'menos de 1% da meta' : `${Math.floor(pct)}% da meta`;
      $('#placar-resto').textContent = total < meta ? `Faltam ${real(Math.ceil(meta - total))}` : 'Meta alcançada';
      cancelAnimationFrame(quadro);
      if (animar && antes > 0 && !calmo.matches) {
        const inicio = performance.now();
        const passo = t => {
          const k = Math.min(1, (t - inicio) / 900);
          escreverTotal(antes + (total - antes) * (1 - (1 - k) ** 3));
          if (k < 1) quadro = requestAnimationFrame(passo);
        };
        quadro = requestAnimationFrame(passo);
      } else escreverTotal(total);
    }
    if (apoiadores > 0) {
      $('#apoiadores').hidden = false;
      $('#apoiadores dd').textContent = Number(apoiadores).toLocaleString('pt-BR');
    }
    contas();
  };
  const contas = () => {
    if (!(soma > 0)) return;
    $('#contas').hidden = false;
    $('#contas-data').textContent = c.atualizado ? `Gastos atualizados em ${c.atualizado}.` : '';
    const gastos = Array.isArray(c.gastos) ? c.gastos : [];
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
      linha('Saldo', chave ? '' : 'antes das taxas da plataforma', soma - gastos.reduce((s, g) => s + Number(g[2]), 0)),
    );
  };

  // lê o total da vaquinha a cada minuto e diz de quando ele é; se a leitura falhar, fica o último valor
  const acompanhar = endereco => {
    const vivo = $('#ao-vivo');
    let lido = 0, proxima;
    const idade = () => {
      if (!lido) return;
      const min = Math.max(0, Math.floor((Date.now() - lido) / 6e4)), h = Math.floor(min / 60);
      vivo.hidden = false;
      vivo.textContent = min < 1 ? 'Atualizado agora' : min < 60 ? `Atualizado há ${min} min` : h < 48 ? `Atualizado há ${h} h` : `Atualizado há ${Math.floor(h / 24)} dias`;
    };
    const ler = async () => {
      clearTimeout(proxima);
      if (document.hidden) return;
      try {
        const r = await fetch(endereco, { cache: 'no-cache' });
        const d = r.ok ? await r.json() : {};
        const em = Date.parse(d.em), total = d.arrecadado;
        if (em > lido && Number.isFinite(total) && total >= 0) {
          const primeira = !lido;
          lido = em;
          mostrar(total, d.apoiadores, !primeira);
        }
      } catch { /* sem conexão: tenta de novo no próximo minuto */ }
      idade();
      clearTimeout(proxima);
      proxima = setTimeout(ler, 6e4);
    };
    document.addEventListener('visibilitychange', ler);
    ler();
  };

  // ---------- modo aberto: só com uma chave Pix aleatória ou um endereço seguro em dados.js ----------
  if (chave || /^https:\/\/\S+$/.test(c.link || '')) {
    raiz.dataset.doacoes = 'abertas';
    $$('[data-via]').forEach(x => { x.hidden = x.dataset.via !== (chave ? 'pix' : 'link'); });
    $$('[data-aberto]').forEach(x => { x.hidden = false; });
    $$('[data-fechado]').forEach(x => { x.hidden = true; });
    if (!chave) $$('[data-doar]').forEach(a => { a.href = c.link; });
    const texto = `Matheus Nunes Barbosa, de Rio Preto, foi vítima de tráfico de pessoas e está preso na Malásia. Ele precisa de um advogado. A meta da campanha é ${metaTexto}. Entenda o caso e veja como ajudar: ${location.href.split('#')[0]}`;
    $$('[data-zap]').forEach(a => { a.href = `https://wa.me/?text=${encodeURIComponent(texto)}`; });

    mostrar(Number(c.arrecadado) || 0, c.apoiadores);
    if (chave) pixDireto();
    else if (/^https:\/\/\S+$/.test(c.placar || '')) acompanhar(c.placar);

    if (c.pix && !chave) {
      const pix = $('#pix'), copiar = $('button', pix);
      pix.hidden = false;
      $('b', pix).textContent = c.pix;
      copiar.setAttribute('aria-live', 'polite');
      copiar.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(c.pix); copiar.textContent = 'Chave copiada'; }
        catch { getSelection().selectAllChildren($('b', pix)); copiar.textContent = 'Chave selecionada: copie'; }
        setTimeout(() => { copiar.textContent = 'Copiar chave'; }, 4000);
      });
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
