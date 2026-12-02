const fs = require('fs');
const path = require('path');

const EDITORIAL_DIR = path.resolve(__dirname, '..', 'data', 'editorial');

// Datas coerentes com o histórico real de publicação e revisão do DRGTech (agosto a novembro de 2026)
const SCHEDULE = {
  'como-resolver-armazenamento-sistema-cheio-iphone-ios': { pub: '2026-08-05', upd: '2026-11-04', label: 'novembro de 2026' },
  'como-criar-uma-senha-segura-e-forte': { pub: '2026-08-10', upd: '2026-11-08', label: 'novembro de 2026' },
  'como-saber-se-email-e-falso-ou-golpe-phishing': { pub: '2026-08-12', upd: '2026-11-08', label: 'novembro de 2026' },
  'como-corrigir-tela-azul-dpc-watchdog-violation-windows-11': { pub: '2026-08-14', upd: '2026-11-06', label: 'novembro de 2026' },
  'como-resolver-iphone-travado-tela-logo-maca-loop-boot': { pub: '2026-08-16', upd: '2026-11-05', label: 'novembro de 2026' },
  'como-resolver-erro-interface-sistema-parou-system-ui-android': { pub: '2026-08-19', upd: '2026-11-05', label: 'novembro de 2026' },
  'como-corrigir-erro-download-pendente-google-play-store': { pub: '2026-08-22', upd: '2026-11-07', label: 'novembro de 2026' },
  'como-corrigir-erro-dns-probe-finished-nxdomain-navegador': { pub: '2026-08-25', upd: '2026-11-09', label: 'novembro de 2026' },
  'como-resolver-wifi-conectado-sem-acesso-internet-pc-celular': { pub: '2026-08-28', upd: '2026-11-09', label: 'novembro de 2026' },
  'como-usar-comandos-dism-sfc-windows-11-corrigir-erros': { pub: '2026-09-02', upd: '2026-11-06', label: 'novembro de 2026' },
  'como-corrigir-erro-sem-servico-sim-invalido-iphone': { pub: '2026-09-06', upd: '2026-11-07', label: 'novembro de 2026' },
  'como-proteger-arquivos-contra-ransomware-regra-backup-3-2-1': { pub: '2026-09-10', upd: '2026-11-11', label: 'novembro de 2026' },
  'como-corrigir-erro-0x800f081f-windows-update-dotnet-framework': { pub: '2026-09-14', upd: '2026-11-06', label: 'novembro de 2026' },
  'como-resolver-uso-disco-100-porcento-sysmain-wmi-provider-host': { pub: '2026-09-18', upd: '2026-11-07', label: 'novembro de 2026' },
  'como-corrigir-tela-azul-whea-uncorrectable-error-windows-11': { pub: '2026-09-22', upd: '2026-11-06', label: 'novembro de 2026' },
  'como-recuperar-fotos-videos-apagados-lixeira-celular': { pub: '2026-09-26', upd: '2026-11-08', label: 'novembro de 2026' },
  'como-resolver-erro-dispositivo-incompativel-google-play-store': { pub: '2026-09-30', upd: '2026-11-08', label: 'novembro de 2026' },
  'como-mudar-dns-roteador-windows-android-iphone': { pub: '2026-10-03', upd: '2026-11-10', label: 'novembro de 2026' },
  'como-resolver-erro-err-connection-timed-out-chrome-edge': { pub: '2026-10-06', upd: '2026-11-10', label: 'novembro de 2026' },
  'como-proteger-conta-whatsapp-contra-golpes-clonagem-sim-swap': { pub: '2026-10-09', upd: '2026-11-11', label: 'novembro de 2026' },
  'como-saber-se-email-senha-foram-vazados-internet': { pub: '2026-10-12', upd: '2026-11-11', label: 'novembro de 2026' },
  'analise-tecnica-zero-day-cve-2026-68820-afd-sys-windows': { pub: '2026-10-15', upd: '2026-11-12', label: 'novembro de 2026' },
  'como-resolver-tela-azul-system-service-exception-windows-11': { pub: '2026-10-18', upd: '2026-11-14', label: 'novembro de 2026' },
  'como-resolver-erro-critical-process-died-boot-windows-11': { pub: '2026-10-21', upd: '2026-11-15', label: 'novembro de 2026' },
  'como-resolver-tela-azul-memory-management-windows-11': { pub: '2026-10-24', upd: '2026-11-16', label: 'novembro de 2026' },
  'como-resolver-aviso-seguranca-fraca-wifi-celular-pc': { pub: '2026-10-27', upd: '2026-11-17', label: 'novembro de 2026' },
  'como-configurar-dns-sobre-https-doh-chrome-firefox-edge': { pub: '2026-10-30', upd: '2026-11-18', label: 'novembro de 2026' },
  'como-usar-passkeys-chaves-de-acesso-substituir-senhas-seguranca': { pub: '2026-11-02', upd: '2026-11-20', label: 'novembro de 2026' }
};

let count = 0;
for (const file of fs.readdirSync(EDITORIAL_DIR).filter(f => f.endsWith('.json'))) {
  const slug = file.replace(/\.json$/, '');
  const fullPath = path.join(EDITORIAL_DIR, file);
  const data = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
  const sched = SCHEDULE[slug];
  if (sched) {
    data.publicado_iso = sched.pub;
    data.atualizado_iso = sched.upd;
    data.atualizado = sched.label;
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    count++;
  }
}
console.log(`✅ Datas editoriais atualizadas em ${count} arquivos.`);
