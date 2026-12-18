// Builds the repository README from data/index.json.
import { extFor, fileFor, sortIndex } from './format.js';
import { LANGUAGES } from './routes.js';

const LANG_LABEL = { java: 'Java', cpp: 'C++', python: 'Python', python3: 'Python', javascript: 'JS', typescript: 'TS', mysql: 'SQL',
  mssql: 'SQL', oraclesql: 'SQL', postgresql: 'SQL', pythondata: 'Pandas', csharp: 'C#', golang: 'Go' };

// Badge logo and code-fence language for each choice; Java keeps its original look.
const LOOK = {
  java: { logo: 'openjdk', fence: 'java' }, python: { logo: 'python', fence: 'python' }, sql: { logo: 'mysql', fence: 'sql' },
  pandas: { logo: 'pandas', fence: 'python' }, cpp: { logo: 'cplusplus', fence: 'cpp' }, c: { logo: 'c', fence: 'c' },
  javascript: { logo: 'javascript', fence: 'javascript' }, typescript: { logo: 'typescript', fence: 'typescript' },
  csharp: { logo: 'dotnet', fence: 'csharp' }, go: { logo: 'go', fence: 'go' }, kotlin: { logo: 'kotlin', fence: 'kotlin' },
  rust: { logo: 'rust', fence: 'rust' }, swift: { logo: 'swift', fence: 'swift' }, scala: { logo: 'scala', fence: 'scala' },
  ruby: { logo: 'ruby', fence: 'ruby' }, php: { logo: 'php', fence: 'php' }, dart: { logo: 'dart', fence: 'dart' }, bash: { logo: 'gnubash', fence: 'bash' },
};
const SAMPLE_LANG = { java: 'java', python: 'python3', sql: 'mysql', pandas: 'pythondata', cpp: 'cpp', c: 'c', javascript: 'javascript',
  typescript: 'typescript', csharp: 'csharp', go: 'golang', kotlin: 'kotlin', rust: 'rust', swift: 'swift', scala: 'scala', ruby: 'ruby', php: 'php', dart: 'dart', bash: 'bash' };

// Comment block for the header example, in the language's own comment style.
function sampleHeader(ext) {
  const lines = ['1. Two Sum', 'Difficulty: Easy', 'Topics: Array, Hash Table', 'Problem: https://leetcode.com/problems/two-sum/', 'Accepted: <date> | Runtime: <ms> | Memory: <MB>'];
  if (ext === 'py' || ext === 'rb') return lines.map((l) => `# ${l}`).join('\n');
  if (ext === 'sql') return lines.map((l) => `-- ${l}`).join('\n');
  return '/*\n' + lines.map((l) => ` * ${l}`).join('\n') + '\n */';
}

