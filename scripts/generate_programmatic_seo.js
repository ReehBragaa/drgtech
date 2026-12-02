/* ============================================
   DRGTech — Gerador de artigos e portal v4.0 (editorial puro)

   Regras desta versão (ver docs/ADSENSE_COMPLIANCE.md):
   - Somente artigos aprovados (data/editorial/<slug>.json + SITE.staticAprovados)
     existem como arquivos HTML públicos em artigos/.
   - Rascunhos pendentes ficam exclusivamente em data/dataset.json como backlog
     interno (NÃO são publicados como páginas HTML rasas).
   - Remove automaticamente arquivos HTML órfãos/zumbis de artigos/.
   - Insere diagrama técnico SVG exclusivo em cada artigo editorial.
   - Gera index.html sincronizada apenas com os artigos aprovados.
   - Gera data/search-index.json para busca global funcional em todas as páginas.
   - Gera sitemap.xml, sitemap-index.xml, robots.txt e indexnow.json limpos.
   ============================================ */

const fs = require('fs');
const path = require('path');
const { countEditorial } = require('./count_words');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATASET_PATH = path.join(ROOT_DIR, 'data', 'dataset.json');
const EDITORIAL_DIR = path.join(ROOT_DIR, 'data', 'editorial');
const ARTICLES_DIR = path.join(ROOT_DIR, 'artigos');
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'site.json'), 'utf-8'));

const SITE_URL = SITE.siteUrl;
const ADSENSE_CLIENT = SITE.adsenseClient;
const EDITOR = SITE.editor;
const TODAY_ISO = new Date().toISOString().slice(0, 10);

const CAT_LABELS = {
  windows:   { name: 'Windows',   badgeClass: 'badge-blue',   cardCatClass: 'cat-windows',   icon: '💻', iconClass: 'icon-blue',   accent: '#2563eb' },
  celular:   { name: 'Celular',   badgeClass: 'badge-green',  cardCatClass: 'cat-android',   icon: '📱', iconClass: 'icon-green',  accent: '#059669' },
  internet:  { name: 'Internet',  badgeClass: 'badge-purple', cardCatClass: 'cat-wifi',      icon: '🌐', iconClass: 'icon-purple', accent: '#7c3aed' },
  seguranca: { name: 'Segurança', badgeClass: 'badge-red',    cardCatClass: 'cat-seguranca', icon: '🛡️', iconClass: 'icon-red',    accent: '#dc2626' }
};

const STATIC_CAT_MAP = {
  'bateria-celular-acaba-rapido': 'celular',
  'celular-travando-lento-android': 'celular',
  'impressora-offline-windows': 'windows',
  'pendrive-boot-recuperacao-windows': 'windows',
  'remover-virus-computador-gratis': 'seguranca',
  'wifi-caindo-como-resolver': 'internet'
};

const BOX_CLASS = { info: 'info-box', dica: 'tip-box', atencao: 'warning-box', sucesso: 'success-box' };

/* ---------- utilitários de texto ---------- */

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inline(text) {
  let s = esc(text);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return s;
}

function truncate(s, n) {
  const t = String(s || '').trim();
  if (t.length <= n) return t;
  return t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
}

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeSearchAttr(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapTwoLines(text, maxChars) {
  const clean = String(text || '')
    .replace(/^Passo\s*\d+\s*:\s*/i, '')
    .replace(/^\d+\.\s*/, '')
    .trim();
  const words = clean.split(/\s+/);
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if ((line1 + ' ' + w).trim().length <= maxChars) {
      line1 = (line1 + ' ' + w).trim();
    } else if ((line2 + ' ' + w).trim().length <= maxChars) {
      line2 = (line2 + ' ' + w).trim();
    } else {
      line2 = truncate(line2 + ' ' + w, maxChars);
      break;
    }
  }
  return [line1, line2];
}

/* ---------- diagrama técnico SVG exclusivo por artigo ---------- */

