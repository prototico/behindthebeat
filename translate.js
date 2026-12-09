// Tradução das letras linha a linha (DeepL API). A chave é do próprio usuário (plano grátis: 500 mil caracteres/mês).
// Cada linha da letra vira uma linha traduzida, na mesma ordem — por isso a sublinha nunca sai desalinhada.

const LANGS = {
  'PT-BR': 'Português (Brasil)', 'EN-US': 'English', 'ES': 'Español', 'FR': 'Français', 'DE': 'Deutsch',
  'IT': 'Italiano', 'JA': '日本語', 'KO': '한국어', 'ZH': '中文', 'RU': 'Русский',
};

function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

class TranslateError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

async function deepl(key, texts, target) {
  const host = key.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
  const out = new Array(texts.length);
  let detected = null;
  for (let i = 0; i < texts.length; i += 40) {
    const chunk = texts.slice(i, i + 40);
    let r;
    try {
      r = await fetch(`https://${host}/v2/translate`, {
        method: 'POST',
        headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'BehindTheBeat/1.0' },
        body: JSON.stringify({ text: chunk, target_lang: target, preserve_formatting: true }),
        signal: AbortSignal.timeout(20000),
      });
    } catch {
      throw new TranslateError('network', 'Sem conexão com o DeepL.');
    }
    if (r.status === 403 || r.status === 401) throw new TranslateError('key', 'Chave do DeepL inválida.');
    if (r.status === 456) throw new TranslateError('quota', 'Limite mensal de caracteres do DeepL atingido.');
    if (r.status === 429) throw new TranslateError('busy', 'DeepL ocupado (muitas requisições). Tente de novo em instantes.');
    if (!r.ok) throw new TranslateError('http', `DeepL respondeu com erro ${r.status}.`);
    const j = await r.json();
    if (!Array.isArray(j.translations) || j.translations.length !== chunk.length) throw new TranslateError('http', 'Resposta inesperada do DeepL.');
    j.translations.forEach((t, k) => { out[i + k] = t.text; detected = detected || t.detected_source_language; });
  }
  return { texts: out, detected };
}

// lines: [{text}] da letra. Retorna { ok, same, translations: [string|null] } alinhado com `lines`.
async function translateLines({ lines, target, key, getCache, setCache }) {
  if (!key) return { ok: false, code: 'nokey', reason: 'Informe a chave do DeepL no painel ⚙.' };
  if (!LANGS[target]) target = 'PT-BR';
  const idx = [], texts = [];
  lines.forEach((l, i) => { const t = String(l.text || '').trim(); if (/\p{L}/u.test(t)) { idx.push(i); texts.push(t); } });
  if (!texts.length) return { ok: true, same: false, translations: lines.map(() => null) };

  const ck = `${target}|${hash(texts.join('\n'))}`;
  const hit = getCache && getCache(ck);
  let res = hit;
  if (!res) {
    try { res = await deepl(key, texts, target); }
    catch (e) { return { ok: false, code: e.code || 'error', reason: e.message || 'Falha na tradução.' }; }
    if (setCache) setCache(ck, res);
  }
  const same = !!res.detected && res.detected.toUpperCase().slice(0, 2) === target.slice(0, 2);
  const translations = lines.map(() => null);
  idx.forEach((li, k) => { translations[li] = res.texts[k]; });
  return { ok: true, same, translations };
}

module.exports = { LANGS, translateLines };
