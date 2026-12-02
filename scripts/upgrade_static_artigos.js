/* ============================================
   DRGTech — Upgrade dos 6 artigos estáticos aprovados (v4.0)
   - Remove 100% dos blocos [INSERIR PRINT AQUI] (.img-placeholder)
   - Insere diagrama técnico SVG exclusivo em cada guia
   - Corrige títulos duplicados (— DRGTECH — DRGTech)
   - Padroniza autoria (Renato Braga), caixa de autor, fontes oficiais,
     Schema.org (Article + FAQPage + BreadcrumbList), busca no topo e rodapé legal
   ============================================ */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const ARTICLES_DIR = path.join(ROOT_DIR, 'artigos');
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'site.json'), 'utf-8'));

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildFlowSvg({ title, subtitle, accent, steps }) {
  const boxW = 156;
  const gap = 22;
  const startX = 20;
  const totalW = startX * 2 + steps.length * boxW + (steps.length - 1) * gap;
  const h = 158;

  const nodes = steps.map((st, idx) => {
    const x = startX + idx * (boxW + gap);
    const arrow = idx < steps.length - 1
      ? `<line x1="${x + boxW + 3}" y1="96" x2="${x + boxW + gap - 5}" y2="96" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
         <polygon points="${x + boxW + gap - 3},96 ${x + boxW + gap - 10},91 ${x + boxW + gap - 10},101" fill="${accent}"/>`
      : '';
    return `
      <g>
        <rect x="${x}" y="58" width="${boxW}" height="78" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="${x}" y="58" width="${boxW}" height="6" rx="3" fill="${accent}"/>
        <circle cx="${x + 20}" cy="82" r="11" fill="${accent}"/>
        <text x="${x + 20}" y="86" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="#ffffff">${idx + 1}</text>
        <text x="${x + 38}" y="86" font-family="system-ui,Segoe UI,sans-serif" font-size="11.5" font-weight="700" fill="#0f172a">${esc(st.label)}</text>
        <text x="${x + 12}" y="108" font-family="system-ui,Segoe UI,sans-serif" font-size="10.5" fill="#475569">${esc(st.line1)}</text>
        <text x="${x + 12}" y="123" font-family="system-ui,Segoe UI,sans-serif" font-size="10.5" fill="#475569">${esc(st.line2 || '')}</text>
      </g>${arrow}`;
  }).join('');

  return `        <figure class="article-diagram">
          <svg viewBox="0 0 ${totalW} ${h}" role="img" aria-label="${esc(title)}">
            <rect x="0" y="0" width="${totalW}" height="${h}" rx="12" fill="#f8fafc"/>
            <text x="20" y="26" font-family="system-ui,Segoe UI,sans-serif" font-size="13.5" font-weight="700" fill="#0f172a">${esc(title)}</text>
            <text x="20" y="43" font-family="system-ui,Segoe UI,sans-serif" font-size="11" fill="#64748b">${esc(subtitle)}</text>${nodes}
          </svg>
          <figcaption>${esc(title)} — ${esc(subtitle)}.</figcaption>
        </figure>`;
}