function renderEditorialDiagram(ed, catInfo) {
  const secs = (ed.secoes || []).slice(0, 4);
  if (secs.length < 2) return '';

  const accent = catInfo.accent || '#2563eb';
  const boxW = 158;
  const gap = 22;
  const startX = 20;
  const totalW = startX * 2 + secs.length * boxW + (secs.length - 1) * gap;
  const h = 160;
  const diagTitle = `Fluxo técnico do guia — ${truncate(ed.titulo, 58)}`;
  const diagSub = 'Roteiro recomendado de diagnóstico e resolução passo a passo';

  const nodes = secs.map((sec, idx) => {
    const x = startX + idx * (boxW + gap);
    const [l1, l2] = wrapTwoLines(sec.titulo, 21);
    const arrow = idx < secs.length - 1
      ? `<line x1="${x + boxW + 3}" y1="98" x2="${x + boxW + gap - 5}" y2="98" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
            <polygon points="${x + boxW + gap - 3},98 ${x + boxW + gap - 10},93 ${x + boxW + gap - 10},103" fill="${accent}"/>`
      : '';
    return `
            <g>
              <rect x="${x}" y="58" width="${boxW}" height="80" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
              <rect x="${x}" y="58" width="${boxW}" height="6" rx="3" fill="${accent}"/>
              <circle cx="${x + 20}" cy="82" r="11" fill="${accent}"/>
              <text x="${x + 20}" y="86" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="#ffffff">${idx + 1}</text>
              <text x="${x + 38}" y="86" font-family="system-ui,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="#0f172a">Etapa ${idx + 1}</text>
              <text x="${x + 12}" y="109" font-family="system-ui,Segoe UI,sans-serif" font-size="10.5" fill="#334155">${esc(l1)}</text>
              <text x="${x + 12}" y="124" font-family="system-ui,Segoe UI,sans-serif" font-size="10.5" fill="#475569">${esc(l2)}</text>
            </g>${arrow}`;
  }).join('');

  return `        <figure class="article-diagram">
          <svg viewBox="0 0 ${totalW} ${h}" role="img" aria-label="${esc(diagTitle)}">
            <rect x="0" y="0" width="${totalW}" height="${h}" rx="12" fill="#f8fafc"/>
            <text x="20" y="26" font-family="system-ui,Segoe UI,sans-serif" font-size="13.5" font-weight="700" fill="#0f172a">${esc(diagTitle)}</text>
            <text x="20" y="43" font-family="system-ui,Segoe UI,sans-serif" font-size="11" fill="#64748b">${esc(diagSub)}</text>${nodes}
          </svg>
          <figcaption>Resumo visual das etapas abordadas neste guia (${esc(catInfo.name)}).</figcaption>
        </figure>`;
}

/* ---------- blocos de conteúdo ---------- */

