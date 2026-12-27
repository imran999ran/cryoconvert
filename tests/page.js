import { cases, runCase, SOURCES } from './cases.js';
const rs = cases.map(runCase), bad = rs.filter(r => !r.ok).length;
const n = x => (typeof x === 'number' ? Number(x.toPrecision(7)) : x);
document.getElementById('sum').textContent = `${rs.length - bad} of ${rs.length} checks passed`;
document.getElementById('out').innerHTML = [...new Set(rs.map(r => r.group))].map(g => {
  const q = rs.filter(r => r.group === g);
  return `<details><summary>${g}: ${q.filter(r => r.ok).length} of ${q.length}</summary><p class="soft">${[...new Set(q.map(r => SOURCES[r.src]))].join('. ')}</p>
  <div class="scroll"><table><thead><tr><th>Check</th><th>App</th><th>Published</th><th>Result</th></tr></thead><tbody>${q.map(r =>
    `<tr><td>${r.name}</td><td>${n(r.got)}</td><td>${n(r.want)}</td><td>${r.ok ? 'Pass' : '<b class="err">Fail</b>'}</td></tr>`).join('')}</tbody></table></div></details>`;
}).join('');