const STATIC_META = {
  'bateria-celular-acaba-rapido': {
    categoria: 'celular',
    catName: 'Celular',
    published: '2026-07-28',
    updated: '2026-10-18',
    updatedLabel: 'outubro de 2026',
    diagram: {
      title: 'Fluxo de diagnóstico de consumo de bateria no Android',
      subtitle: 'Ordem prática para identificar apps drenadores e ampliar a autonomia',
      accent: '#059669',
      steps: [
        { label: 'Auditar uso', line1: 'Configurações > Bateria', line2: 'Localizar apps no topo' },
        { label: 'Restringir', line1: 'Bateria > Restrito nos', line2: 'apps em 2º plano' },
        { label: 'Ajustar tela', line1: 'Brilho adaptativo +', line2: 'Modo escuro / 30s' },
        { label: 'Preservar', line1: 'Limite de carga 80-85%', line2: 'e carregador original' }
      ]
    },
    sources: [
      { titulo: 'Ajuda do Android — Aproveitar ao máximo a duração da bateria', url: 'https://support.google.com/android/answer/7664692?hl=pt-BR' },
      { titulo: 'Android Developers — Gerenciamento de energia e App Standby Buckets', url: 'https://developer.android.com/topic/performance/power' }
    ]
  },
  'celular-travando-lento-android': {
    categoria: 'celular',
    catName: 'Celular',
    published: '2026-07-29',
    updated: '2026-10-22',
    updatedLabel: 'outubro de 2026',
    diagram: {
      title: 'Etapas para recuperar o desempenho de um Android lento',
      subtitle: 'Sequência segura de limpeza sem perder dados nem instalar apps de terceiros',
      accent: '#059669',
      steps: [
        { label: 'Liberar espaço', line1: 'Manter >20% livre na', line2: 'memória interna' },
        { label: 'Limpar cache', line1: 'Limpar apenas cache', line2: '(nunca dados do app)' },
        { label: '2º plano', line1: 'Restringir apps ociosos', line2: 'e desativar bloatware' },
        { label: 'Otimizar UI', line1: 'Escalas em 0,5x e', line2: 'atualizar sistema' }
      ]
    },
    sources: [
      { titulo: 'Ajuda do Android — Corrigir um dispositivo Android lento ou travando', url: 'https://support.google.com/android/answer/7667018?hl=pt-BR' },
      { titulo: 'Ajuda do Android — Liberar espaço de armazenamento', url: 'https://support.google.com/android/answer/7431795?hl=pt-BR' }
    ]
  },
  'impressora-offline-windows': {
    categoria: 'windows',
    catName: 'Windows',
    published: '2026-07-27',
    updated: '2026-10-14',
    updatedLabel: 'outubro de 2026',
    diagram: {
      title: 'Fluxo de recuperação do Spooler e conexão da impressora no Windows',
      subtitle: 'Da checagem rápida do status Offline à limpeza da fila e reinstalação do driver',
      accent: '#2563eb',
      steps: [
        { label: 'Status e cabo', line1: 'Desmarcar modo Offline', line2: 'e reiniciar impressora' },
        { label: 'Limpar Spooler', line1: 'Parar spooler e limpar', line2: 'spool\\PRINTERS' },
        { label: 'Solucionador', line1: 'Configurações > Sistema', line2: 'Solução de Problemas' },
        { label: 'Driver / Wi-Fi', line1: 'Reinstalar driver oficial', line2: 'e fixar IP na rede' }
      ]
    },
    sources: [
      { titulo: 'Suporte Microsoft — Corrigir problemas de conexão e impressão no Windows', url: 'https://support.microsoft.com/pt-br/windows/corrigir-problemas-de-conex%C3%A3o-e-impress%C3%A3o-no-windows-fb830bff-7702-6349-33cd-9443fe987f73' },
      { titulo: 'Microsoft Learn — Solução de problemas do serviço Spooler de Impressão', url: 'https://learn.microsoft.com/pt-br/troubleshoot/windows-client/printing/troubleshoot-print-spooler-issues' }
    ]
  },
  'pendrive-boot-recuperacao-windows': {
    categoria: 'windows',
    catName: 'Windows',
    published: '2026-08-03',
    updated: '2026-10-29',
    updatedLabel: 'outubro de 2026',
    diagram: {
      title: 'Fluxo de criação de mídia de recuperação e resgate via WinRE',
      subtitle: 'Do download oficial da Microsoft ao reparo de boot e backup de emergência',
      accent: '#2563eb',
      steps: [
        { label: 'Criar mídia', line1: 'Media Creation Tool', line2: 'em pendrive ≥ 8 GB' },
        { label: 'Boot Menu', line1: 'F12 / F8 / Del na BIOS', line2: 'selecionar UEFI USB' },
        { label: 'WinRE', line1: 'Reparar computador >', line2: 'Solução de Problemas' },
        { label: 'Resgatar', line1: 'Reparo de boot, CMD', line2: 'ou backup de arquivos' }
      ]
    },
    sources: [
      { titulo: 'Suporte Microsoft — Criar mídia de instalação para o Windows', url: 'https://support.microsoft.com/pt-br/windows/criar-m%C3%ADdia-de-instala%C3%A7%C3%A3o-para-o-windows-99a58364-8c02-206f-aa6f-40c3b507420d' },
      { titulo: 'Microsoft Learn — Ambiente de Recuperação do Windows (WinRE)', url: 'https://learn.microsoft.com/pt-br/windows-hardware/manufacture/desktop/windows-recovery-environment--windows-re--technical-reference' }
    ]
  },
  'remover-virus-computador-gratis': {
    categoria: 'seguranca',
    catName: 'Segurança',
    published: '2026-07-30',
    updated: '2026-10-25',
    updatedLabel: 'outubro de 2026',
    diagram: {
      title: 'Protocolo em 4 camadas para remoção gratuita de malware no Windows',
      subtitle: 'Contenção inicial, varredura offline e limpeza de extensões comprometidas',
      accent: '#dc2626',
      steps: [
        { label: 'Isolar', line1: 'Evitar logins bancários', line2: 'e entrar em Modo Seguro' },
        { label: 'Defender Offline', line1: 'Varredura fora do SO', line2: 'para rootkits ativos' },
        { label: 'Segunda opinião', line1: 'Malwarebytes / MSRT', line2: 'e revisão de programas' },
        { label: 'Navegadores', line1: 'Remover extensões e', line2: 'trocar senhas críticas' }
      ]
    },
    sources: [
      { titulo: 'Suporte Microsoft — Ajudar a proteger o PC com o Microsoft Defender Offline', url: 'https://support.microsoft.com/pt-br/windows/ajudar-a-proteger-meu-computador-com-o-microsoft-defender-offline-9306d528-64bf-4668-5b80-ff533f183d6c' },
      { titulo: 'Microsoft Learn — Ferramenta de Remoção de Software Mal-Intencionado (MSRT)', url: 'https://learn.microsoft.com/pt-br/defender-endpoint/safety-scanner-download' }
    ]
  },
  'wifi-caindo-como-resolver': {
    categoria: 'internet',
    catName: 'Internet',
    published: '2026-07-28',
    updated: '2026-10-20',
    updatedLabel: 'outubro de 2026',
    diagram: {
      title: 'Árvore de diagnóstico para quedas frequentes de Wi-Fi',
      subtitle: 'Como isolar rapidamente se a instabilidade está no roteador, no canal ou no aparelho',
      accent: '#7c3aed',
      steps: [
        { label: 'Ciclo limpo', line1: 'Desligar modem/roteador', line2: 'por 30s e testar cabo' },
        { label: 'Canal e banda', line1: 'Usar canais 1, 6 ou 11', line2: '(2.4 GHz) ou 5 GHz' },
        { label: 'Energia / Driver', line1: 'Desativar economia de', line2: 'energia da placa Wi-Fi' },
        { label: 'Pilha TCP/IP', line1: 'netsh winsock reset e', line2: 'troca de DNS público' }
      ]
    },
    sources: [
      { titulo: 'Suporte Microsoft — Corrigir problemas de conexão Wi-Fi no Windows', url: 'https://support.microsoft.com/pt-br/windows/corrigir-problemas-de-conex%C3%A3o-wi-fi-no-windows-9424a1f7-6a3b-65a6-4d78-7f07eee84d2c' },
      { titulo: 'Ajuda do Android — Corrigir problemas de conexão Wi-Fi', url: 'https://support.google.com/android/answer/9075847?hl=pt-BR' }
    ]
  }
};

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