function renderBlock(b) {
  switch (b.tipo) {
    case 'p':
      return `        <p>${inline(b.texto)}</p>`;
    case 'lista':
      return `        <ul>\n${(b.itens || []).map(i => `          <li>${inline(i)}</li>`).join('\n')}\n        </ul>`;
    case 'passos':
      return `        <ol class="steps-list">\n${(b.itens || []).map((i, idx) => `          <li>
            <div class="step-num">${idx + 1}</div>
            <div class="step-text">${inline(i)}</div>
          </li>`).join('\n')}\n        </ol>`;
    case 'codigo':
      return `        <pre class="code-block"${b.linguagem ? ` data-lang="${esc(b.linguagem)}"` : ''}><code>${esc(b.texto)}</code></pre>`;
    case 'aviso': {
      const cls = BOX_CLASS[b.nivel] || BOX_CLASS.info;
      return `        <div class="${cls}">
          <div class="box-content"><p>${inline(b.texto)}</p></div>
        </div>`;
    }
    case 'tabela':
      return `        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>${(b.cabecalho || []).map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead>
            <tbody>
${(b.linhas || []).map(l => `              <tr>${l.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('\n')}
            </tbody>
          </table>
        </div>`;
    default:
      return '';
  }
}

/* ---------- partes comuns da página ---------- */

function headHTML({ title, description, canonicalUrl, robots, withAds, jsonLd, ogType }) {
  const adsBlock = withAds
    ? `  <!-- Google AdSense: somente em artigos editoriais aprovados -->
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    : `  <!-- Sem anúncios nesta página; meta de verificação da conta AdSense -->
  <meta name="google-adsense-account" content="${ADSENSE_CLIENT}" />`;
  const ld = (jsonLd || []).map(o => `  <script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`).join('\n');
  return `<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)} — DRGTech</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="${robots}" />
  <meta property="og:title" content="${esc(title)} — DRGTech" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="${ogType || 'article'}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${SITE_URL}/img/og-preview.png" />
  <meta property="og:site_name" content="DRGTech" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)} — DRGTech" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${SITE_URL}/img/og-preview.png" />
  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="icon" type="image/png" href="../img/favicon.png" />
  <link rel="shortcut icon" href="../favicon.ico" />
  <link rel="stylesheet" href="../css/style.css" />
${adsBlock}
${ld}
</head>`;
}

function headerHTML(item, catInfo) {
  return `  <div id="progress-bar"></div>

  <header class="site-header">
    <div class="header-inner">
      <a href="../index.html" class="logo">
        <img src="../img/logo.png" alt="DRGTech — Tecnologia do jeito simples" class="logo-img" />
      </a>
      <div class="header-search">
        <span class="search-icon">🔍</span>
        <input type="text" id="site-search-input" placeholder="Buscar tutoriais..." aria-label="Buscar tutoriais" />
      </div>
      <nav class="header-nav">
        <a href="../index.html" class="nav-link">← Voltar</a>
        <a href="../index.html#${item.categoria}" class="nav-link">${catInfo.name}</a>
      </nav>
      <button class="hamburger" id="hamburger" aria-label="Menu">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
    <nav class="mobile-nav" id="mobile-nav">
      <a href="../index.html" class="nav-link">← Voltar ao início</a>
      <a href="../index.html#${item.categoria}" class="nav-link">${catInfo.name}</a>
    </nav>
  </header>`;
}

function footerHTML() {
  return `  <footer class="site-footer">
    <div class="footer-bottom" style="max-width: var(--max-width); margin: 0 auto;">
      <p>© 2026 <strong>DRGTech</strong>. Todos os direitos reservados.</p>
      <!-- policy-links -->
      <p class="footer-legal"><a href="../sobre.html">Sobre</a> · <a href="../politica-editorial.html">Política editorial</a> · <a href="../contato.html">Contato</a> · <a href="../privacidade.html">Privacidade</a> · <a href="../termos.html">Termos de uso</a></p>
      <p><a href="../index.html">← Voltar ao início</a></p>
    </div>
  </footer>

  <button id="scroll-top" aria-label="Voltar ao topo">↑</button>
  <script src="../js/main.js"></script>`;
}

/* ---------- página editorial (publicada) ---------- */

function renderEditorial(item, ed, publishedBySlugId) {
  const catInfo = CAT_LABELS[item.categoria] || CAT_LABELS.windows;
  const canonicalUrl = `${SITE_URL}/artigos/${item.slug}.html`;
  const titulo = ed.titulo || item.keyword_principal;
  const palavras = countEditorial(ed);
  const readTime = `${Math.max(4, Math.round(palavras / 200))} min de leitura`;
  const publicado = ed.publicado_iso || TODAY_ISO;
  const atualizado = ed.atualizado_iso || publicado;

  const faq = ed.faq || [];
  const fontes = ed.fontes || [];

  const schemaArticle = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: titulo,
    description: ed.descricao,
    inLanguage: 'pt-BR',
    datePublished: publicado,
    dateModified: atualizado,
    mainEntityOfPage: canonicalUrl,
    image: `${SITE_URL}/img/og-preview.png`,
    author: { '@type': 'Person', name: EDITOR.nome, url: `${SITE_URL}/sobre.html` },
    publisher: { '@type': 'Organization', name: SITE.siteName, url: SITE_URL }
  };
  const schemaFAQ = faq.length ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } }))
  } : null;
  const schemaBreadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: catInfo.name, item: `${SITE_URL}/#${item.categoria}` },
      { '@type': 'ListItem', position: 3, name: titulo, item: canonicalUrl }
    ]
  };

  const diagramHTML = renderEditorialDiagram(ed, catInfo);

  const sectionsHTML = (ed.secoes || []).map(sec => `
        <h2 id="${esc(sec.id)}">${esc(sec.titulo)}</h2>
${(sec.blocos || []).map(renderBlock).join('\n')}`).join('\n');

  const faqHTML = faq.length ? `
        <h2 id="perguntas-frequentes">Perguntas frequentes</h2>
        <div class="faq-accordion">
${faq.map(f => `          <div class="faq-item">
            <h3>${esc(f.p)}</h3>
            <p>${inline(f.r)}</p>
          </div>`).join('\n')}
        </div>` : '';

  const fontesHTML = fontes.length ? `
        <h2 id="fontes">Fontes consultadas</h2>
        <ul class="sources-list">
${fontes.map(s => `          <li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.titulo)}</a></li>`).join('\n')}
        </ul>` : '';

  let relIds = (ed.relacionados || []).filter(id => publishedBySlugId.byId.has(id) && id !== item.id);
  if (relIds.length < 3) {
    publishedBySlugId.list.forEach(p => {
      if (relIds.length < 4 && p.item.id !== item.id && p.item.categoria === item.categoria && !relIds.includes(p.item.id)) relIds.push(p.item.id);
    });
  }
  const relatedHTML = relIds.length ? `
        <div class="divider"></div>
        <div class="related-articles">
          <h2>Leia também</h2>
          <div class="related-grid">
${relIds.map(id => {
    const r = publishedBySlugId.byId.get(id);
    return `            <a href="${r.item.slug}.html" class="related-card">
              <span class="related-card-title">${esc(r.ed.titulo || r.item.keyword_principal)}</span>
            </a>`;
  }).join('\n')}
          </div>
        </div>` : '';

  const toc = [
    ...(ed.secoes || []).map(s => ({ id: s.id, t: s.titulo })),
    ...(faq.length ? [{ id: 'perguntas-frequentes', t: 'Perguntas frequentes' }] : []),
    ...(fontes.length ? [{ id: 'fontes', t: 'Fontes consultadas' }] : [])
  ];

  const appliesHTML = ed.aplica_se
    ? `\n        <p class="applies-to"><strong>Aplica-se a:</strong> ${inline(ed.aplica_se)}</p>` : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
