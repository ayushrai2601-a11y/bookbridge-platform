const fs = require('fs');
const path = require('path');

const coversDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'covers');
fs.mkdirSync(coversDir, { recursive: true });

const targets = [
  // Existing 12 + Engineering 9 + Exchange/Donations + New School & Library books
  { slug: 'clean-architecture', isbn: '9780134494166' },
  { slug: 'ddia', isbn: '9781449373320' },
  { slug: 'atomic-habits', isbn: '9780735211292' },
  { slug: 'sapiens', isbn: '9780062316097' },
  { slug: 'midnight-library', isbn: '9780525559474' },
  { slug: 'brief-history-time', isbn: '9780553380163' },
  { slug: 'thinking-fast-slow', isbn: '9780374533557' },
  { slug: 'zero-to-one', isbn: '9780804139298' },
  { slug: 'project-hail-mary', isbn: '9780593135204' },
  { slug: 'pragmatic-programmer', isbn: '9780135957059' },
  { slug: 'cosmos', isbn: '9780345539434' },
  { slug: 'psychology-of-money', isbn: '9780857197689' },
  { slug: 'educated', isbn: '9780399590504' },
  { slug: 'clean-code', isbn: '9780132350884' },
  { slug: 'dune', isbn: '9780441172719' },
  { slug: 'deep-work', isbn: '9781455586691' },
  { slug: 'clrs-algorithms', isbn: '9780262046305' },
  { slug: 'operating-systems', isbn: '9781119800361' },
  { slug: 'dbms-concepts', isbn: '9780078022159' },
  { slug: 'computer-networking', isbn: '9780136681557' },
  { slug: 'cracking-coding-interview', isbn: '9780984782857' },
  { slug: 'engineering-math', isbn: '9788174091956' },
  { slug: 'system-design-interview', isbn: '9781736049112' },
  { slug: 'phoenix-project', isbn: '9781942788294' },
  // New School & Library Classics
  { slug: 'to-kill-a-mockingbird', isbn: '9780061120084' },
  { slug: '1984-orwell', isbn: '9780451524935' },
  { slug: 'alchemist', isbn: '9780062315007' },
  { slug: 'harry-potter-1', isbn: '9780590353427' },
  { slug: 'little-prince', isbn: '9780156012195' },
  { slug: 'wonder', isbn: '9780375869020' },
  { slug: 'campbell-biology', isbn: '9780134093413' },
  { slug: 'conceptual-physics', isbn: '9780321909107' },
  { slug: 'elements-of-style', isbn: '9780205309023' },
  { slug: 'gandhi-autobiography', isbn: '9780807059098' },
];

async function downloadBuffer(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, { signal: controller.signal, redirect: 'follow' });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('image')) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 3000) return null;
    return buf;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function run() {
  const results = {};
  for (const item of targets) {
    const olUrl = `https://covers.openlibrary.org/b/isbn/${item.isbn}-L.jpg?default=false`;
    const gbUrl = `https://books.google.com/books/content?vid=ISBN${item.isbn}&printsec=frontcover&img=1&zoom=1`;

    let buf = await downloadBuffer(olUrl);
    let source = 'openlibrary';
    if (!buf) {
      buf = await downloadBuffer(gbUrl);
      source = 'googlebooks';
    }

    if (buf) {
      const outPath = path.join(coversDir, `${item.slug}.jpg`);
      fs.writeFileSync(outPath, buf);
      results[item.slug] = { ok: true, bytes: buf.length, source };
      console.log(`OK  ${item.slug}.jpg (${buf.length} bytes, ${source})`);
    } else {
      results[item.slug] = { ok: false };
      console.log(`MISS ${item.slug} (${item.isbn})`);
    }
  }
  console.log('Done fetching covers.');
}

run();
