(function () {
  const sb = window.supabase.createClient(JPM.url, JPM.key);
  const $ = (id) => document.getElementById(id);
  const esc = (t) => { const d = document.createElement('div'); d.textContent = t || ''; return d.innerHTML; };
  const celular = window.matchMedia('(max-width: 700px)');
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Copiar chave PIX ---------- */
  $('copiar').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText('juntospelomarcelo@gmail.com'); }
    catch (err) {
      const t = document.createElement('textarea'); t.value = 'juntospelomarcelo@gmail.com';
      document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) {} t.remove();
    }
    b.textContent = 'Chave copiada!'; setTimeout(() => { b.textContent = 'Copiar chave'; }, 2500);
  });

  /* ---------- Irmãos de missão ---------- */
  async function carregarIrmaos() {
    const sec = $('artistas'), faixa = $('irmaos-faixa');
    const { data, error } = await sb.from('irmaos').select('id,nome,instagram,foto_path').eq('status', 'aprovado').order('decidido_em', { ascending: true });
    const mini = $('irmaos-mini');
    if (error || !data || !data.length) { sec.style.display = 'none'; mini.style.display = 'none'; return; }
    sec.style.display = '';
    const fotos = mini.firstElementChild;
    fotos.innerHTML = data.slice(-5).reverse().map((p, k) => '<img src="' + sb.storage.from(JPM.bucket).getPublicUrl(p.foto_path).data.publicUrl + '" alt="" style="width:46px;height:46px;border-radius:50%;object-fit:cover;margin-left:' + (k ? '-12px' : '0') + ';box-shadow:0 0 0 2px #050E22,0 0 0 3.5px #E3C276">').join('');
    const recentes = data.slice().reverse(), nomes = recentes.map((p) => p.nome), n = nomes.length;
    let destaque;
    if (n === 1) destaque = nomes[0];
    else if (n === 2) destaque = nomes[0] + ' e ' + nomes[1];
    else if (n === 3) destaque = nomes[0] + ', ' + nomes[1] + ' e ' + nomes[2];
    else destaque = nomes[0] + ', ' + nomes[1] + ', ' + nomes[2] + ' e outros irmãos de missão';
    mini.querySelector('strong').textContent = destaque;
    mini.querySelector('strong').nextSibling.nextSibling.textContent = n === 1 ? 'está junto nesta corrente' : 'estão juntos nesta corrente';
    [...fotos.querySelectorAll('img')].forEach((im, k) => { im.alt = nomes[k] || ''; im.title = nomes[k] || ''; });
    mini.style.display = 'flex';
    const item = (p) => {
      const foto = sb.storage.from(JPM.bucket).getPublicUrl(p.foto_path).data.publicUrl;
      const insta = (p.instagram || '').replace(/^@/, '');
      const link = insta ? 'https://instagram.com/' + encodeURIComponent(insta) : null;
      const inner = '<img src="' + foto + '" alt="' + esc(p.nome) + '" loading="lazy" style="width:96px;height:96px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #050E22,0 0 0 3.5px #E3C276">' +
        '<span style="font-size:13px;font-weight:600;color:#FFFFFF;text-align:center;line-height:1.3">' + esc(p.nome) + '</span>' +
        (insta ? '<span style="margin-top:-6px;font-size:12px;color:#9FB2D6">@' + esc(insta) + '</span>' : '');
      const st = 'flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:10px;width:130px;text-decoration:none';
      return link ? '<a href="' + link + '" target="_blank" rel="noopener" style="' + st + '">' + inner + '</a>' : '<div style="' + st + '">' + inner + '</div>';
    };
    const html = data.map(item).join('');
    const cabe = Math.floor(faixa.parentElement.clientWidth / 158);
    if (data.length <= cabe || semMovimento.matches) {
      faixa.className = '';
      faixa.style.cssText = 'display:flex;gap:28px;padding:6px 0;justify-content:' + (data.length <= cabe ? 'center' : 'flex-start') + ';overflow-x:auto;scrollbar-width:none';
      faixa.innerHTML = html;
    } else {
      faixa.className = 'rolando';
      faixa.style.cssText = 'display:flex;gap:28px;padding:6px 0;width:max-content;animation-duration:' + Math.max(25, data.length * 4) + 's';
      faixa.innerHTML = html + html.replace(/<(a|div) /g, '<$1 aria-hidden="true" tabindex="-1" ');
    }
  }

  /* ---------- Recadinhos ---------- */
  const POR_VEZ = 6;
  let mostrando = POR_VEZ, recados = [];
  const CARD = 'box-sizing:border-box;min-width:0;padding:22px 24px 18px;border-radius:6px 22px 6px 22px;background:linear-gradient(160deg,#F6EEDC,#E9DDC0);color:#1A2440;box-shadow:0 18px 40px rgba(0,0,0,0.35);display:flex;flex-direction:column;gap:8px';
  const MURAL = 'column-width:300px;column-gap:26px;max-width:1100px;margin:0 auto;width:100%';
  const TILT = ['rotate(-2deg)', 'rotate(1.5deg) translateY(18px)', 'rotate(-1deg)', 'rotate(2deg)', 'rotate(-1.5deg) translateY(12px)', 'rotate(1deg)'];
  const lista = $('mural-lista'), LISTA = lista.style.cssText;

  function bilhete(x, i, mob) {
    const tilt = ['rotate(-1.2deg)', 'rotate(0.9deg)', 'rotate(-0.6deg)', 'rotate(1.2deg)', 'rotate(-0.9deg)', 'rotate(0.6deg)'][i % 6];
    const lugar = mob ? 'margin:0;flex:0 0 78%;scroll-snap-align:center' : 'margin:0 0 22px';
    return '<figure style="' + CARD + ';' + lugar + ';transform:' + tilt + '">' +
      '<span aria-hidden="true" style="font-family:\'Playfair Display\',serif;font-size:44px;line-height:0.5;height:18px;color:#C49A45">“</span>' +
      '<blockquote style="margin:0;font-family:\'Playfair Display\',serif;font-style:italic;font-size:17px;line-height:1.5;overflow-wrap:anywhere">' + esc(x.recado) + '</blockquote>' +
      '<figcaption style="display:flex;flex-direction:column;gap:0;margin-top:2px"><span style="font-family:\'Great Vibes\',cursive;font-size:28px;line-height:1.15;color:#1C3B78">' + esc(x.nome) + '</span>' +
      (x.cidade ? '<span style="font-family:Montserrat,sans-serif;font-size:12px;color:#5A6A8A">' + esc(x.cidade) + '</span>' : '') + '</figcaption></figure>';
  }
  function desenharMural() {
    const mob = celular.matches;
    if (!recados.length) {
      lista.style.cssText = LISTA;
      lista.innerHTML = '<p style="margin:0;font-family:\'Playfair Display\',serif;font-style:italic;font-size:20px;color:#C9D3E6">Seja o primeiro a deixar um recadinho para o Marcelo.</p>';
      $('ver-mais').parentElement.style.display = 'none'; $('dica-arrastar').hidden = true; return;
    }
    lista.style.cssText = mob
      ? 'display:flex;flex-wrap:nowrap;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;padding:24px 11% 36px;margin:0 -24px;scrollbar-width:none'
      : MURAL;
    const vis = mob ? recados : recados.slice(0, mostrando);
    if (mob) {
      lista.innerHTML = vis.map((x, i) => bilhete(x, i, mob)).join('');
    } else {
      const cols = Math.max(1, Math.min(3, vis.length, Math.floor((lista.parentElement.clientWidth + 26) / 326)));
      const colunas = Array.from({ length: cols }, () => ({ h: 0, html: '' }));
      vis.forEach((x, i) => {
        const c = colunas.reduce((m, k) => (k.h < m.h ? k : m), colunas[0]);
        c.html += bilhete(x, i, false);
        c.h += 140 + (x.recado || '').length * 0.9 + (x.cidade || '').length * 0.3;
      });
      lista.style.cssText = 'display:flex;justify-content:center;align-items:flex-start;gap:26px;width:100%;max-width:1100px;margin:0 auto';
      lista.innerHTML = colunas.map((c) => '<div style="flex:0 1 340px;min-width:0;display:flex;flex-direction:column">' + c.html + '</div>').join('');
    }
    $('ver-mais').parentElement.style.display = (mob || recados.length <= mostrando) ? 'none' : 'flex';
    $('dica-arrastar').hidden = !mob || recados.length < 2;
  }
  async function carregarRecados() {
    const [{ data }, { data: total }] = await Promise.all([
      sb.from('recados').select('nome,cidade,recado,criado_em').eq('publico', true).eq('oculto', false).order('criado_em', { ascending: false }).limit(300),
      sb.rpc('total_recados')
    ]);
    recados = data || [];
    const n = Number(total) || 0;
    $('contador').innerHTML = n
      ? '<span style="font-family:\'Playfair Display\',serif;font-size:24px;letter-spacing:0;color:#FFFFFF">' + n + '</span>' + (n === 1 ? 'RECADO DE CARINHO' : 'RECADOS DE CARINHO')
      : 'SEJA O PRIMEIRO A DEIXAR UM RECADO';
    desenharMural();
  }
  $('ver-mais').addEventListener('click', () => { mostrando += POR_VEZ; desenharMural(); });
  celular.addEventListener('change', desenharMural);

  const pote = document.createElement('input');
  pote.type = 'text'; pote.name = 'site_web'; pote.tabIndex = -1; pote.autocomplete = 'off'; pote.setAttribute('aria-hidden', 'true');
  pote.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  $('form-recado').appendChild(pote);
  $('form-recado').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, btn = f.querySelector('button[type=submit]'), ok = $('obrigado');
    if (pote.value) { ok.hidden = false; ok.textContent = 'Obrigado! Seu recadinho vai chegar até o Marcelo.'; f.reset(); return; }
    btn.disabled = true; btn.textContent = 'Enviando…';
    const { error } = await sb.from('recados').insert({
      nome: f.nome.value.trim().slice(0, 80), cidade: f.cidade.value.trim().slice(0, 80) || null,
      recado: f.recado.value.trim().slice(0, 600), publico: f.publico.checked
    });
    btn.disabled = false; btn.textContent = 'Enviar recado';
    ok.hidden = false;
    if (error) { ok.textContent = /muitos recados/.test(error.message || '') ? 'Você enviou vários recadinhos seguidos. Espere alguns minutos e tente de novo.' : 'Não foi possível enviar agora. Tente de novo em instantes.'; return; }
    ok.textContent = 'Obrigado! Seu recadinho vai chegar até o Marcelo.';
    f.reset(); carregarRecados();
  });

  carregarIrmaos();
  carregarRecados();
})();
