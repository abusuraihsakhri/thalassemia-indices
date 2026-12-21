# Thalassemia Indices Calculator

[GitHub Pages application](https://abusuraihsakhri.github.io/thalassemia-indices/)

A browser-based educational calculator for seven CBC indices used in screening microcytosis for patterns associated with beta-thalassemia trait or iron deficiency anaemia. Enter RBC in 10¹²/L, MCV in fL, RDW-CV in percent, MCH in pg and Hb in g/dL. Tap a result to inspect its formula, substituted inputs and higher-precision value.

All calculations run locally in the browser; no patient data are sent to a server. Intended for nonpregnant adults with microcytosis and no recent red-cell transfusion. The index tally is not a probability or validated diagnostic score. Iron studies and haemoglobin analysis may be needed.

## Local use and verification

Open `index.html` in a modern browser. No runtime dependencies or build step are required. Run the regression checks with Node.js:

```sh
node tests/calculations.test.cjs
```

Reference example: RBC 5.5, MCV 65, RDW-CV 14, MCH 20, Hb 11 gives Mentzer 11.82, Sirdah 26.50, Ehsani 10.00, Shine & Lal 845.00, England–Fraser 1.10 and Das Gupta 2.50 (display rounded; classification before rounding).

Formula references: [Diagnostics 2024, Table 1](https://doi.org/10.3390/diagnostics14212353), [Jahangiri et al. 2019, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6901548/), and [Das Gupta et al. 1994](https://pubmed.ncbi.nlm.nih.gov/7851969/). Additional references and teaching cases are available in the application.
