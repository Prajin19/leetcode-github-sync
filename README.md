<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:f89820,100:5382a1&height=220&section=header&text=LeetCode%20%E2%86%92%20GitHub%20Sync&fontSize=50&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=Every%20accepted%20solution%2C%20committed%20the%20moment%20it%20passes&descAlignY=58&descSize=18" width="100%" alt="LeetCode → GitHub Sync"/>

<a href="#-quick-start">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=3000&pause=900&color=F89820&center=true&vCenter=true&width=720&lines=Solve+on+LeetCode.+Get+a+GitHub+commit.;One+commit+%E2%80%A2+solution+%2B+index+%2B+README;18+languages+%E2%80%A2+one+repository+each;No+server.+No+tracking.+Just+your+token." alt="Typing animation"/>
</a>

<br/>

<img src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Manifest V3"/>
<img src="https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/GitHub-REST%20API-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub API"/>
<img src="https://img.shields.io/badge/LeetCode-GraphQL-FFA116?style=for-the-badge&logo=leetcode&logoColor=black" alt="LeetCode"/>

<a href="https://github.com/Prajin19/leetcode-github-sync/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/Prajin19/leetcode-github-sync/test.yml?branch=main&style=flat-square&label=tests" alt="Tests"/></a>
<img src="https://img.shields.io/badge/dependencies-0-2ea44f?style=flat-square" alt="Zero dependencies"/>
<img src="https://img.shields.io/github/license/Prajin19/leetcode-github-sync?style=flat-square&color=5382a1" alt="License"/>
<img src="https://img.shields.io/github/last-commit/Prajin19/leetcode-github-sync?style=flat-square&color=5382a1" alt="Last commit"/>
<img src="https://img.shields.io/github/stars/Prajin19/leetcode-github-sync?style=flat-square&color=f89820" alt="Stars"/>

<br/><br/>

<img src="assets/flow.svg" width="100%" alt="Animated flow: an Accepted LeetCode submission passes through the extension and becomes one GitHub commit with the solution, data/index.json and README.md"/>

</div>

---

## 📖 Table of Contents

