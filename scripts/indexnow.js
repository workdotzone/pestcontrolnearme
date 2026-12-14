// Submit every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver, Yep).
// Google does not use IndexNow – use Search Console for Google.
//
// Usage (after a deploy):   npm run indexnow
// Optional: pass specific URLs instead of the whole sitemap:
//   node scripts/indexnow.js https://pestcontrolnearme.co/pest-control-in/pune
//
// The key is public by design: it is served at https://pestcontrolnearme.co/<key>.txt
// and only proves to the search engines that this site owns the submission.
const fs = require('fs');
const path = require('path');

const HOST = 'pestcontrolnearme.co';
const SITE = 'https://' + HOST;

const keyFile = fs.readdirSync(path.join(__dirname, '..', 'public')).find(f => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) { console.error('No IndexNow key file (32 hex chars + .txt) in public/'); process.exit(1); }
const KEY = keyFile.replace('.txt', '');

(async () => {
  // The key file must be live before engines will accept the submission
  const keyRes = await fetch(`${SITE}/${keyFile}`);
  const keyBody = keyRes.ok ? (await keyRes.text()).trim() : '';
  if (keyBody !== KEY) { console.error(`Key file not live yet at ${SITE}/${keyFile} (HTTP ${keyRes.status}). Deploy first.`); process.exitCode = 1; return; }

  let urls = process.argv.slice(2);
  if (!urls.length) {
    const sm = await (await fetch(`${SITE}/sitemap.xml`)).text();
    urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  }
  urls = urls.filter(u => u.startsWith(SITE));
  if (!urls.length) { console.error('No URLs to submit'); process.exitCode = 1; return; }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${keyFile}`, urlList: urls })
  });
  // 200 = accepted, 202 = accepted (key validation pending), 4xx = problem
  console.log(`IndexNow: HTTP ${res.status} for ${urls.length} URLs`, res.ok ? '' : (await res.text()).slice(0, 300));
  process.exitCode = res.ok ? 0 : 1;
})();