${headHTML({
    title: titulo,
    description: ed.descricao,
    canonicalUrl,
    robots: 'index, follow',
    withAds: true,
    jsonLd: [schemaArticle, schemaFAQ, schemaBreadcrumb].filter(Boolean)
  })}
<body>
${headerHTML(item, catInfo)}

  <div class="article-page-wrapper">
    <main>

      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Início</a>
        <span class="breadcrumb-sep">›</span>
        <a href="../index.html#${item.categoria}">${catInfo.name}</a>
        <span class="breadcrumb-sep">›</span>
        <span>${esc(truncate(titulo, 40))}</span>
      </nav>

      <header class="article-header">
        <span class="article-badge ${catInfo.badgeClass}">${catInfo.name}</span>
        <h1 class="article-h1">${esc(titulo)}</h1>
        <div class="article-intro-meta">
          <span class="meta-item">${readTime}</span>
          <span class="meta-item">Atualizado em ${esc(ed.atualizado || SITE.lastReview)}</span>
          <span class="meta-item">Por <a href="../sobre.html">${esc(EDITOR.nome)}</a></span>
        </div>
      </header>

      <div class="article-intro">
        <strong>Resposta rápida:</strong> ${inline(ed.resposta_curta)}
      </div>

      <article class="article-body" id="article-body">
${(ed.intro || []).map(p => `        <p>${inline(p)}</p>`).join('\n')}${appliesHTML}
${diagramHTML}
${sectionsHTML}
${faqHTML}
${fontesHTML}

        <div class="author-box">
          <div class="author-avatar">${esc(EDITOR.nome.charAt(0))}</div>
          <div class="author-info">
            <h4>${esc(EDITOR.nome)}</h4>
            <p>${esc(EDITOR.papel)}. Veja como pesquisamos e corrigimos nossos guias na <a href="../politica-editorial.html">política editorial</a>. Encontrou um erro? Escreva para <a href="mailto:${esc(EDITOR.email)}">${esc(EDITOR.email)}</a>.</p>
          </div>
        </div>
${relatedHTML}

      </article>
    </main>

    <aside class="toc-sidebar">
      <div class="toc-card">
        <div class="toc-title">Neste artigo</div>
        <ul class="toc-list">
${toc.map(t => `          <li><a href="#${esc(t.id)}">${esc(t.t)}</a></li>`).join('\n')}
        </ul>
      </div>
    </aside>
  </div>

