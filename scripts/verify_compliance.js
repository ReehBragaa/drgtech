const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const ARTICLES_DIR = path.join(ROOT_DIR, 'artigos');
const EDITORIAL_DIR = path.join(ROOT_DIR, 'data', 'editorial');
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'site.json'), 'utf-8'));

let errors = 0;
let warnings = 0;

function err(msg) { console.error('❌ ERRO: ' + msg); errors++; }
function warn(msg) { console.warn('⚠️ AVISO: ' + msg); warnings++; }

console.log('=== AUDITORIA RIGOROSA ADSENSE & QUALIDADE DRGTECH (v4.0) ===\n');

// 1. Páginas institucionais, utilitárias e 404
const noAdPages = [
  'index.html',
  'sobre.html',
  'contato.html',
  'privacidade.html',
  'termos.html',
  'politica-editorial.html',
  'gerador-de-senha.html',
  '404.html'
];

noAdPages.forEach(file => {
  const filePath = path.join(ROOT_DIR, file);
  if (!fs.existsSync(filePath)) { err(`Arquivo obrigatório ausente: ${file}`); return; }
  const html = fs.readFileSync(filePath, 'utf-8');
  if (html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')) {
    err(`Página utilitária/erro ${file} contém script de anúncios AdSense!`);
  }
  if (!html.includes(SITE.adsenseClient)) {
    err(`Página ${file} não contém meta tag ${SITE.adsenseClient}`);
  }
  if (!html.includes('politica-editorial.html') || !html.includes('privacidade.html')) {
    err(`Página ${file} não possui links legais no rodapé`);
  }
  const stripped = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  if (/\*\*[^*<]{2,60}\*\*/.test(stripped)) {
    err(`Markdown cru (**...**) encontrado em ${file}`);
  }
});

// 2. Artigos publicados: exatamente 28 editoriais + 6 estáticos = 34
const editorialFiles = fs.readdirSync(EDITORIAL_DIR).filter(f => f.endsWith('.json'));
const expectedSlugs = new Set([
  ...editorialFiles.map(f => f.replace(/\.json$/, '')),
  ...SITE.staticAprovados
]);
const actualArticleFiles = fs.readdirSync(ARTICLES_DIR).filter(f => f.endsWith('.html'));

if (actualArticleFiles.length !== expectedSlugs.size) {
  err(`Esperava exatamente ${expectedSlugs.size} arquivos em artigos/, encontrou ${actualArticleFiles.length}`);
}

const pubDates = new Set();

actualArticleFiles.forEach(file => {
  const slug = file.replace(/\.html$/, '');
  if (!expectedSlugs.has(slug)) {
    err(`Arquivo não aprovado/zumbi em artigos/: ${file}`);
    return;
  }
  const fullPath = path.join(ARTICLES_DIR, file);
  const html = fs.readFileSync(fullPath, 'utf-8');
  const stripped = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');

  if (!html.includes('name="robots" content="index, follow"')) err(`${file}: não está index, follow`);
  if (!html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')) err(`${file}: sem script AdSense`);
  if (html.includes('img-placeholder') || html.includes('INSERIR PRINT')) err(`${file}: contém placeholder [INSERIR PRINT AQUI]!`);
  if (html.includes('Guia resumido, em revisão') || html.includes('guia em revisão')) err(`${file}: contém aviso de rascunho!`);
  if (/\*\*[^*<]{2,60}\*\*/.test(stripped)) err(`${file}: contém Markdown cru (**...**)!`);
  if (html.includes('DRGTECH — DRGTech') || html.includes('DRGTech — DRGTech')) err(`${file}: título com marca duplicada!`);
  if (!html.includes('class="article-diagram"') || !html.includes('<svg')) err(`${file}: sem diagrama técnico SVG`);
  if (!html.includes('"@type": "Article"')) err(`${file}: sem Schema.org Article`);
  if (!html.includes('"@type": "FAQPage"')) err(`${file}: sem Schema.org FAQPage`);
  if (!html.includes('"@type": "BreadcrumbList"')) err(`${file}: sem Schema.org BreadcrumbList`);
  if (!html.includes('class="author-box"') || !html.includes('Renato Braga')) err(`${file}: sem caixa de autor Renato Braga`);
  if (!html.includes('class="sources-list"')) err(`${file}: sem lista de fontes oficiais`);
  if (!html.includes('politica-editorial.html') || !html.includes('privacidade.html')) err(`${file}: rodapé sem links legais`);
  if (!html.includes('id="site-search-input"')) err(`${file}: sem barra de busca global no header`);

  const dMatch = html.match(/"datePublished":\s*"([^"]+)"/);
  if (dMatch) pubDates.add(dMatch[1]);

  const textWords = stripped.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').length;
  if (textWords < 900) {
    err(`${file}: apenas ${textWords} palavras (mínimo 900)`);
  }
});

