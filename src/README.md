# The Player Piano - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    PLAYERPIANO_REPORT=src/content PLAYERPIANO_OUT=. STRICT=1 python3 src/build.py
    PLAYERPIANO_OUT=. python3 src/og.py <source count>

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
Datasets (`*-machines.json`, `*-numbers.json`) (and `*-people.json`) become /machines/, /people/ and /numbers/, each also published as JSON.\nThe hub's spool box lives in `app.js` and `style.css` (`.pp`). Sound starts only after a click.\n`og.py` needs Pillow.\n