${footerHTML()}
</body>
</html>`;
}

/* ---------- leitura dos metadados dos 6 artigos estáticos ---------- */

function readStaticCards() {
  const cards = [];
  for (const slug of SITE.staticAprovados) {
    const filePath = path.join(ARTICLES_DIR, `${slug}.html`);
    if (!fs.existsSync(filePath)) continue;
    const html = fs.readFileSync(filePath, 'utf-8');
    const h1Match = html.match(/<h1 class="article-h1">([\s\S]*?)<\/h1>/i);
    const descMatch = html.match(/<meta name="description" content="([^"]*)"/i);
    const readMatch = html.match(/<span class="meta-item">(\d+\s*min de leitura)<\/span>/i);
    const modMatch = html.match(/"dateModified":\s*"([^"]+)"/);
    const categoria = STATIC_CAT_MAP[slug] || 'windows';
    cards.push({
      slug,
      categoria,
      title: h1Match ? stripTags(h1Match[1]) : slug,
      excerpt: descMatch ? descMatch[1] : '',
      readTime: readMatch ? readMatch[1] : '7 min de leitura',
      lastmod: modMatch ? modMatch[1] : '2026-10-20'
    });
  }
  return cards;
}

/* ---------- geração limpa da página inicial (index.html) ---------- */

function renderHomeHTML(allCards) {
  const totalCount = allCards.length;

  // Ordenar por data de atualização mais recente primeiro, alternando categorias para variedade visual
  const sorted = [...allCards].sort((a, b) => (b.lastmod || '').localeCompare(a.lastmod || ''));

  const cardsHTML = sorted.map((c, idx) => {
    const cat = CAT_LABELS[c.categoria] || CAT_LABELS.windows;
    const delay = (idx % 5) + 1;
    const searchAttr = normalizeSearchAttr(`${c.title} ${c.excerpt} ${cat.name}`);
    return `      <a href="artigos/${esc(c.slug)}.html" class="article-card animate-in delay-${delay}"
         data-title="${esc(searchAttr)}" data-category="${esc(c.categoria)}">
        <div class="card-icon-area">
          <div class="card-icon ${cat.iconClass}">${cat.icon}</div>
          <div class="card-meta"><span class="card-category ${cat.cardCatClass}">${cat.name}</span></div>
        </div>
        <div class="card-body">
          <h3 class="card-title">${esc(c.title)}</h3>
          <p class="card-excerpt">${esc(truncate(c.excerpt, 145))}</p>
          <div class="card-footer"><span class="read-time">${esc(c.readTime)}</span><span class="read-more">Ler guia →</span></div>
        </div>
      </a>`;
  }).join('\n\n');

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.siteName,
    url: `${SITE_URL}/`,
    inLanguage: 'pt-BR',
    description: 'Guias práticos e técnicos em português para resolver problemas de Windows, celular, internet e segurança digital.'
  };

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.siteName,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/img/logo.png`,
    founder: { '@type': 'Person', name: EDITOR.nome }
  };

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DRGTech — Guias Técnicos de Windows, Celular, Internet e Segurança</title>
  <meta name="description" content="Tutoriais completos e passo a passo para resolver erros do Windows 11, problemas no Android e iPhone, falhas de Wi-Fi e segurança digital." />
  <meta name="robots" content="index, follow" />
  <meta property="og:title" content="DRGTech — Guias Técnicos de Windows, Celular, Internet e Segurança" />
  <meta property="og:description" content="Tutoriais completos e revisados para resolver seus problemas de computador, celular, internet e segurança digital." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${SITE_URL}/" />
  <meta property="og:image" content="${SITE_URL}/img/og-preview.png" />
  <meta property="og:site_name" content="DRGTech" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="DRGTech — Guias Técnicos de Windows, Celular, Internet e Segurança" />
  <meta name="twitter:description" content="Tutoriais completos e revisados para resolver seus problemas de computador, celular, internet e segurança digital." />
  <meta name="twitter:image" content="${SITE_URL}/img/og-preview.png" />
  <link rel="canonical" href="${SITE_URL}/" />
  <link rel="icon" type="image/png" href="img/favicon.png" />
  <link rel="shortcut icon" href="favicon.ico" />
  <link rel="stylesheet" href="css/style.css" />
  <!-- Sem anúncios na home; meta de verificação da conta AdSense -->
  <meta name="google-adsense-account" content="${ADSENSE_CLIENT}" />
  <script type="application/ld+json">
${JSON.stringify(websiteSchema, null, 2)}
  </script>
  <script type="application/ld+json">
${JSON.stringify(orgSchema, null, 2)}
  </script>