for (const slug of SITE.staticAprovados) {
  const filePath = path.join(ARTICLES_DIR, `${slug}.html`);
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Arquivo ausente: ${filePath}`);
    continue;
  }

  const meta = STATIC_META[slug];
  let html = fs.readFileSync(filePath, 'utf-8');

  // 1. Remover todos os placeholders [INSERIR PRINT AQUI] (inclusive com <div class="placeholder-icon"> aninhado)
  html = html.replace(/\s*<div class="img-placeholder">[\s\S]*?<\/div>\s*<strong>\[INSERIR[\s\S]*?<\/div>\s*/gi, '\n\n');
  html = html.replace(/\s*<strong>\[INSERIR PRINT AQUI:[\s\S]*?<\/div>\s*/gi, '\n\n');
  html = html.replace(/\s*<div class="img-placeholder">[\s\S]*?<\/div>\s*/gi, '\n\n');

  // 2. Remover qualquer diagrama anterior caso rode novamente
  html = html.replace(/\s*<figure class="article-diagram">[\s\S]*?<\/figure>\s*/gi, '\n\n');

  // 3. Limpar espaçamento estranho antes do favicon
  html = html.replace(/[ \t]{10,}<link rel="icon"/g, '  <link rel="icon"');

  // 4. Padronizar título e remover duplicação "— DRGTECH — DRGTech"
  html = html.replace(/ — DRGTECH — DRGTech/g, ' — DRGTech');
  html = html.replace(/ — DRGTECH(?=<|")/g, ' — DRGTech');
  html = html.replace(/alt="DRGTECH —/g, 'alt="DRGTech —');

  // Extrair título H1 e meta description para Schema.org
  const h1Match = html.match(/<h1 class="article-h1">([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? stripTags(h1Match[1]) : slug;
  const descMatch = html.match(/<meta name="description" content="([^"]*)"/i);
  const descText = descMatch ? descMatch[1] : '';

  // Extrair FAQs existentes para Schema.org FAQPage
  const faqs = [];
  const faqRegex = /<div class="faq-item">[\s\S]*?<button class="faq-question">([\s\S]*?)(?:<span class="faq-icon">[\s\S]*?<\/span>)?<\/button>[\s\S]*?<div class="faq-answer-inner">([\s\S]*?)<\/div>/gi;
  let m;
  while ((m = faqRegex.exec(html)) !== null) {
    faqs.push({ q: stripTags(m[1]), a: stripTags(m[2]) });
  }

  // 5. Atualizar autoria e data no cabeçalho do artigo
  html = html.replace(/<span class="meta-item">Atualizado em [^<]*<\/span>/i, `<span class="meta-item">Atualizado em ${meta.updatedLabel}</span>`);
  html = html.replace(/<span class="meta-item">Equipe DRGTECH<\/span>/i, `<span class="meta-item">Por <a href="../sobre.html">${SITE.editor.nome}</a></span>`);

  // 6. Garantir barra de busca no header (igual aos 28 artigos editoriais)
  if (!html.includes('id="site-search-input"')) {
    html = html.replace(
      /(<a href="\.\.\/index\.html" class="logo">[\s\S]*?<\/a>)/i,
      `$1\n      <div class="header-search">\n        <span class="search-icon">🔍</span>\n        <input type="text" id="site-search-input" placeholder="Buscar tutoriais..." aria-label="Buscar tutoriais" />\n      </div>`
    );
  }

  // 7. Corrigir breadcrumb da categoria para apontar ao filtro correto
  html = html.replace(
    /<a href="\.\.\/index\.html">(Celular|Windows|Internet|Segurança)<\/a>/i,
    `<a href="../index.html#${meta.categoria}">$1</a>`
  );

  // 8. Inserir diagrama técnico SVG logo antes do primeiro <div class="divider"> dentro de <article>
  const diagramHTML = buildFlowSvg(meta.diagram);
  html = html.replace(
    /(<article class="article-body"[^>]*>[\s\S]*?)(<div class="divider"><\/div>)/i,
    `$1\n${diagramHTML}\n\n        $2`
  );

  // 9. Remover blocos antigos de fontes/author-box se re-executado e inserir padrão oficial antes de related-articles
  html = html.replace(/\s*<h2 id="fontes">Fontes consultadas<\/h2>[\s\S]*?<div class="author-box">[\s\S]*?<\/div>\s*<\/div>/gi, '');
  const sourcesAndAuthor = `
        <h2 id="fontes">Fontes consultadas</h2>
        <ul class="sources-list">
${meta.sources.map(s => `          <li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.titulo)}</a></li>`).join('\n')}
        </ul>

        <div class="author-box">
          <div class="author-avatar">${esc(SITE.editor.nome.charAt(0))}</div>
          <div class="author-info">
            <h4>${esc(SITE.editor.nome)}</h4>
            <p>${esc(SITE.editor.papel)}. Veja como pesquisamos e corrigimos nossos guias na <a href="../politica-editorial.html">política editorial</a>. Encontrou um erro? Escreva para <a href="mailto:${esc(SITE.editor.email)}">${esc(SITE.editor.email)}</a>.</p>
          </div>
        </div>
`;
  if (html.includes('<div class="related-articles">')) {
    html = html.replace(/(<div class="related-articles">)/i, `${sourcesAndAuthor}\n        $1`);
  } else {
    html = html.replace(/(<\/article>)/i, `${sourcesAndAuthor}\n      $1`);
  }

  // Adicionar Fontes no TOC se ainda não existir
  if (!html.includes('href="#fontes"')) {
    html = html.replace(
      /(<\/ul>\s*<\/div>\s*<\/aside>)/i,
      `          <li><a href="#fontes">Fontes consultadas</a></li>\n        $1`
    );
  }

  // 10. Garantir Schema.org JSON-LD (Article + FAQPage + BreadcrumbList) no <head>
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
  const canonicalUrl = `${SITE.siteUrl}/artigos/${slug}.html`;
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: h1Text,
      description: descText,
      inLanguage: 'pt-BR',
      datePublished: meta.published,
      dateModified: meta.updated,
      mainEntityOfPage: canonicalUrl,
      image: `${SITE.siteUrl}/img/og-preview.png`,
      author: { '@type': 'Person', name: SITE.editor.nome, url: `${SITE.siteUrl}/sobre.html` },
      publisher: { '@type': 'Organization', name: SITE.siteName, url: SITE.siteUrl }
    },
    ...(faqs.length ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    }] : []),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE.siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: meta.catName, item: `${SITE.siteUrl}/#${meta.categoria}` },
        { '@type': 'ListItem', position: 3, name: h1Text, item: canonicalUrl }
      ]
    }
  ];
  const ldScripts = schemas.map(o => `  <script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`).join('\n');
  html = html.replace(/<\/head>/i, `${ldScripts}\n</head>`);

  // 11. Garantir rodapé padronizado com todos os links legais
  const cleanFooter = `  <footer class="site-footer">
    <div class="footer-bottom" style="max-width: var(--max-width); margin: 0 auto;">
      <p>© 2026 <strong>DRGTech</strong>. Todos os direitos reservados.</p>
      <!-- policy-links -->
      <p class="footer-legal"><a href="../sobre.html">Sobre</a> · <a href="../politica-editorial.html">Política editorial</a> · <a href="../contato.html">Contato</a> · <a href="../privacidade.html">Privacidade</a> · <a href="../termos.html">Termos de uso</a></p>
      <p><a href="../index.html">← Voltar ao início</a></p>
    </div>
  </footer>`;
  html = html.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/i, cleanFooter);

  // 12. Corrigir frase "truque de especialista" em celular-travando-lento-android
  html = html.replace(/truque de "especialista"/gi, 'ajuste avançado');

  fs.writeFileSync(filePath, html, 'utf-8');
  console.log(`✅ [ESTÁTICO UPGRADED] ${slug}.html (FAQs Schema: ${faqs.length}, diagrama SVG + fontes + autor + rodapé)`);
}
