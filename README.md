# Mia by Tanishq · Web PLP prototype

Prototype of the revamped product listing page (desktop, laptop, tablet, mobile) with an edge-case explorer for the team and developers.

- **Explorer** (`prototype/index.html`, the site root on Netlify): pick a module from the pill tabs, switch device, toggle context (logged in, slow network, API failures…), open any edge case with its dev notes. **Reset** clears everything; **Copy link** shares the exact state.
- **Site only** (`prototype/site.html`): the responsive PLP on its own.
- **Bag** (`prototype/bag.html`): opened from View bag / the bag icon (items, making-charges offer, payment details); stays in sync with the PLP tab. Add to bag itself keeps the shopper on the PLP.
- **Section breakers** (`prototype/breakers.html`): every section breaker and eSpot size rendered at real device widths, the placement rules, a sizes × columns table, a live simulator and the CMS config schema. Placement engine: `prototype/layout.js`.

No build step: plain HTML, CSS and JS. To run locally:

```sh
cd prototype && python3 -m http.server 8765
# open http://localhost:8765
```

## Deploy (Netlify)
`netlify.toml` publishes the `prototype` folder with no build command, and sends `noindex` so the prototype stays out of search results.

## Docs
- [PLP-Features-and-Edge-Cases.md](PLP-Features-and-Edge-Cases.md): every module, its rules and all scenarios (generated from the explorer)
- [PLP-Revamp-Analysis.md](PLP-Revamp-Analysis.md): analysis, decisions, merchandising layer
- [PLP-Filter-Usage-Analysis.md](PLP-Filter-Usage-Analysis.md): GA filter usage and how filters are presented
- [PLP-Loading-Pattern-Research.md](PLP-Loading-Pattern-Research.md) and [PLP-Loading-Dev-Spec.md](PLP-Loading-Dev-Spec.md): load more / pagination

Product, filter and store data are samples or snapshots of miabytanishq.com; eSpot and trust copy is placeholder pending marketing and legal sign-off.
- **Category pages**: Earrings, Rings, Bracelets & Bangles (Bracelets, Bangles), Necklaces & Pendants (Necklaces, Pendants), Mangalsutra, Silver Jewellery, Collections, Gifting, All Jewellery, Coins, Gift Cards. Live data for the newer pages (filters, designs, real size → weight → price variants, size guides): `prototype/pages-data.js`, `prototype/sizeguides.js`. Open any page with `site.html?cat=<key>` or the explorer’s *Category pages* module.
- **SFBM configurations** (`prototype/config.html`, `PLP-SFBM-Configurations.md`): everything the brand team can change in Business Manager after go-live.
