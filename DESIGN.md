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