</head>
<body>
  <div id="progress-bar"></div>

  <!-- Header -->
  <header class="site-header">
    <div class="header-inner">
      <a href="index.html" class="logo">
        <img src="img/logo.png" alt="DRGTech — Tecnologia do jeito simples" class="logo-img" />
      </a>

      <div class="header-search">
        <span class="search-icon">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        </span>
        <input type="text" id="search-input" placeholder="Buscar tutoriais..." autocomplete="off" aria-label="Buscar tutoriais" />
      </div>

      <nav class="header-nav" aria-label="Navegação principal">
        <a href="gerador-de-senha.html" class="nav-link" style="color: #2563eb; font-weight: 700;">Gerador de Senha</a>
        <a href="#windows" class="nav-link">Windows</a>
        <a href="#celular" class="nav-link">Celular</a>
        <a href="#internet" class="nav-link">Internet</a>
        <a href="#seguranca" class="nav-link">Segurança</a>
      </nav>

      <button class="hamburger" id="hamburger" aria-label="Menu">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
    <nav class="mobile-nav" id="mobile-nav">
      <a href="gerador-de-senha.html" class="nav-link" style="color: #2563eb; font-weight: 700;">Gerador de Senhas</a>
      <a href="#windows" class="nav-link">Windows</a>
      <a href="#celular" class="nav-link">Celular</a>
      <a href="#internet" class="nav-link">Internet</a>
      <a href="#seguranca" class="nav-link">Segurança</a>
    </nav>
  </header>

  <main id="conteudo-principal">

  <!-- Hero -->
  <section class="hero">
    <div class="hero-badge animate-in">Guias Técnicos Revisados &amp; Gratuitos</div>
    <h1 class="animate-in delay-1">Resolva seus problemas<br/>de <em>tecnologia</em> passo a passo</h1>
    <p class="animate-in delay-2">
      Tutoriais completos para Windows, Android, iPhone, Wi-Fi e segurança digital.
      Explicações claras, comandos detalhados e fundamentados na documentação oficial dos fabricantes.
    </p>
    <div class="hero-stats animate-in delay-3">
      <div class="stat">
        <span class="stat-num">${totalCount}</span>
        <span class="stat-label">Guias Completos</span>
      </div>
      <div class="stat">
        <span class="stat-num">4</span>
        <span class="stat-label">Categorias</span>
      </div>
      <div class="stat">
        <span class="stat-num">100%</span>
        <span class="stat-label">Gratuito</span>
      </div>
    </div>
  </section>

  <!-- Category Filter -->
  <div class="category-bar animate-in delay-4">
    <button class="cat-btn active" data-category="todos">Todos (${totalCount})</button>
    <button class="cat-btn" data-category="windows">Windows</button>
    <button class="cat-btn" data-category="celular">Celular</button>
    <button class="cat-btn" data-category="internet">Internet</button>
    <button class="cat-btn" data-category="seguranca">Segurança</button>
    <a href="gerador-de-senha.html" class="cat-btn" style="text-decoration: none; color: #2563eb; font-weight: 700;">Gerador de Senhas</a>
  </div>

  <!-- Interactive Tool Widget Section -->
  <section class="tools-section" style="max-width: var(--max-width); margin: 2rem auto; padding: 1.5rem; background: #ffffff; border-radius: 16px; border: 1px solid #cbd5e1; box-shadow: var(--shadow-sm);">
    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.8rem; margin-bottom: 1rem;">
      <div style="display: flex; align-items: center; gap: 0.8rem;">
        <span style="font-size: 1.8rem;">🔐</span>
        <div>
          <h2 style="margin: 0; font-size: 1.25rem; color: var(--text-main);">Ferramenta Gratuita: Gerador de Senhas Seguras</h2>
          <p style="margin: 0; font-size: 0.9rem; color: var(--text-muted);">Gere senhas fortes de alta entropia localmente no seu navegador, sem enviar nada para servidores externos.</p>
        </div>
      </div>
      <a href="gerador-de-senha.html" style="color: #2563eb; font-weight: 700; text-decoration: underline; font-size: 0.95rem;">Abrir Modo Completo →</a>
    </div>
    <div class="tool-box" style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; background: #f8fafc; padding: 1.2rem; border-radius: 12px; border: 1px solid #e2e8f0;">
      <input type="text" id="generated-password" readonly style="flex: 1; min-width: 260px; padding: 0.9rem 1.1rem; border: 2px solid #cbd5e1; border-radius: 8px; font-family: monospace; font-size: 1.2rem; font-weight: bold; color: #1e293b; background: #ffffff;" placeholder="Clique em Gerar Senha..." aria-label="Senha gerada" />
      <button id="btn-generate-pass" style="padding: 0.9rem 1.6rem; background: #2563eb; color: #ffffff; border: none; border-radius: 8px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: background 0.2s;">Gerar Senha Forte</button>
      <button id="btn-copy-pass" style="padding: 0.9rem 1.4rem; background: #0f172a; color: #ffffff; border: none; border-radius: 8px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: background 0.2s;">Copiar</button>
    </div>
  </section>

  <!-- Articles Grid -->
  <div class="section-divider"></div>
  <section class="articles-section">
    <div class="section-header">
      <h2 class="section-title">Guias Técnicos <em>Completos</em></h2>
      <span class="section-subtitle">Todos os ${totalCount} tutoriais revisados, com comandos, diagramas e fontes oficiais</span>
    </div>

    <div class="articles-grid" id="articles-grid">

