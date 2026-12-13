# Design direction (v3 plan)

Goal: the app must feel Estonian, and every animation must *show the grammar rule*, not decorate it.

## Estonian motifs
- Flag colors: sinine blue `#0072ce`, must black, valge white.
- Rukkilill (cornflower, national flower) blue `#3b5bdb`-ish as the second blue.
- Suitsupääsuke (barn swallow, national bird): the mascot, name "Pääsu".
- Folk stripes (Muhu / Kihnu skirt stripes) as progress bars and dividers.
- Birch and bog (raba) landscape for backgrounds of the map view.
- The letter **õ**: the most Estonian letter.

## Icon
A big white **õ** on flag blue. The tilde is drawn as a flying swallow (coral or black).
Small sizes: only the õ shape must stay readable. Maskable version keeps 20% padding.

## Color = grammar role (same everywhere)
| Role | Color |
|---|---|
| stem | white tile, dark text |
| genitive "key" form | gold tile + key mark |
| case suffix | coral |
| verb suffix | cornflower |
| Turkish meaning | grey, suffix part in coral |

## Animations that teach
1. **Case space (main feature).** A house (maja) and a table (laud). The user drags Pääsu: into the house -> `majja/majasse`, inside -> `majas`, out -> `majast`, onto the roof -> `majale`, etc. The word changes live. Rule learned by moving.
2. **Genitive key.** The stem turns into a key; doors labeled -s, -st, -ga open only with the key form.
3. **Consonant gradation.** Letters squeeze like a spring: `kk -> k`, `k -> g`, `t -> d`; strong and weak forms side by side.
4. **Partitive.** A whole loaf vs a slice: total object vs partitive.
5. **Verb machine.** Gears; the person card goes in, the suffix comes out (-n, -d, -b, -me, -te, -vad). Negative: the gear stops, all persons get `ei` + stem.
6. **Three length degrees (välde).** Sound bars of three lengths: `sada / saada / saada` style contrast, with audio.
7. **Etymology tree.** A birch: roots are source languages (Finnic, German, Russian, Swedish), leaves are Estonian words.

## Order of work
1. New icon (õ + swallow).
2. Case space interactive (weeks 1 and 2).
3. Grammar color system in CSS.
4. Other animations, one per new week of content.

## Turkish mirror principle (user request, 2026-12-14)
The user must say "wow, is it really like this?". So every scene compares with Turkish:
- Same idea, same slot: `maja-s` = `ev-de`, `mul on` = `bende var`, `kaks raamatut` = `iki kitap` (singular after numbers), `söö-mata` = `ye-meden`, `-vat` = `-miş`, postpositions `maja ees` = `evin önünde`.
- Show the two words as parallel tile rows, Estonian on top, Turkish below, suffixes aligned and in the same color. Animate them snapping at the same moment.
- Where Estonian differs from Turkish, say it plainly ("Türkçede yok!") with its own color.
- Every lesson ends with sentence building: the user makes 1-2 real sentences from tiles (subject + verb + case word), so grammar turns into speaking.
- Etymology and structure shown as "math": formulas like `genitiv + s = içinde`, `-s + t = -st`, with strong, short animations.

## Turkish bridge cards ("Türkçede de var!")
A special card type, shown whenever Turkish shares something with Estonian. Three kinds:
1. **Same rule:** case suffixes, singular after numbers, `mul on` = `bende var`, no gender, no articles, `-mata` = `-meden`, `-vat` = `-miş`, postpositions.
2. **Same suffix idea:** `-ja` = `-ci` (`õpetaja` = teacher), `-mine` = `-me/-ma` (`lugemine` = `okuma`), `-tu` = `-siz` (`töötu` = `işsiz`), `-lik` sounds like `-lik` but makes adjectives (`sõbralik` = friendly): say "same sound, other job".
3. **Same word, same history:** words that went from Turkish into Estonian (via German, Russian or French): `kohv` < `kahve`, `jogurt` < `yoğurt`, `kiosk` < `köşk`, `diivan` < `divan`, `tulp` < `tülbent`. Shared roots: `suhkur` / `şeker` (Persian shakar), `tomat` / `domates`, `pank` / `banka`, `kino` / `sinema` (Greek kinema). Fun contrast: `tee` and `çay` both come from Chinese, by sea and by land.
Etymology claims must be the commonly cited ones; mark uncertain ones or leave them out.

## Content bank: "wow" facts (check each before use)
- **Compound words as math:** `elukutse` = `elu` (life) + `kutse` (calling) = profession. `abielu` = `abi` (help) + `elu` (life) = marriage; `abielus` = "in marriage" = married (the `-s` case!). `raamatukogu` = book + collection = library.
- **Time words, same logic as Turkish:** `tulevik` (future) from `tulema` (to come) = "the coming", like Turkish `gelecek` from `gel-`. `minevik` (past) from `minema` (to go) = "the gone", like `geçmiş` from `geç-`. `olevik` (present) from `olema` (to be).
- **Tense formula, same order as Turkish:** stem + tense + person: `ela-si-n` = `yaşa-dı-m`. Same person endings as present; only `ta` loses `-b` (`ta elas`).
- **No future tense:** Estonian uses the present, like Turkish "yarın gidiyorum": `Homme ma lähen.`
- **False friends (say clearly: sound alike, no proven link):** `küünal` (candle, from Latin candela via Germanic) vs Old Turkic `kün` (sun, day): both about light, different roots. `kolima` (to move house) / `kola` (junk) vs Turkish `koli` (parcel, from Italian colli): coincidence as far as known.

## UX test plan (run in a fresh session)
Start one review agent with this brief:
- Serve the app (`python3 -m http.server`), open it in headless Chrome at 390x844 and 1280x800.
- Go through week 1 day 1 to day 7 and the review day: every step, every build task, right and wrong answers.
- Report with screenshots: confusing text, too small targets, layout breaks, missing feedback, slow or distracting animation, places where the Turkish comparison is missing or weak.
- Output: a ranked list of fixes (must / should / nice), each with the screen and a concrete change.
Then fix the "must" items, then build DESIGN items 1-2.
