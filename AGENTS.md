# Numeracy Pathways

Teacher-facing explorer for the CSF numeracy Learning Outcome Framework (ages 3 to 8). GitHub Pages serves this repo, so treat a push to `main` as a release.

## Check
- `node --test tests/data.test.mjs` (Node 22, no install). Run it after any edit.
- For visible changes, also open both pages at 360px and desktop width and look at each tab. Serve with `python3 -m http.server 8000`.

## What the code does not tell you
- The outcomes come from the CSF workbook, which is not in this repo. Never reword an outcome, change an age band or alter a prerequisite unless Anustup supplies the change. If something looks wrong, report it.
- Each page carries its own copy of the data in `<script id="data">`. A change to an outcome or lesson must be made in both `index.html` and `curriculum.html`.
- `id` is the unique key. `code` is not: one framework code can cover several outcomes (`NUM-SH-01` covers four), and some outcomes have no code yet.
- Each page stays one self-contained file with no build step.
- `ns-` and `np-` localStorage keys hold a teacher's saved place. Do not rename them.
- The repo is public. Do not add names of government officials, funders or partner staff.

## Skills to load first
If your tool has them. Skip any that are missing.
- Any change: `code-desk`.
- Outcomes, prerequisites or age bands: `csf-learning-outcomes`. Daily plan: `csf-early-years`.
- Layout: `unslop`. The network view: `dataviz`.
