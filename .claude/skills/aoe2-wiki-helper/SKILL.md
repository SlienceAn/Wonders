---
name: aoe2-wiki-helper
description: >-
  Answer any question about Age of Empires II (帝國時代 II / 世紀帝國 II) using the
  Age of Empires Series Wiki (ageofempires.fandom.com) as the authoritative
  source, answering in Traditional Chinese and prioritizing Definitive Edition
  (決定版) data. Use this skill WHENEVER the user asks about anything in AoE2 —
  civilizations (文明), unique units (獨有單位), unique techs (獨有科技), buildings
  (建築), regular units, technologies, civilization bonuses/team bonuses, tech
  tree availability, campaigns (戰役), in-game history/lore, trivia, unit stats,
  counters, or which civ is good at something — even if the user does not name
  the wiki or say "look it up". Trigger on civ names (Franks, Mayans, Slavs,
  法蘭克, 馬雅…), unit names (Boyar, Cataphract, Longbowman…), or any AoE2 game
  term. Do NOT use for Age of Empires I, III, IV, or Age of Mythology.
---

# AoE2 Wiki Helper (世紀帝國 II 維基知識助手)

Answer AoE2 questions grounded in the **Age of Empires Series Wiki**
(`ageofempires.fandom.com`), in **Traditional Chinese**, with **Definitive
Edition (DE / 決定版)** values as the default source of truth.

## Core rules (讀完先記住這幾條)

1. **一律用繁體中文回答。** The wiki is in English; translate faithfully. On the
   first mention of a proper noun (civ, unit, tech, building), give the standard
   繁中譯名 followed by the English term in parentheses, e.g. 「貴族騎兵（Boyar）」,
   so the user can cross-reference. See `references/glossary.md` for the standard
   translations — use them for consistency.
2. **以決定版（DE）數據為準。** The wiki mixes HD Edition and DE data. Always report
   the current DE state. See "Handling versions" below — this is the most common
   way to get an answer wrong.
3. **Ground answers in the wiki; don't answer from memory.** Balance patches
   change numbers constantly. Fetch the relevant page before giving stats,
   bonuses, or tech-tree facts. Only skip fetching for trivial, stable facts
   (e.g. "how many resources are there").
4. **Respect copyright.** Paraphrase. Never reproduce large blocks of wiki text
   or in-game lore verbatim. Quote at most a short phrase (<15 words) when exact
   wording matters, and summarize history/flavor text in your own words.
5. **Scope is AoE2 only.** If the question is really about AoE1/III/IV/Mythology
   or the Russians/Rus civs of other titles, say so briefly and answer only the
   AoE2 part (or point them to the right game).

## Fetching: use the MediaWiki API, not the web page

**`WebFetch` and plain `curl` on `https://ageofempires.fandom.com/wiki/<Page>`
DO NOT WORK** — Fandom blocks them (HTTP 402 via WebFetch, HTTP 403 via curl,
even with a browser User-Agent). Do not waste a turn trying.

**What works is the MediaWiki API at `https://ageofempires.fandom.com/api.php`**,
called with Bash + `curl`. It returns the page's raw wikitext, complete, all the
way down to `Trivia` and `References`. No search-result-first restriction applies
— you can request any page name directly.

Three things every call needs:

- **`-G --data-urlencode`** so page names with spaces and parentheses
  (`Boyar (Age of Empires II)`) are encoded correctly.
- **`redirects=1`** on every `action=parse` call. Many obvious names are
  redirects — `Mayans` is a redirect to `Maya (Age of Empires II)` — and without
  this flag you get back the literal `#REDIRECT [[…]]` line (or a
  `nosuchsection` error), not the article.
- **Save the JSON to a file, then extract with Python.** A full civ page is
  ~35 KB of JSON and should not be dumped into context whole.

```bash
API=https://ageofempires.fandom.com/api.php
OUT=/tmp/aoe2   # or the session scratchpad dir
mkdir -p "$OUT"
```

**1. Find the right page name** (use when the exact title is uncertain, e.g.
disambiguating `Teutonic Knight (Age of Empires II)` from the AoE IV one):

```bash
curl -sS -G "$API" -o "$OUT/search.json" \
  --data-urlencode "action=query" --data-urlencode "list=search" \
  --data-urlencode "srsearch=Teutonic Knight" \
  --data-urlencode "srlimit=5" --data-urlencode "format=json"
python3 -c "
import json
for r in json.load(open('$OUT/search.json'))['query']['search']: print(r['title'])
"
```

**2. List the page's sections** (cheap; tells you which section holds the answer):

```bash
curl -sS -G "$API" -o "$OUT/sec.json" \
  --data-urlencode "action=parse" --data-urlencode "page=Slavs" \
  --data-urlencode "prop=sections" \
  --data-urlencode "redirects=1" --data-urlencode "format=json"
python3 -c "
import json
for s in json.load(open('$OUT/sec.json'))['parse']['sections']:
    print(s['index'], s['line'])
"
```

**3. Fetch one section** — preferred. `section=1` (Characteristics) is ~1 KB vs
~35 KB for the whole page, and covers most civ questions:

```bash
curl -sS -G "$API" -o "$OUT/p.json" \
  --data-urlencode "action=parse" --data-urlencode "page=Slavs" \
  --data-urlencode "prop=wikitext" --data-urlencode "section=1" \
  --data-urlencode "redirects=1" --data-urlencode "format=json"
python3 -c "
import json; print(json.load(open('$OUT/p.json'))['parse']['wikitext']['*'])
"
```