if (pubDates.size < 10) {
  warn(`Pouca variedade de datas de publicação (${pubDates.size} datas distintas)`);
}

// 3. Verificar index.html (exatamente 34 links de artigos, todos válidos)
const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
const homeSlugs = [...indexHtml.matchAll(/href="artigos\/([^"]+)\.html"/g)].map(m => m[1]);
const uniqueHomeSlugs = new Set(homeSlugs);
if (uniqueHomeSlugs.size !== expectedSlugs.size) {
  err(`index.html tem ${uniqueHomeSlugs.size} links de artigos, esperava ${expectedSlugs.size}`);
}
homeSlugs.forEach(s => {
  if (!expectedSlugs.has(s)) err(`index.html aponta para artigo não aprovado/inexistente: ${s}`);
});

// 4. Verificar data/search-index.json
const searchIndexPath = path.join(ROOT_DIR, 'data', 'search-index.json');
if (!fs.existsSync(searchIndexPath)) {
  err('data/search-index.json ausente');
} else {
  const idx = JSON.parse(fs.readFileSync(searchIndexPath, 'utf-8'));
  if (idx.length !== expectedSlugs.size) {
    err(`search-index.json tem ${idx.length} itens, esperava ${expectedSlugs.size}`);
  }
  idx.forEach(item => {
    if (!fs.existsSync(path.join(ARTICLES_DIR, `${item.slug}.html`))) {
      err(`search-index.json aponta para arquivo inexistente: ${item.slug}.html`);
    }
  });
}

// 5. Verificar js/main.js sem texto enganoso
const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'js', 'main.js'), 'utf-8');
if (mainJs.includes('Sua dúvida será registrada')) {
  err('js/main.js ainda contém texto enganoso na busca');
}

// 6. Verificar sitemap.xml e links internos quebrados em TODOS os HTMLs
const sitemap = fs.readFileSync(path.join(ROOT_DIR, 'sitemap.xml'), 'utf-8');
const sitemapUrls = (sitemap.match(/<loc>(.*?)<\/loc>/g) || []).map(t => t.replace(/<\/?loc>/g, ''));
if (sitemapUrls.length !== expectedSlugs.size + 7) {
  err(`sitemap.xml tem ${sitemapUrls.length} URLs, esperava ${expectedSlugs.size + 7}`);
}
sitemapUrls.forEach(u => {
  const rel = u.replace(SITE.siteUrl + '/', '');
  const target = rel === '' ? 'index.html' : rel;
  if (!fs.existsSync(path.join(ROOT_DIR, target))) {
    err(`sitemap.xml lista URL inexistente: ${u}`);
  }
});

// Checar links locais quebrados em todos os HTMLs
const allHtmlFiles = [
  ...noAdPages.map(f => path.join(ROOT_DIR, f)),
  ...actualArticleFiles.map(f => path.join(ARTICLES_DIR, f))
];
allHtmlFiles.forEach(f => {
  const html = fs.readFileSync(f, 'utf-8');
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  refs.forEach(ref => {
    if (ref.startsWith('http') || ref.startsWith('#') || ref.startsWith('mailto:') || ref.startsWith('javascript:')) return;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) return;
    const resolved = clean.startsWith('/')
      ? path.join(ROOT_DIR, clean.slice(1))
      : path.resolve(path.dirname(f), clean);
    if (!fs.existsSync(resolved)) {
      err(`Link/ativo quebrado em ${path.relative(ROOT_DIR, f)} -> ${ref}`);
    }
  });
});

console.log(`Artigos publicados verificados: ${actualArticleFiles.length} (28 editoriais + 6 estáticos)`);
console.log(`Datas distintas de publicação: ${pubDates.size}`);
console.log(`URLs no sitemap.xml: ${sitemapUrls.length}`);
console.log(`\n=== RESULTADO DA AUDITORIA ===`);
console.log(`Erros: ${errors} | Avisos: ${warnings}`);
if (errors === 0) {
  console.log('✅ 100% EM CONFORMIDADE — ZERO PLACEHOLDERS, ZERO RASCUNHOS, ZERO LINKS QUEBRADOS!');
} else {
  console.error('❌ Corrija os erros listados acima.');
  process.exit(1);
}
