# ROOTS

One website for all ROOTS tools: https://waqi786.github.io/ALL_TOOLS/

ROOTS (Ratings Over Organized Topic Sentences) turns a conference into a tree of research topics, from broad areas down to single papers.

| Tool | What it shows | Folder |
|---|---|---|
| ROOTS · NeurIPS 2025 | Topics and review scores of 5,286 papers | `tools/neurips-2025/` |
| ROOTS · NeurIPS 2021-2025 | How topics moved over five years, 17,842 papers (tree explorer + topic flow chart) | `tools/shift/` |
| ROOTS · ICLR 2027 | Scores, decisions, rebuttals and criticism of 40,768 papers | `tools/iclr-2027/` |

## Add a tool

1. Put its HTML in a new folder, for example `tools/acl-2027/index.html`.
2. Add a 960 x 640 picture to `assets/previews/`.
3. Copy one entry in `tools.js` and change the text. The card, tool page, questionnaire and comments appear by themselves.

## Questionnaire and comments

- Questionnaire: paste the full Google Forms link (ending in `/viewform`) in `tools.js`. Answers go to your Google Form.
- Comments: each one is an issue in this repository. Reply to it on GitHub, or close it to take it off the website.

## Run it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000.