${cardsHTML}

    </div>

    <div class="no-results" id="no-results">
      <p>Nenhum guia encontrado para sua busca. Tente palavras-chave mais simples ou filtre por categoria.</p>
    </div>
  </section>

  </main>

  <!-- Footer -->
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <a href="index.html" class="logo">
          <img src="img/logo.png" alt="DRGTech — Tecnologia do jeito simples" class="logo-img" />
        </a>
        <p>Guias técnicos gratuitos e revisados para resolver problemas de Windows, celular, internet e segurança digital com autonomia.</p>
      </div>

      <div class="footer-col">
        <h4>Categorias</h4>
        <ul>
          <li><a href="#windows">Windows</a></li>
          <li><a href="#celular">Celular (Android e iOS)</a></li>
          <li><a href="#internet">Internet e Wi-Fi</a></li>
          <li><a href="#seguranca">Segurança Digital</a></li>
          <li><a href="gerador-de-senha.html">Gerador de Senha</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Institucional</h4>
        <ul>
          <li><a href="sobre.html">Sobre o DRGTech</a></li>
          <li><a href="politica-editorial.html">Política Editorial</a></li>
          <li><a href="privacidade.html">Política de Privacidade</a></li>
          <li><a href="termos.html">Termos de Uso</a></li>
          <li><a href="contato.html">Contato</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <p>© 2026 <strong>DRGTech</strong>. Todos os direitos reservados.</p>
      <p class="footer-legal"><a href="sobre.html">Sobre</a> · <a href="politica-editorial.html">Política editorial</a> · <a href="contato.html">Contato</a> · <a href="privacidade.html">Privacidade</a> · <a href="termos.html">Termos de uso</a></p>
    </div>
  </footer>

  <button id="scroll-top" aria-label="Voltar ao topo">↑</button>
  <script src="js/main.js"></script>
