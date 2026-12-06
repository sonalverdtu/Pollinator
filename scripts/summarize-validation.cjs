/* Turns the field interview log and the buyer survey export into the numbers the deck, forms and video quote.
 * Usage: node scripts/summarize-validation.cjs [docs/submission/validation-log.csv] [path/to/survey-responses.csv]
 * The survey file is Google Forms' "Download responses (.csv)". Only counts are printed: no names or numbers. */
const fs = require('node:fs');

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some(value => value.trim())) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some(value => value.trim())) rows.push(row);
  const [header = [], ...body] = rows;
  return body.map(values => Object.fromEntries(header.map((name, index) => [name.trim(), (values[index] ?? '').trim()])));
}
const share = (part, whole) => part != null && whole ? `${part} of ${whole} (${Math.round(100 * part / whole)}%)` : 'no data';
const median = values => {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
};
const yes = value => /^(yes|y|haan|हाँ)$/i.test(value);

function interviews(file) {
  const rows = parseCsv(fs.readFileSync(file, 'utf8')).filter(row => yes(row.consent));
  const keepers = rows.filter(row => row.role === 'beekeeper');
  console.log(`\n## Field interviews (${file})`);
  console.log(`Consented interviews: ${rows.length} (${keepers.length} beekeepers; roles: ${[...new Set(rows.map(r => r.role))].join(', ') || 'none'})`);
  if (!keepers.length) return;
  const dates = rows.map(r => r.date).filter(Boolean).sort();
  console.log(`Dates: ${dates[0]} to ${dates.at(-1)}; places: ${[...new Set(rows.map(r => r.place).filter(Boolean))].join('; ')}`);
  const trader = median(keepers.map(r => Number(r.trader_price_per_kg))), shop = median(keepers.map(r => Number(r.shop_price_per_kg)));
  console.log(`Median trader price: ${trader == null ? 'no data' : '₹' + trader + '/kg'}; median shop price: ${shop == null ? 'no data' : '₹' + shop + '/kg'}`);
  console.log(`Had a price cut over purity they couldn't disprove: ${share(keepers.filter(r => yes(r.price_cut_over_purity)).length, keepers.length)}`);
  console.log(`Use WhatsApp daily: ${share(keepers.filter(r => yes(r.uses_whatsapp_daily)).length, keepers.length)}; send voice notes: ${share(keepers.filter(r => yes(r.uses_voice_notes)).length, keepers.length)}`);
  const tried = keepers.filter(r => yes(r.tried_bot));
  console.log(`Tried the bot during the call: ${share(tried.length, keepers.length)}; found the reply useful: ${share(tried.filter(r => yes(r.bot_reply_useful)).length, tried.length)}`);
  const records = {};
  for (const r of keepers) records[r.records_kept || 'not asked'] = (records[r.records_kept || 'not asked'] ?? 0) + 1;
  console.log(`How harvests are recorded today: ${Object.entries(records).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  const changes = rows.map(r => r.changed_in_product).filter(Boolean);
  if (changes.length) console.log(`Product changes from interviews:\n- ${changes.join('\n- ')}`);
  const quotes = rows.filter(r => r.quote_in_their_words).slice(0, 3);
  if (quotes.length) console.log(`Quotes for the deck:\n${quotes.map(r => `- "${r.quote_in_their_words}" (${r.code}, ${r.role})`).join('\n')}`);
}

function survey(file) {
  const rows = parseCsv(fs.readFileSync(file, 'utf8'));
  const column = start => Object.keys(rows[0] ?? {}).find(name => name.startsWith(start));
  const count = (start, match) => { const c = column(start); return c ? rows.filter(r => match(r[c])).length : null; };
  const n = rows.length;
  console.log(`\n## Buyer survey (${file}): ${n} responses`);
  if (!n) return;
  console.log(`Not fully sure their honey is pure (scored 1–3 of 5): ${share(count('How sure are you', v => Number(v) <= 3), n)}`);
  console.log(`Heard of syrup adulteration: ${share(count('Have you heard reports', v => v === 'Yes'), n)}`);
  console.log(`Bought honey they later felt was fake: ${share(count('Have you ever bought honey', v => v === 'Yes'), n)}`);
  console.log(`Would scan the QR (definitely or probably): ${share(count('If a jar had a QR code', v => /^(Definitely|Probably)$/.test(v)), n)}`);
  console.log(`Would pay more for verified honey: ${share(count('Would you pay more', v => v && v !== 'No extra'), n)}`);
  console.log(`Would buy direct from a verified beekeeper on WhatsApp (yes): ${share(count('Would you buy directly', v => v === 'Yes'), n)}`);
  const trust = column('What would make you trust');
  if (trust) {
    const tally = {};
    for (const r of rows) for (const choice of r[trust].split(';').map(s => s.trim()).filter(Boolean)) tally[choice] = (tally[choice] ?? 0) + 1;
    console.log('What would make them trust the QR:\n' + Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${share(v, n)}`).join('\n'));
  }
}

const [log = 'docs/submission/validation-log.csv', responses] = process.argv.slice(2);
interviews(log);
if (responses) survey(responses);
console.log('\nQuote these numbers exactly, with the sample size and dates. Small samples describe these people, not all beekeepers.');
