const fs = require('fs');
const path = require('path');

const coversDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'covers');
fs.mkdirSync(coversDir, { recursive: true });

const books = [
  { file: 'clean-architecture.svg', title: 'Clean Architecture', author: 'Robert C. Martin', bg1: '#0F2547', bg2: '#1E3A6E', accent: '#C89B3C', tag: 'TECH' },
  { file: 'ddia.svg', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', bg1: '#142A4E', bg2: '#2B5B84', accent: '#D9AE52', tag: 'SYSTEMS' },
  { file: 'atomic-habits.svg', title: 'Atomic Habits', author: 'James Clear', bg1: '#1B3763', bg2: '#35619F', accent: '#E5DAC3', tag: 'HABITS' },
  { file: 'sapiens.svg', title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', bg1: '#4A2C18', bg2: '#7A542E', accent: '#D9AE52', tag: 'HISTORY' },
  { file: 'midnight-library.svg', title: 'The Midnight Library', author: 'Matt Haig', bg1: '#09172E', bg2: '#24487D', accent: '#C89B3C', tag: 'FICTION' },
  { file: 'brief-history-time.svg', title: 'A Brief History of Time', author: 'Stephen Hawking', bg1: '#0F2547', bg2: '#09172E', accent: '#8BAAD4', tag: 'SCIENCE' },
  { file: 'thinking-fast-slow.svg', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', bg1: '#3D2E5E', bg2: '#5B4B8A', accent: '#EFE7D6', tag: 'PSYCHOLOGY' },
  { file: 'zero-to-one.svg', title: 'Zero to One', author: 'Peter Thiel', bg1: '#164232', bg2: '#276749', accent: '#D9AE52', tag: 'BUSINESS' },
  { file: 'project-hail-mary.svg', title: 'Project Hail Mary', author: 'Andy Weir', bg1: '#1C2541', bg2: '#3A506B', accent: '#E09F3E', tag: 'SCI-FI' },
  { file: 'pragmatic-programmer.svg', title: 'The Pragmatic Programmer', author: 'Thomas & Hunt', bg1: '#22333B', bg2: '#35619F', accent: '#C89B3C', tag: 'CRAFT' },
  { file: 'cosmos.svg', title: 'Cosmos', author: 'Carl Sagan', bg1: '#0B132B', bg2: '#1C2541', accent: '#F4D35E', tag: 'ASTRONOMY' },
  { file: 'psychology-of-money.svg', title: 'The Psychology of Money', author: 'Morgan Housel', bg1: '#1B4332', bg2: '#2D6A4F', accent: '#D9AE52', tag: 'FINANCE' },
  { file: 'educated.svg', title: 'Educated: A Memoir', author: 'Tara Westover', bg1: '#5E3023', bg2: '#895737', accent: '#F7F3EB', tag: 'MEMOIR' },
  { file: 'clean-code.svg', title: 'Clean Code', author: 'Robert C. Martin', bg1: '#14213D', bg2: '#24487D', accent: '#FCA311', tag: 'CODE' },
  { file: 'dune.svg', title: 'Dune', author: 'Frank Herbert', bg1: '#6B3E26', bg2: '#A46434', accent: '#EFE7D6', tag: 'CLASSIC' },
  { file: 'deep-work.svg', title: 'Deep Work', author: 'Cal Newport', bg1: '#0F2547', bg2: '#2B5B84', accent: '#C89B3C', tag: 'FOCUS' },
  { file: 'clrs-algorithms.svg', title: 'Introduction to Algorithms', author: 'Cormen et al.', bg1: '#0F2547', bg2: '#2C3E50', accent: '#E09F3E', tag: 'ALGORITHMS' },
  { file: 'operating-systems.svg', title: 'Operating System Concepts', author: 'Silberschatz et al.', bg1: '#1D3557', bg2: '#457B9D', accent: '#F1FAEE', tag: 'OS CORE' },
  { file: 'dbms-concepts.svg', title: 'Database System Concepts', author: 'Silberschatz & Korth', bg1: '#264653', bg2: '#2A9D8F', accent: '#E9C46A', tag: 'DATABASE' },
  { file: 'computer-networking.svg', title: 'Computer Networking', author: 'Kurose & Ross', bg1: '#1B263B', bg2: '#415A77', accent: '#E0E1DD', tag: 'NETWORKS' },
  { file: 'cracking-coding-interview.svg', title: 'Cracking the Coding Interview', author: 'Gayle Laakmann McDowell', bg1: '#14213D', bg2: '#005F73', accent: '#EE9B00', tag: 'INTERVIEWS' },
  { file: 'engineering-math.svg', title: 'Higher Engineering Mathematics', author: 'B.S. Grewal', bg1: '#3D2645', bg2: '#832161', accent: '#F7F3EB', tag: 'ENG MATH' },
  { file: 'system-design-interview.svg', title: 'System Design Interview', author: 'Alex Xu', bg1: '#0B2545', bg2: '#134074', accent: '#EEF4ED', tag: 'SYSTEM DESIGN' },
  { file: 'phoenix-project.svg', title: 'The Phoenix Project', author: 'Gene Kim & Team', bg1: '#6A040F', bg2: '#9D0208', accent: '#FAA307', tag: 'DEVOPS LIFE' },
  { file: 'engineering-life.svg', title: 'The Engineering Life', author: 'BookBridge Campus Press', bg1: '#0F2547', bg2: '#1E3A6E', accent: '#C89B3C', tag: 'ENG LIFE' },
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function wrapTitle(title) {
  const words = title.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 16 && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

for (const b of books) {
  const lines = wrapTitle(b.title);
  const startY = lines.length === 1 ? 205 : lines.length === 2 ? 185 : 168;
  const titleSvg = lines
    .map(
      (line, i) =>
        `<text x="162" y="${startY + i * 32}" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#FFFFFF">${esc(line)}</text>`
    )
    .join('\n  ');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420" width="300" height="420">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${b.bg1}" />
      <stop offset="100%" stop-color="${b.bg2}" />
    </linearGradient>
  </defs>
  <rect width="300" height="420" fill="url(#bg)" />
  <rect x="0" y="0" width="20" height="420" fill="#000000" fill-opacity="0.26" />
  <rect x="20" y="0" width="4" height="420" fill="${b.accent}" fill-opacity="0.88" />
  <circle cx="248" cy="72" r="58" fill="${b.accent}" fill-opacity="0.12" />
  <circle cx="88" cy="348" r="46" fill="#FFFFFF" fill-opacity="0.06" />
  <rect x="102" y="62" width="120" height="24" rx="12" fill="${b.accent}" fill-opacity="0.2" stroke="${b.accent}" stroke-opacity="0.55" />
  <text x="162" y="78" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="${b.accent}">${esc(b.tag)}</text>
  ${titleSvg}
  <line x1="112" y1="286" x2="212" y2="286" stroke="${b.accent}" stroke-width="2" stroke-opacity="0.75" />
  <text x="162" y="318" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#E5DAC3">${esc(b.author)}</text>
  <text x="162" y="388" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" letter-spacing="2.5" fill="${b.accent}">BOOKBRIDGE EDITION</text>
</svg>`;
  fs.writeFileSync(path.join(coversDir, b.file), svg, 'utf8');
}

console.log(`Generated ${books.length} SVG book covers in ${coversDir}`);