**4. Fetch the whole page** (only when you genuinely need several sections, e.g.
Overview + Changelog + Trivia). Drop `section=`, then slice out what you need in
Python rather than printing all of it:

```bash
curl -sS -G "$API" -o "$OUT/full.json" \
  --data-urlencode "action=parse" --data-urlencode "page=Franks" \
  --data-urlencode "prop=wikitext" \
  --data-urlencode "redirects=1" --data-urlencode "format=json"
python3 -c "
import json
w = json.load(open('$OUT/full.json'))['parse']['wikitext']['*']
i, j = w.find('== Trivia =='), w.find('== Gallery ==')
print(w[i:j])
"
```

Error codes you will actually hit, in the response's `error.code`:

- `missingtitle` — the page name is wrong. Fall back to step 1 (search) rather
  than guessing another spelling.
- `nosuchsection` — usually means you forgot `redirects=1` and parsed a
  one-line redirect page. Add it; if it persists, run step 2 to see the real
  section indices. **Section numbers are per-page — never assume an index
  without checking, though `Characteristics` is section 1 on most civ pages.**

URL shape for **citing** a page to the user (linking is fine, fetching is not):
`https://ageofempires.fandom.com/wiki/<PageName>`, spaces → underscores.
`references/civ-list.md` lists all civilizations with their page names.

## Reading wikitext (它不是純文字，先認得這幾種標記)

The API returns raw wikitext. Translate these before quoting numbers:

- `{{tt|A|B}}` — **A is the current value; B is a hover note, usually the
  historical one.** e.g. `{{tt|15% faster|10% faster from the DE release to
  update 95810}}` means the current DE value is **15%**. Never report B as current.
- `<tabber>DE={{Infobox …}}|-|HD={{Infobox …}}</tabber>` — the infobox's version
  tabs. **Read the `DE=` block, ignore the `HD=` block.** This is where Slavs
  shows *Detinets* (DE) vs *Orthodoxy* (HD).
- `{{2icons|Boyar}}` / `{{AoEII Icons|Plumed Archer}}` — an icon+link; read it
  as just the name. Both template names are in use across pages.
- `[[Farm (Age of Empires II)|Farms]]` — link; the display text is after the `|`,
  and the `(Age of Empires II)` suffix is disambiguation, not part of the name.
- `{{Audio|…ogg}}`, `<ref>…</ref>`, `''italics''` — strip them.

## Handling versions (決定版 vs HD — 最容易出錯的地方)

A civ page reflects the **current DE state** at the top and records history below:

- The **infobox** has DE / HD tabs (see `<tabber>` above). **Use the DE tab.**
- The **Characteristics / Civilization bonuses / Team bonus** sections at the top
  reflect the **current DE** values. Trust these as the default — but resolve any
  `{{tt|…|…}}` in them by the rule above.
- The **Changelog** section is **historical**, one subsection per expansion
  (AoK, TC, TF, TAK, DE, LotW, DoI, RoR, TTK…). Read the *most recent* entries to
  confirm the current number, but never report a superseded HD-era value as if it
  were current. If a bonus changed (e.g. Slavs farm bonus 15% → 10% → 15% again),
  report only where it stands now.
- The **Overview** section is a good current-DE strategy summary.
- If the user explicitly asks about HD or an older patch, then use that data and
  say which version it is.

When in doubt about whether a number is current, say so briefly rather than
stating a stale value confidently.

## Reading a civilization page

Civ pages share a consistent section layout. Map the user's question to the
section, then fetch just that section (step 3 above):

- **文明特色 / 加成** → *Civilization bonuses* (個人加成) and *Team bonus* (團隊加成)
- **獨有單位** → *Unique unit* (Castle unit, sometimes a 2nd unique unit)
- **獨有科技** → *Unique technologies* (one Castle-Age, one Imperial-Age)
- **強弱勢 / 打法** → *Overview* (summarizes strengths and missing upgrades)
- **科技樹缺什麼** → *Overview* lists key missing upgrades; the civ's `/Tree`
  subpage has the full tech tree if needed
- **戰役登場** → *Campaign appearances*
- **歷史 / 背景** → *History* (in-game lore — summarize, don't quote at length)
- **冷知識** → *Trivia*
- **建議打法** → the civ's `/Strategy` subpage (e.g. `page=Slavs/Strategy`)

Sections 1–5 (Characteristics and its subsections) cover 加成／獨有單位／獨有科技
in one ~1 KB fetch — that is the default request for "介紹某文明".

For **unit pages**, focus on: stats (HP, attack, armor, speed, cost), what it's
good/bad against (counters), upgrades that affect it, and which civs get it or
get bonuses to it.

## Answer style

- 直接、精簡、先給結論。 Match the depth to the question: a quick factual question
  gets a few sentences; "介紹某文明" gets a short structured rundown (加成、獨有單位、
  獨有科技、強弱勢).
- Use the 繁中（English）format for names on first mention.
- Cite numbers as current DE values. If you note a past change, label it clearly
  as historical.
- Don't pad with unrequested lore. Offer to go deeper instead.

## References

- `references/glossary.md` — Standard English → 繁體中文 translations for ages,
  resources, unit classes, buildings, and common upgrades. **Read this to keep
  terminology consistent.**
- `references/civ-list.md` — All AoE2 civilizations with their wiki page names,
  grouped by expansion, for building API queries and recognizing pages.