function bar(n, max, width = 20) {
  const filled = Math.round((n / max) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

function monthYear(date) {
  return date.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

const JAVA_TOOLKIT = `## 🛠️ Java Toolkit

| Area | What I use |
|:-----|:-----------|
| **Collections** | \`HashMap\`, \`HashSet\`, \`ArrayList\`, \`LinkedList\`, \`PriorityQueue\`, \`ArrayDeque\`, \`Stack\` |
| **Techniques** | Two pointers, sliding window, prefix sums, binary search on answer, monotonic stack, backtracking |
| **Graphs & Trees** | DFS, BFS, topological sort, Tarjan's bridges, tree serialisation, recursion on trees |
| **Dynamic Programming** | Memoisation, bottom-up tabulation, space-optimised 1D/2D DP, interval and knapsack DP |
| **Language** | \`StringBuilder\`, \`long\` for overflow safety, comparators and lambdas, custom classes for design problems |

`;

export function buildReadme(index, { owner, repo, leetcodeUser, now = new Date(), language = 'java' }) {
  const isJava = language === 'java';
  const L = (LANGUAGES[language] || LANGUAGES.java).label;
  const Lq = encodeURIComponent(L); // for image URLs
  const look = LOOK[language] || LOOK.java;
  const ext = extFor(SAMPLE_LANG[language] || 'java');
  const title = isJava ? 'Java%20DSA%20Solutions' : `${Lq}%20LeetCode%20Solutions`;
  const d = sortIndex(index);
  const N = d.length;
  const typing = isJava
    ? `Data+Structures+%26+Algorithms+in+Java;${N}+Accepted+Solutions+%7C+Easy+%E2%80%A2+Medium+%E2%80%A2+Hard;Arrays+%E2%80%A2+DP+%E2%80%A2+Graphs+%E2%80%A2+Trees+%E2%80%A2+Binary+Search;Clean%2C+Optimised%2C+Interview-Ready+Code`
    : `${Lq}+Solutions+to+LeetCode+Problems;${N}+Accepted+Solutions+%7C+Easy+%E2%80%A2+Medium+%E2%80%A2+Hard;Clean%2C+Optimised%2C+Interview-Ready+Code`;
  const cnt = { Easy: 0, Medium: 0, Hard: 0 };
  const tags = new Map();
  for (const x of d) {
    cnt[x.difficulty] = (cnt[x.difficulty] || 0) + 1;
    for (const t of x.tags || []) tags.set(t, (tags.get(t) || 0) + 1);
  }
  const topTags = [...tags.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 15);
  const max = topTags.length ? topTags[0][1] : 1;
  const pct = (k) => (N ? `${Math.round((cnt[k] / N) * 100)}%` : '0%');
  const lcUrl = `https://leetcode.com/u/${leetcodeUser}/`;
  const repoUrl = `https://github.com/${owner}/${repo}`;

  const table = (diff) => {
    const rows = ['| # | Problem | Topics | Runtime | Solution |', '|:-:|:--------|:-------|:-------:|:--------:|'];
    for (const x of d) {
      if (x.difficulty !== diff) continue;
      const t = (x.tags || []).slice(0, 3).map((a) => '`' + a + '`').join(' ');
      const label = LANG_LABEL[x.lang] || x.lang || 'Java';
      rows.push(`| ${x.id} | [${x.title}](https://leetcode.com/problems/${x.slug}/) | ${t} | ${x.runtime} | [${label}](${x.file || fileFor(x)}) |`);
    }
    return rows.join('\n');
  };
  const topicRows = topTags.map(([t, n]) => `| ${t} | \`${bar(n, max)}\` | ${n} |`).join('\n');

  return `<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:f89820,100:5382a1&height=200&section=header&text=${title}&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=${N}%20LeetCode%20problems%20solved%20in%20${Lq}&descAlignY=58&descSize=18" width="100%" alt="${isJava ? 'Java DSA Solutions' : `${L} LeetCode Solutions`}"/>

<a href="${repoUrl}">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=3000&pause=800&color=F89820&center=true&vCenter=true&width=640&lines=${typing}" alt="Typing SVG"/>
</a>

<br/>

<img src="https://img.shields.io/badge/Language-${Lq}-f89820?style=for-the-badge&logo=${look.logo}&logoColor=white" alt="${L}"/>
<img src="https://img.shields.io/badge/Solved-${N}-2ea44f?style=for-the-badge&logo=leetcode&logoColor=white" alt="Solved"/>
<img src="https://img.shields.io/badge/Easy-${cnt.Easy}-00b8a3?style=for-the-badge" alt="Easy"/>
<img src="https://img.shields.io/badge/Medium-${cnt.Medium}-ffc01e?style=for-the-badge" alt="Medium"/>
<img src="https://img.shields.io/badge/Hard-${cnt.Hard}-ff375f?style=for-the-badge" alt="Hard"/>

<a href="${lcUrl}"><img src="https://img.shields.io/badge/LeetCode-${leetcodeUser}-FFA116?style=flat-square&logo=leetcode&logoColor=black" alt="LeetCode profile"/></a>
<img src="https://img.shields.io/github/last-commit/${owner}/${repo}?style=flat-square&color=5382a1" alt="Last commit"/>
<img src="https://img.shields.io/github/repo-size/${owner}/${repo}?style=flat-square&color=5382a1" alt="Repo size"/>
<img src="https://img.shields.io/github/stars/${owner}/${repo}?style=flat-square&color=f89820" alt="Stars"/>

</div>

---

## 📌 About

A curated collection of my **accepted ${L} solutions** to LeetCode problems, written while preparing for technical interviews and strengthening my problem-solving fundamentals. Every solution was submitted and accepted on LeetCode, and each file records the problem link, topics, and the runtime and memory of the accepted submission.

> **Goal:** write code that is correct, efficient and readable, choosing the right data structure first and optimising time and space complexity second.

## 📊 LeetCode Stats

<div align="center">

<a href="${lcUrl}">
  <img src="https://leetcard.jacoblin.cool/${leetcodeUser}?theme=dark&font=Fira%20Code&ext=heatmap&border=0&radius=12" alt="LeetCode stats for ${leetcodeUser}" width="520"/>
</a>

| Difficulty | Solved | Share |
|:----------:|:------:|:-----:|
| 🟢 **Easy**   | ${cnt.Easy}   | ${pct('Easy')} |
| 🟡 **Medium** | ${cnt.Medium} | ${pct('Medium')} |
| 🔴 **Hard**   | ${cnt.Hard}   | ${pct('Hard')} |
| **Total**     | **${N}** | 100% |

</div>

${topicRows ? `## 🧠 Topics Covered

| Topic | Coverage | Problems |
|:------|:---------|:--------:|
${topicRows}

` : ''}${isJava ? JAVA_TOOLKIT : ''}## 📁 Repository Structure

\`\`\`text
${repo}/
├── Easy/
│   └── 0001-two-sum/
│       └── Solution.${ext}
├── Medium/
│   └── 0003-longest-substring-without-repeating-characters/
│       └── Solution.${ext}
├── Hard/
│   └── 0004-median-of-two-sorted-arrays/
│       └── Solution.${ext}
├── data/
│   └── index.json        # metadata used to build this README
└── README.md
\`\`\`

Each \`Solution.${ext}\` starts with a header like this:

\`\`\`${look.fence}
${sampleHeader(ext)}
\`\`\`

New accepted solutions are committed here automatically as soon as they pass on LeetCode.

## 🚀 Usage

\`\`\`bash
git clone ${repoUrl}.git
cd ${repo}
\`\`\`

Browse by difficulty, or use the index below to jump straight to a problem. Each solution can be pasted directly into the LeetCode editor.

## 📚 Problem Index

<details>
<summary><b>🟢 Easy (${cnt.Easy})</b></summary>

${table('Easy')}

</details>

<details>
<summary><b>🟡 Medium (${cnt.Medium})</b></summary>

${table('Medium')}

</details>

<details>
<summary><b>🔴 Hard (${cnt.Hard})</b></summary>

${table('Hard')}

</details>

## 🤝 Connect

<div align="center">

<a href="${lcUrl}"><img src="https://img.shields.io/badge/LeetCode-FFA116?style=for-the-badge&logo=leetcode&logoColor=black" alt="LeetCode"/></a>
<a href="https://github.com/${owner}"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/></a>

If you find this repository useful, consider giving it a ⭐

<sub>Last updated: ${monthYear(now)}</sub>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:5382a1,100:f89820&height=120&section=footer" width="100%" alt=""/>

</div>
`;
}