</body>
</html>
`;
}

/* ---------- execução ---------- */

function loadEditorial() {
  const map = new Map();
  if (!fs.existsSync(EDITORIAL_DIR)) return map;
  fs.readdirSync(EDITORIAL_DIR).filter(f => f.endsWith('.json')).forEach(f => {
    try {
      const ed = JSON.parse(fs.readFileSync(path.join(EDITORIAL_DIR, f), 'utf-8'));
      map.set(f.replace(/\.json$/, ''), ed);
    } catch (e) {
      console.error(`❌ JSON inválido em data/editorial/${f}: ${e.message}`);
    }
  });
  return map;
}

function run() {
  console.log('🚀 Gerador DRGTech v4.0 (editorial puro, zero rascunhos públicos)');

  const dataset = JSON.parse(fs.readFileSync(DATASET_PATH, 'utf-8'));
  const editorial = loadEditorial();
  if (!fs.existsSync(ARTICLES_DIR)) fs.mkdirSync(ARTICLES_DIR, { recursive: true });

  const published = { byId: new Map(), list: [] };
  dataset.forEach(item => {
    const ed = editorial.get(item.slug);
    if (ed) {
      const entry = { item, ed };
      published.byId.set(item.id, entry);
      published.list.push(entry);
    }
  });

  const approvedSlugSet = new Set([
    ...published.list.map(e => e.item.slug),
    ...SITE.staticAprovados
  ]);

  // 1. Renderizar somente os 28 artigos editoriais aprovados
  published.list.forEach(entry => {
    const html = renderEditorial(entry.item, entry.ed, published);
    fs.writeFileSync(path.join(ARTICLES_DIR, `${entry.item.slug}.html`), html, 'utf-8');
  });

  // 2. Remover fisicamente todos os rascunhos/zumbis de artigos/
  let removed = 0;
  fs.readdirSync(ARTICLES_DIR).filter(f => f.endsWith('.html')).forEach(f => {
    const slug = f.replace(/\.html$/, '');
    if (!approvedSlugSet.has(slug)) {
      fs.unlinkSync(path.join(ARTICLES_DIR, f));
      removed++;
    }
  });
  console.log(`✅ ${published.list.length} artigos editoriais publicados + ${SITE.staticAprovados.length} estáticos aprovados | 🧹 ${removed} rascunhos/zumbis removidos`);

  // 3. Montar catálogo unificado dos 34 artigos aprovados
  const editorialCards = published.list.map(({ item, ed }) => {
    const palavras = countEditorial(ed);
    return {
      slug: item.slug,
      categoria: item.categoria,
      title: ed.titulo || item.keyword_principal,
      excerpt: ed.descricao || item.resposta_curta,
      readTime: `${Math.max(4, Math.round(palavras / 200))} min de leitura`,
      lastmod: ed.atualizado_iso || ed.publicado_iso || TODAY_ISO
    };
  });
  const staticCards = readStaticCards();
  const allCards = [...editorialCards, ...staticCards];

  // 4. Gerar data/search-index.json para busca global em qualquer página
  const searchIndex = allCards.map(c => ({
    slug: c.slug,
    title: c.title,
    excerpt: truncate(c.excerpt, 140),
    category: c.categoria,
    categoryName: (CAT_LABELS[c.categoria] || CAT_LABELS.windows).name
  }));
  fs.writeFileSync(path.join(ROOT_DIR, 'data', 'search-index.json'), JSON.stringify(searchIndex, null, 2) + '\n', 'utf-8');
  console.log(`🔎 data/search-index.json gerado com ${searchIndex.length} artigos`);

  // 5. Gerar index.html limpa contendo exclusivamente os 34 artigos aprovados
  fs.writeFileSync(path.join(ROOT_DIR, 'index.html'), renderHomeHTML(allCards), 'utf-8');
  console.log(`🏠 index.html atualizada com exclusivamente os ${allCards.length} guias aprovados`);

  // 6. Sitemap: somente páginas aprovadas e indexáveis
  const urls = [
    { loc: `${SITE_URL}/`, p: '1.00', lastmod: TODAY_ISO },
    { loc: `${SITE_URL}/gerador-de-senha.html`, p: '0.80' },
    { loc: `${SITE_URL}/sobre.html`, p: '0.50' },
    { loc: `${SITE_URL}/politica-editorial.html`, p: '0.50' },
    { loc: `${SITE_URL}/contato.html`, p: '0.40' },
    { loc: `${SITE_URL}/privacidade.html`, p: '0.40' },
    { loc: `${SITE_URL}/termos.html`, p: '0.30' },
    ...allCards.map(c => ({ loc: `${SITE_URL}/artigos/${c.slug}.html`, p: '0.90', lastmod: c.lastmod }))
  ];

  const urlsetXML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <priority>${u.p}</priority>
  </url>`).join('\n')}
</urlset>`;
  fs.writeFileSync(path.join(ROOT_DIR, 'sitemap.xml'), urlsetXML, 'utf-8');
  console.log(`🗺️ sitemap.xml com ${urls.length} URLs (somente conteúdo aprovado)`);

  fs.writeFileSync(path.join(ROOT_DIR, 'sitemap-index.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap.xml</loc>
  </sitemap>
</sitemapindex>`, 'utf-8');

  fs.writeFileSync(path.join(ROOT_DIR, 'indexnow.json'), JSON.stringify({
    host: 'drgtech.com.br',
    key: 'drgtech-indexnow-key-2026',
    keyLocation: `${SITE_URL}/drgtech-indexnow-key-2026.txt`,
    urlList: urls.map(u => u.loc)
  }, null, 2), 'utf-8');
  fs.writeFileSync(path.join(ROOT_DIR, 'drgtech-indexnow-key-2026.txt'), 'drgtech-indexnow-key-2026', 'utf-8');

  fs.writeFileSync(path.join(ROOT_DIR, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`, 'utf-8');
  console.log('🤖 robots.txt, sitemap-index.xml e indexnow.json atualizados');
}

run();