- [What it does](#-what-it-does)
- [Features](#-features)
- [Quick start](#-quick-start)
- [What lands in your repository](#-what-lands-in-your-repository)
- [How you know it worked](#-how-you-know-it-worked)
- [Supported languages](#-supported-languages)
- [How it works](#%EF%B8%8F-how-it-works)
- [Project structure](#%EF%B8%8F-project-structure)
- [A tour of the code](#-a-tour-of-the-code)
- [Technologies & APIs used](#-technologies--apis-used)
- [Developer tools](#%EF%B8%8F-developer-tools)
- [Tests](#-tests)
- [Privacy & security](#-privacy--security)
- [Troubleshooting](#-troubleshooting)
- [Limitations](#-limitations)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ What it does

**LeetCode → GitHub Sync** is a Chrome extension that watches your LeetCode submissions. When one comes back **Accepted**, it:

1. reads the full submission (code, runtime, memory, problem title, difficulty, topics) using the LeetCode session you are already signed in with,
2. picks the GitHub repository you set for that **language**,
3. makes **one commit** there with the solution file, an updated `data/index.json`, and a freshly generated, animated `README.md` for that repository,
4. tells you it worked with a message on the LeetCode page, a desktop notification and a badge on the toolbar icon.

You don't click anything and you don't copy-paste anything. Your GitHub contribution graph fills up as you practise.

---

## 🚀 Features

| | Feature | Details |
|:-:|:--|:--|
| ⚡ | **Instant, automatic sync** | Pushed the moment LeetCode says *Accepted*. Wrong answers, TLEs and pending checks are ignored. |
| 🗂️ | **One repository per language** | Java → `java-dsa-solutions`, SQL → `sql-solutions`, Python → … Each gets its own README written for its language. |
| 🧾 | **One clean commit per problem** | Solution + index + README in a single atomic commit, e.g. `Add 1. Two Sum (Easy)`. |
| 🛡️ | **Your first solution is kept** | A problem already in the repo is **never overwritten**. Re-submissions are reported but not pushed. |
| 📊 | **README written for you** | Animated header, difficulty badges, LeetCode stats card, topic coverage bars and a collapsible problem index, rebuilt on every commit. |
| 🔁 | **Adopts existing repositories** | Already have solutions but no index? They are scanned from the file tree first, so none drop out of the README. |
| 🧵 | **Race-safe** | Submissions are queued one at a time. If someone else pushes in between, the commit is rebuilt on the new head (up to 3 tries). |
| 🔔 | **Three kinds of confirmation** | In-page toast with a commit link, desktop notification, and a toolbar badge (`✓` `=` `!`). |
| 🔐 | **Private by design** | No backend, no analytics. The token stays in the browser and only goes to `api.github.com`. |
| 🪶 | **Zero dependencies** | Plain ES modules. No bundler, no `node_modules`. Load the folder and it runs. |

---

## ⚡ Quick start

### 1. Get the extension

```bash
git clone https://github.com/Prajin19/leetcode-github-sync.git
```

Or click **Code → Download ZIP** and unzip it.

### 2. Load it in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the `leetcode-github-sync` folder.

The settings page opens on its own the first time.

### 3. Create your solutions repository(ies)

On GitHub, create a repository for each language you want to sync (for example `java-dsa-solutions`). Tick **Add a README file**: the extension needs a branch to commit to, and an empty repository has none.

### 4. Create a GitHub token

1. Open [**GitHub → Settings → Fine-grained tokens → Generate new token**](https://github.com/settings/personal-access-tokens/new).
2. **Repository access:** *Only select repositories*, then pick **every** solutions repository from step 3.
3. **Permissions → Repository permissions → Contents:** **Read and write**.
4. Generate it and copy the token (`github_pat_…`).

> [!TIP]
> A fine-grained token limited to your solutions repositories is the safest choice: even if it leaked, it could not touch any other repository.

### 5. Connect

On the settings page:

| Field | What to enter |
|:--|:--|
| **Language** + **GitHub repository link** + **Branch** | One row per language, e.g. `Java` → `https://github.com/you/java-dsa-solutions` → `main`. Click **+ Add language** for more. |
| **LeetCode username** | Used for the profile links and the stats card in the generated README. |
| **GitHub token** | The token from step 4. |

Click **Save & connect**. The extension checks every repository *and* proves the token can write to it before saving. A green **✓ Connected** banner lists where each language will go.

### 6. Solve a problem 🎉

Submit on [leetcode.com](https://leetcode.com). When it's accepted, the commit shows up in your repository a few seconds later.

---

## 📦 What lands in your repository

Each accepted problem adds one commit:

```text
your-solutions-repo/
├── Easy/
│   └── 0001-two-sum/
│       └── Solution.java          ← your accepted code, with a header
├── Medium/
│   └── 0003-longest-substring-without-repeating-characters/
│       └── Solution.java
├── Hard/
│   └── 0004-median-of-two-sorted-arrays/
│       └── Solution.java
├── data/
│   └── index.json                 ← metadata for every solved problem (no code)
└── README.md                      ← regenerated on every commit
```

**The solution file** starts with a header in the language's own comment style (`/* */`, `#` or `--`):

```java
/*
 * 1. Two Sum
 * Difficulty: Easy
 * Topics: Array, Hash Table
 * Problem: https://leetcode.com/problems/two-sum/
 * Accepted: 2026-12-18 | Runtime: 2 ms | Memory: 44.9 MB
 */

class Solution {
    public int[] twoSum(int[] nums, int target) { ... }
}
```

**The commit message:**

```text
Add 1. Two Sum (Easy)

Runtime: 2 ms | Memory: 44.9 MB
https://leetcode.com/problems/two-sum/
```

**The generated README** includes:

- 🌊 an animated wave header and a typing banner with your solved count,
- 🏷️ badges for language, total solved, Easy / Medium / Hard,
- 📈 a live LeetCode stats card with a heatmap for your username,
- 🧠 a "Topics covered" table with text bar charts for your 15 most-practised topics,
- 📁 the repository layout and a sample header in that language,
- 📚 a collapsible **Problem Index** per difficulty, linking each problem to LeetCode and to its file.

---

## 🔔 How you know it worked

| Where | What you see |
|:--|:--|
| **On the LeetCode page** | A toast in the bottom-right: *Pushing…* → **✓ Pushed to owner/repo** with a *View commit on GitHub →* link, or the exact error. |
| **Desktop notification** | One for every push or failure. Click it to open the commit (or the settings page on errors). |
| **Toolbar badge** | `…` pushing · `✓` committed · `=` already on GitHub, original kept · `!` error. Clears after 15 seconds. |
| **Popup** (click the icon) | Connection status, where each language goes, an on/off switch, and your last 25 syncs with commit links. |

---

## 🌐 Supported languages

Each choice maps LeetCode's language names to one repository and file extension:

| Choice | LeetCode languages | File |
|:--|:--|:-:|
| Java | `java` | `.java` |
| Python | `python3`, `python` | `.py` |
| SQL | `mysql`, `mssql`, `oraclesql`, `postgresql` | `.sql` |
| Pandas | `pythondata` | `.txt` |
| C++ / C | `cpp` / `c` | `.cpp` / `.c` |
| JavaScript / TypeScript | `javascript` / `typescript` | `.js` / `.ts` |
| C# | `csharp` | `.cs` |
| Go | `golang` | `.go` |
| Kotlin / Rust / Swift / Scala | `kotlin` / `rust` / `swift` / `scala` | `.kt` / `.rs` / `.swift` / `.scala` |
| Ruby / PHP / Dart | `ruby` / `php` / `dart` | `.rb` / `.php` / `.dart` |
| Bash | `bash` | `.txt` |

Submissions in a language you haven't set up are skipped quietly.

---

## ⚙️ How it works

```mermaid
sequenceDiagram
    autonumber
    actor You
    participant LC as leetcode.com
    participant Hook as hook.js<br/>(page world)
    participant CS as content.js<br/>(isolated world)
    participant BG as background.js<br/>(service worker)
    participant GH as api.github.com

    You->>LC: Submit solution
    LC-->>Hook: /submissions/detail/{id}/check/ → "Accepted"
    Hook->>CS: window.postMessage({ submissionId })
    CS->>LC: POST /graphql/ submissionDetails (your session)
    LC-->>CS: code, runtime, memory, title, difficulty, topics
    CS->>BG: chrome.runtime.sendMessage("lgs-accepted")
    BG->>BG: pick repository for this language, queue
    BG->>GH: GET ref → commit → data/index.json
    alt problem already in repository
        BG-->>CS: toast "Already on GitHub, original kept"
    else new problem
        BG->>GH: POST tree (solution + index + README)
        BG->>GH: POST commit, PATCH ref (fast-forward only)
        BG-->>CS: toast "✓ Pushed" + commit link
        BG-->>You: desktop notification + ✓ badge
    end
```

### Step by step

**1. Spotting an accepted submission (`src/hook.js`).**
Chrome content scripts normally run in an *isolated world* and can't see the page's own `fetch` calls. `hook.js` is registered with `"world": "MAIN"` and `run_at: "document_start"`, so it runs inside LeetCode's own JavaScript before the app loads. It wraps `window.fetch` and `XMLHttpRequest.prototype.open`, and for any request matching `/submissions/detail/<id>/check/` (or the newer `/v2/check/`) it reads a **clone** of the response. When `state` is `SUCCESS` and the result is `Accepted` (`status_code` 10), it posts the submission id to the window, once per id. Every wrapper is inside `try/catch`, so the page is never broken.

**2. Loading the full submission (`src/content.js`).**
The isolated content script listens for that message, accepting it only from the same window and origin. It calls LeetCode's GraphQL endpoint (`/graphql/`, query `submissionDetails`) with `credentials: 'include'`, so it uses your normal login and needs no LeetCode password or cookie handling of its own. LeetCode can take a moment to make the details available, so it retries up to 4 times with a growing delay (1.5 s, 3 s, 4.5 s …). It checks `statusCode === 10` again and sends the cleaned-up submission to the service worker.

**3. Choosing where it goes (`src/lib/routes.js` + `src/background.js`).**
The worker loads your settings from `chrome.storage.local`, maps LeetCode's language name to a language choice (`mysql` → `sql`) and finds that language's route `{ owner, repo, branch }`. Submissions are added to a **promise queue** so two quick accepts never race, and a `Set` of seen submission ids stops duplicates.

**4. Committing (`src/lib/github.js`).**
Instead of the simple *Contents* API (one commit per file), it uses GitHub's lower-level **Git Data API** to make a single commit with three files:

| # | Call | Why |
|:-:|:--|:--|
| 1 | `GET /git/ref/heads/{branch}` | Current head commit |
| 2 | `GET /git/commits/{sha}` | Its tree |
| 3 | `GET /contents/data/index.json` (raw) | Which problems are already there |
| 3b | `GET /git/trees/{sha}?recursive=1` | *Only if there is no index yet:* build it from existing solution files |
| 4 | `GET /contents/{solution path}` | Second check that the file doesn't already exist |
| 5 | `POST /git/trees` | New tree on top of `base_tree` with solution, index and README |
| 6 | `POST /git/commits` | Commit with that tree and the head as parent |
| 7 | `PATCH /git/refs/heads/{branch}` with `force: false` | Move the branch, fast-forward only |

If step 7 fails with **422** (someone pushed in between), the whole thing runs again on the new head, up to 3 attempts. Nothing is ever force-pushed.

**5. Writing the README (`src/lib/readme.js`).**
`buildReadme()` turns the sorted index into the repository's README: counts per difficulty, percentage shares, the top 15 topics with `█░` bars scaled to the most common one, a table per difficulty, and the badges and cards for that language and username.

**6. Telling you (`src/background.js` → `src/content.js`).**
The worker records the result (last 25 kept), sets the badge, shows a desktop notification, and sends a `lgs-toast` message back to the tab the submission came from. The toast is drawn inside a **Shadow DOM** so LeetCode's CSS can't change it.

---

## 🗂️ Project structure

```text
leetcode-github-sync/
├── manifest.json            # MV3 manifest: permissions, content scripts, worker, popup, options
├── package.json             # npm scripts (test, icons, readme); no dependencies
├── icons/                   # 16/32/48/128 px PNGs, generated by tools/make-icons.mjs
├── assets/
│   └── flow.svg             # animated diagram used in this README
├── src/
│   ├── hook.js              # MAIN world: wraps fetch/XHR, spots "Accepted"
│   ├── content.js           # isolated world: GraphQL lookup + in-page toast
│   ├── background.js        # service worker: queue, routing, badge, notifications, history
│   ├── popup.html / .js     # toolbar popup: status, on/off, recent syncs
│   ├── options.html / .js   # settings: languages → repos, username, token, Save & connect
│   ├── ui.css               # shared styles for popup and settings
│   └── lib/
│       ├── github.js        # GitHub client, access check, single-commit sync
│       ├── format.js        # paths, file names, headers, index entries, parsing old files
│       ├── readme.js        # README generator for solution repositories
│       └── routes.js        # language table, repo link parsing, routing
├── tests/
│   ├── sync.test.mjs        # sync logic against an in-memory fake GitHub + hook.js in a VM
│   └── routes.test.mjs      # language routing, link parsing, SQL repos, legacy settings
└── tools/
    ├── build-readme.mjs     # rebuild a local clone's README from data/index.json
    ├── rebuild-index.mjs    # rebuild a remote repo's index + README from its files
    └── make-icons.mjs       # draw the icons as PNGs with no image library
```

---

## 🔬 A tour of the code

<details>
<summary><b><code>manifest.json</code>: what the extension is allowed to do</b></summary>

<br/>

| Key | Value | Purpose |
|:--|:--|:--|
| `manifest_version` | `3` | Current Chrome extension platform |
| `permissions` | `storage`, `notifications` | Save settings and history; show desktop notifications |
| `host_permissions` | `https://leetcode.com/*`, `https://api.github.com/*` | The only two sites it talks to |
| `background.service_worker` | `src/background.js`, `type: module` | Event-driven worker that can `import` the `lib/` modules |
| `content_scripts[0]` | `hook.js`, `world: MAIN`, `document_start` | Runs in the page itself to see network responses |
| `content_scripts[1]` | `content.js`, `document_start` | Isolated script with access to `chrome.runtime` |
| `action` | `src/popup.html` | Toolbar popup |
| `options_page` | `src/options.html` | Settings page, opened on install |

</details>

<details>
<summary><b><code>src/hook.js</code>: network observer in the page</b></summary>

<br/>

- Guards against running twice with `window.__lgsHooked`.
- `CHECK_RE = /\/submissions\/detail\/(\d+)\/(?:v\d+\/)?check\/?/` matches the old and new check endpoints.
- **fetch:** calls the original, then `res.clone().json()` so LeetCode still gets an unread body.
- **XHR:** adds a `load` listener in `open()` for matching URLs and reads `response` or `responseText`.
- Ignores anything still judging (`state !== 'SUCCESS'`) and anything not Accepted.
- Keeps a `Set` of reported ids and posts `{ source: 'lgs-hook', type: 'accepted', submissionId }` to `location.origin` only.

</details>

<details>
<summary><b><code>src/content.js</code>: submission details and the toast</b></summary>

<br/>

- `fetchSubmission(id)`: GraphQL `submissionDetails` → `runtimeDisplay`, `memoryDisplay`, `timestamp`, `statusCode`, `code`, `lang.name`, and `question { questionFrontendId title titleSlug difficulty topicTags }`. 4 attempts with linear back-off.
- Checks `event.source === window` and `event.origin === location.origin` before trusting a message.
- Sends `lgs-accepted` (or `lgs-error`) to the worker.
- `showToast()` builds the toast inside its own Shadow DOM, away from LeetCode's styles: four styles (`ok`, `err`, `warn`, `busy`), `role="status"` for screen readers, a close button, auto-hide after 8 s (success) or 15 s (errors). Text goes in through `textContent`, never `innerHTML`.

</details>

<details>
<summary><b><code>src/background.js</code>: the coordinator</b></summary>

<br/>

- `getSettings()` merges stored values over defaults.
- `handleAccepted()` decides: language not synced → silent; sync off → warn toast; not set up → error everywhere; otherwise push.
- `queue = queue.then(...)` runs syncs one after another.
- `record()` keeps the last 25 results in `chrome.storage.local.history` for the popup.
- `badge()` sets the toolbar text and colour and clears it after 15 s.
- `notify()` remembers which URL each notification should open; `onClicked` opens it.
- `onInstalled` opens the settings page on first install.

</details>

<details>
<summary><b><code>src/lib/github.js</code>: GitHub client and sync</b></summary>

<br/>

- `makeClient()`: a small `fetch` wrapper with `Authorization: Bearer`, `X-GitHub-Api-Version: 2022-11-28` and `cache: 'no-store'`. A `GET` 404 returns `null` instead of throwing. Common errors are rewritten into plain advice: a token missing the repository, or an empty repository. Takes a `fetchImpl`, so tests can pass a fake GitHub.
- `checkAccess()`: reads the repository, checks `permissions.push`, then **proves** write access by creating an empty, unreferenced blob. A public repository can be *read* with any token, so reading alone would not prove anything.
- `indexFromExistingFiles()`: lists the tree recursively and parses every `Easy|Medium|Hard/<id>-<slug>[/Solution].<ext>` file.
- `syncSubmission()`: the single-commit flow with the "never overwrite" checks and the 422 retry loop described above.

</details>

<details>
<summary><b><code>src/lib/format.js</code>: one place for file formats</b></summary>

<br/>

Shared by the extension and the Node tools, so files always look the same.

- `extFor(lang)`: LeetCode language → extension (unknown ones become `.txt`).
- `padId()`, `folderFor()`, `fileFor()`: `Easy/0001-two-sum/Solution.java`.
- `solutionSource()`: header in the right comment style + code with Windows line endings and blank edges trimmed.
- `indexEntry()`: what goes in `data/index.json` (no code). `sortIndex()`: numeric order.
- `entryFromFile()`: reads the header back out of an existing file (title, difficulty, topics, date, runtime, memory). It falls back to a title made from the slug.

</details>

<details>
<summary><b><code>src/lib/routes.js</code>: languages and repositories</b></summary>

<br/>

- `LANGUAGES`: 18 choices, each with a label and the LeetCode names it covers.
- `langKeyFor('mysql')` → `'sql'`.
- `parseRepo()` accepts `https://github.com/o/r`, `github.com/o/r.git` or `o/r`.
- `getRoutes()` upgrades settings from the older single-repository version, so nobody has to set it up again.
- `routeFor(routes, lang)` → the route, or `null` if that language isn't synced.

</details>

<details>
<summary><b><code>src/options.*</code> and <code>src/popup.*</code>: the UI</b></summary>

<br/>

- **Settings:** dynamic rows (language select + repo link + branch + remove), validation with clear messages (missing language, bad link, duplicate language), a banner for every state (unsaved, connecting, connected, failed). **Nothing is saved unless every repository passes `checkAccess()`.** The on/off switch takes effect at once.
- **Popup:** reacts to `chrome.storage.onChanged`, so it updates live while open. It shows the status, links to each repository, and history with commit links.
- Every element is built with `createElement` + `textContent`: no `innerHTML`, so a problem title can never inject markup.

</details>

---

## 🧰 Technologies & APIs used

| Area | Used | Where |
|:--|:--|:--|
| **Extension platform** | Chrome Manifest V3, ES-module service worker | `manifest.json`, `background.js` |
| **Chrome APIs** | `chrome.storage.local`, `chrome.runtime` (messages, `openOptionsPage`, `onInstalled`, `getURL`), `chrome.tabs`, `chrome.action` (badge), `chrome.notifications` | `background.js`, `options.js`, `popup.js`, `content.js` |
| **Content script worlds** | `world: "MAIN"` for the hook, isolated world for privileged work, joined by `window.postMessage` | `hook.js`, `content.js` |
| **Network interception** | Wrapping `window.fetch` and `XMLHttpRequest.prototype.open`; `Response.clone()` | `hook.js` |
| **LeetCode** | GraphQL `submissionDetails` (logged-in), public `question.topicTags` (tools only) | `content.js`, `rebuild-index.mjs` |
| **GitHub REST v3** | Git Data API (refs, commits, trees, blobs), Contents API with `application/vnd.github.raw+json`, repository info | `lib/github.js` |
| **Concurrency** | Promise queue, de-duplication `Set`s, fast-forward-only ref update with retry | `background.js`, `lib/github.js` |
| **UI** | Shadow DOM toast, plain HTML/CSS with CSS variables, no framework | `content.js`, `options.*`, `popup.*`, `ui.css` |
| **README widgets** | capsule-render, readme-typing-svg, shields.io, leetcard | `lib/readme.js` |
| **Testing** | `node:test`, `node:assert/strict`, `node:vm`, an in-memory fake GitHub | `tests/` |
| **Tooling** | Node 18+, `node:zlib` (hand-written PNG encoder with CRC32), GitHub Actions CI | `tools/`, `.github/workflows/` |

---

## 🛠️ Developer tools

```bash
npm test          # run all tests
npm run icons     # redraw icons/ (orange-to-blue rounded square with an up arrow)
```

**Rebuild the README of a local clone** of a solutions repository from its `data/index.json`:

```bash
npm run readme -- <path-to-clone> <owner> <repo> [leetcodeUser]
```

**Rebuild a remote repository's index and README** from the solution files in it. Useful when moving an older repository over. It fills in missing topics from LeetCode's public data and makes one commit (`--dry-run` only prints the counts):

```bash
GITHUB_TOKEN=github_pat_... node tools/rebuild-index.mjs <owner> <repo> <language> [leetcodeUser] [--dry-run]
```

After changing extension files, click the ↻ reload icon on the extension's card in `chrome://extensions`, then refresh LeetCode.

---

## 🧪 Tests

```bash
npm test
```

No dependencies to install: the tests use Node's built-in test runner. GitHub is replaced by a **small in-memory GitHub** that understands refs, commits, trees, blobs and raw contents, and `hook.js` runs inside a `node:vm` sandbox with a fake `fetch` and `XMLHttpRequest`.

| What is tested |
|:--|
| A new accepted solution is committed with the file, index and README in **one** commit |
| Re-submitting a solved problem keeps the original, even with different code |
| A solution file that exists without an index entry is also kept |
| The index stays sorted and the README counts every difficulty |
| If someone pushes in between, the sync retries on top of the new head |
| `checkAccess` reports push access, and fails when the token can read but not write |
| `hook.js` reports Accepted checks (old and v2 endpoints) once, and ignores pending or wrong answers |
| LeetCode language names map to the right language choice |
| Repository links are parsed in every common form |
| Settings from the older single-repository version keep working |
| Each submission goes to its own language's repository |
| SQL submissions land as `Solution.sql` with a SQL README |
| A repository with solutions but no `data/index.json` keeps all of them in the README |

The same tests run on every push and pull request via GitHub Actions.

---

## 🔐 Privacy & security

- **No server.** Nothing goes anywhere except `leetcode.com` (your own session, your own accepted submissions) and `api.github.com` (your token, your repositories).
- **The token stays in this browser.** It is kept in `chrome.storage.local`, is never synced to your Google account, and is only sent in the `Authorization` header to `api.github.com`.
- **Minimal permissions.** `storage` and `notifications`, plus host access to exactly two sites.
- **No force pushes.** Ref updates are always `force: false`.
- **Your history is safe.** Existing solutions are never overwritten or deleted.
- **No markup injection.** All UI text is set with `textContent`, and page messages are checked for source and origin.
- **Least-privilege tokens.** Use a fine-grained token limited to your solutions repositories with *Contents: Read and write* only.

---

## 🩺 Troubleshooting

| Message | Fix |
|:--|:--|
| *Not set up yet: open the extension settings…* | Add a language row and token, then click **Save & connect**. |
| *Repository owner/repo not found, or the token cannot see it.* | Check the link, and add the repository to the token's **Repository access**. |
| *The token cannot write to owner/repo…* | Edit the token on GitHub: add the repository and set **Contents** to **Read and write**. |
| *owner/repo is empty. Add a README to it on GitHub first…* | Create any first commit (e.g. a README) so the branch exists. |
| *Branch "main" not found…* | Use the repository's real default branch (e.g. `master`) in the Branch field. |
| *Could not load submission … from LeetCode* | You may be signed out, or LeetCode was slow. Sign in again and resubmit. |
| Nothing happens at all | Is the toolbar switch **On**? Is the submission's language listed in settings? Reload the extension and refresh LeetCode. |
| `=` badge / *Already on GitHub* | Working as intended: that problem was already pushed and the first solution is kept. |

---

## 🚧 Limitations

- Works on **leetcode.com** (not leetcode.cn).
- Built for **Chrome**. Other Chromium browsers that support MV3 and `world: "MAIN"` content scripts (Chrome 111+, Edge, Brave) should work but aren't tested.
- Not published on the Chrome Web Store yet: install it with **Load unpacked**.
- Only the **first** accepted solution of each problem per language is stored. To replace one, delete its folder and its entry in `data/index.json`, then submit again.
- LeetCode's internal endpoints aren't a public API and may change. The hook already handles the old and `v2` check URLs.

---

## 🤝 Contributing

Issues and pull requests are welcome.

1. Fork the repository and create a branch: `git checkout -b feature/my-change`
2. Make your change and run `npm test`.
3. Load the folder unpacked and try a real submission.
4. Open a pull request describing what changed and why.

Ideas: Firefox support, leetcode.cn, choosing to keep the latest solution instead of the first, a Chrome Web Store release.

---

## 📄 License

Released under the [MIT License](LICENSE). Use it, fork it, build on it.

<div align="center">

<br/>

**If this saves you some copy-pasting, consider giving it a ⭐**

<a href="https://github.com/Prajin19"><img src="https://img.shields.io/badge/GitHub-Prajin19-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/></a>
<a href="https://leetcode.com/u/Prajin19/"><img src="https://img.shields.io/badge/LeetCode-Prajin19-FFA116?style=for-the-badge&logo=leetcode&logoColor=black" alt="LeetCode"/></a>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:5382a1,100:f89820&height=120&section=footer" width="100%" alt=""/>

</div>
