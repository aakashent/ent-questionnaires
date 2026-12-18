# ENT Scoring Tools

Lightweight, mobile-first clinical reference calculators hosted on GitHub Pages. Open a questionnaire, enter each response, then copy a score, summary or itemised report. Direct links use hashes (e.g. `#nose`, `#psq`). Favourites, recent tool names and copy format are stored locally; answers are held only in memory, and reset when leaving/reopening a questionnaire.

Mobile uses a scrollable content region and a separate in-flow results bar, not a floating overlay. On wider screens the library and results sit beside the assessment. The app follows the system colour scheme, and a manifest/service worker provide installable/offline app support after a successful online visit on a supporting HTTPS browser. No patient identifiers, account, analytics or backend.

## Scoring and sources

- **NOSE**: five items (0–4); sum × 5. Zero is a distinct result; severity bands follow Lipan & Most, 2013 ([DOI](https://doi.org/10.1001/jamafacial.2013.344)).
- **Epworth**: eight items (0–3); sum (0–24). Interpretation follows [Asthma + Lung UK](https://www.asthmaandlung.org.uk/conditions/obstructive-sleep-apnoea-osa/epworth-sleepiness-scale).
- **STOP-Bang**: eight yes/no items, adult updated screening criteria (including sex-specific neck circumference and the high-risk combined STOP criteria). [Official scoring sheet](https://www.stopbang.ca/translation/pdf/caeng.pdf).
- **ETDQ-7**: seven 1–7 responses, total and mean. Corrected the former item set (ear symptoms during colds/sinusitis instead of dizziness); short descriptors prompt entry from the official form. Total 15 or higher exceeds the original 14.5 validation cut-off. [McCoul et al., 2012](https://doi.org/10.1002/lary.23223). A symptom score alone is not diagnostic.
- **PSQ-SRBD**: the 22-item sleep-related breathing disorder scale of the Paediatric Sleep Questionnaire; not the entire PSQ. Enter the answers in official form order. Yes = 1; no = 0; unknown/missing excluded from the denominator. The fraction of yes answers amongst valid yes/no answers is reported (three decimals), and positive screening uses the unrounded fraction > 0.33. All 22 responses must be explicitly entered (unknown/missing is an available choice). If all are missing, no score is reported. A sparse set of valid responses warrants caution; screen results cannot diagnose or exclude OSA. [American Thoracic Society scoring summary](https://site.thoracic.org/assemblies/srn/sleep-related-questionnaires/psq); Chervin et al., Sleep Med 2000;1:21–32. [University of Michigan official form/licensing](https://available-inventions.umich.edu/product/sleep-related-breathing-disorder-scale-psq-srbd-scale-from-pediatric-sleep-questionnaire).

## Licensing and clinical use

The PSQ-SRBD questionnaire wording is not included; use an appropriately licensed official form separately. The University of Michigan directs licensing requests to MAPI Research Trust. The software does not confer rights to any clinical instrument. Existing instrument content and newly corrected item descriptors must be reviewed against official forms and any applicable digital-use permissions before clinical deployment. This is a personal reference tool, not a formally validated clinical device, and scores should be checked before clinical decisions.

## Development

No build step or dependencies. Run `python -m http.server 8000` then open localhost:8000 for local development. Run `node --test tests/scores.test.js` for arithmetic, boundary and missing-data checks. The shared scoring module is `scores.js`; UI and persistence are in `script.js`. Browser acceptance checks before merging: all five calculators on phone and desktop, last item reachable above results, resize/rotate, copy formats, reset, dark mode, and offline launch. Actual iOS Safari installation/rendering still requires device testing.

Software is described as MIT licensed by the original repository README; third-party instrument rights are separate.
