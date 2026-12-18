# ENT Scoring Tools

Lightweight, mobile-first clinical reference calculators hosted on GitHub Pages. Open a questionnaire, enter each response, then copy a score, summary or itemised report. Direct links use hashes (e.g. `#nose`, `#edtq7`). Favourites, recent tool names and copy format are stored locally; answers are held only in memory, and reset when leaving/reopening a questionnaire.

Mobile uses a scrollable content region and a separate in-flow results bar, not a floating overlay. On wider screens the library and results sit beside the assessment. The app follows the system colour scheme, and a manifest/service worker provide installable/offline app support after a successful online visit on a supporting HTTPS browser. No patient identifiers, account, analytics or backend.

## Scoring and sources

- **NOSE**: five items (0–4); sum × 5. Zero is a distinct result; severity bands follow Lipan & Most, 2013 ([DOI](https://doi.org/10.1001/jamafacial.2013.344)).
- **Epworth**: eight items (0–3); sum (0–24). Interpretation follows [Asthma + Lung UK](https://www.asthmaandlung.org.uk/conditions/obstructive-sleep-apnoea-osa/epworth-sleepiness-scale).
- **STOP-Bang**: eight yes/no items, adult updated screening criteria (including sex-specific neck circumference and the high-risk combined STOP criteria). [Official scoring sheet](https://www.stopbang.ca/translation/pdf/caeng.pdf).
- **ETDQ-7**: seven 1–7 responses, total and mean. Corrected the former item set (ear symptoms during colds/sinusitis instead of dizziness); short descriptors prompt entry from the official form. Total 15 or higher exceeds the original 14.5 validation cut-off. [McCoul et al., 2012](https://doi.org/10.1002/lary.23223). A symptom score alone is not diagnostic.

## Licensing and clinical use

The software does not confer rights to any clinical instrument. Existing instrument content and newly corrected item descriptors must be reviewed against official forms and any applicable digital-use permissions before clinical deployment. This is a personal reference tool, not a formally validated clinical device, and scores should be checked before clinical decisions.

## Development

No build step or dependencies. Run `python -m http.server 8000` then open localhost:8000 for local development. Run `node --test tests/scores.test.js` for arithmetic, boundary and missing-data checks. The shared scoring module is `scores.js`; UI and persistence are in `script.js`. Browser acceptance checks before merging: all four calculators on phone and desktop, last item reachable above results, resize/rotate, copy formats, reset, dark mode, and offline launch. Actual iOS Safari installation/rendering still requires device testing.

Software is described as MIT licensed by the original repository README; third-party instrument rights are separate.
