# Stripe and PesaRoute: Visual Design Study

Date: 2026-09-06. Scope: comparative research and design documentation only. No UI implementation or new assets are delivered by this study.

## Finding

PesaRoute has borrowed the framework of Stripe's design more successfully than its visual content. Our rails, headings, indigo actions, and borders are recognisable; the sequence of original media that makes the reference feel rich is not yet present consistently. This is an art-direction and content-production gap, not principally a need for more transitions or rounder cards.

The supplied screenshots identify the intended breadth: multicolour artwork, product scenes, contextual photography, video posters, editorial illustrations, maps, and colourful story collections. These are distinct visual jobs, not interchangeable decorations.

## Evidence and limits

- Browsed Stripe Home, Terminal, Billing, Connect, Customers, and Newsroom using live browser screenshots and page content. Locale redirects can change the version served.
- Compared local Home, Learn, Simulate, and Markets visually; inspected Land's live content and image semantics. Reviewed the shared asset registry, lesson implementation, and public assets.
- Opened the running Expo web preview at `http://localhost:8081`, continued anonymously, and inspected Home and Learn at a 390 x 844 viewport. Reviewed native theme and screen source. This is not an Android/iOS device validation; native rendering and video behaviour remain untested.
- The browser sometimes returned blank or partially loaded Stripe media, particularly after scrolling/resizing. The supplied screenshots supplement those observations. They do not prove playback, frame rate, accessibility, or how an effect is implemented.
- No Stripe images, fonts, videos, or branding were copied into the repository. This is an original design interpretation, not a claim about Stripe's internal design system.

## Reference pages

| Reference | Observed technique | PesaRoute interpretation |
| --- | --- | --- |
| [Stripe Home](https://stripe.com/) | Multicolour ribbon art accompanies a large editorial statement; product scenes, a video feature, and customer imagery vary the page rhythm. | Pair our real context with a visible decision demonstration and illustrated learning content. Don't stop at one dark hero photograph. |
| [Terminal](https://stripe.com/terminal) | Recognisable device imagery and a distinct cyan/violet identity make an abstract service tangible. The supplied lower-page reference shows a customer-video poster. | Show recognisable learning objects and the actual PesaRoute experience. Use produced Kenyan-context walkthroughs instead of generic explanatory paragraphs alone. |
| [Billing](https://stripe.com/billing) | A large inspectable invoice interface sits against warm and violet artwork. The product state is the main visual subject. | Give a comparison brief, source inspection, or lesson example equivalent visual attention, without importing a payment interface. |
| [Connect](https://stripe.com/connect) | A phone product scene gives the service a concrete form; its blue/cyan treatment differs from the homepage while navigation remains familiar. | Let subject families have distinct art direction within one brand. Demonstrate our actual mobile learning interface, not a fictional financial account. |
| [Customers](https://stripe.com/customers) | Varied photographic and graphic story tiles distinguish written stories from videos. | Build an editorial collection of scenarios and guides. Real learner stories require consent and evidence; fictional scenarios must be labelled. |
| [Newsroom](https://stripe.com/newsroom) | Editorial categories, images, dates, and article groupings create a publication structure. Supplied references add a map illustration and multicolour highlights. | Give resources distinct covers and explanatory graphics, with genuine source/review metadata. Avoid making every article another identical text row. |

Observations are bounded to the inspected material. The application ideas in the final column are proposals, not Stripe features or measured outcomes.

## Local comparison

| Surface | What exists | What is missing or weak |
| --- | --- | --- |
| Web Home | Kenyan planning photograph, amount-range interaction, evidence lens, editorial scale | Heavy dark treatment; limited visual variety around the main explanation; no sustained media programme comparable to the reference |
| Web Learn | Clear next lesson, concise actions, routes and progress structure | Overview is almost entirely typography, rules, and links; no topic-cover identity or visual preview of the next learning experience |
| Web lessons | Existing illustrated net-return asset and content rendering | One reusable illustration is not a curriculum-wide visual language; each teachable concept needs its own treatment |
| Web Simulate | Coloured section states, calculators, results, assumptions, comparison workflow | Inspected savings view communicates predominantly through forms and numerical text; the next improvement is an input-linked explanation, not another banner |
| Web Markets | Categories, filters, plan context, product research, comparison and evidence structures | Discovery is visually repetitive; category identity and source/document visual explanation are underdeveloped |
| Web Land | Landscape image with an honest non-listing caption; map-related assets and decision links | Extend document and map explanation carefully; do not replace evidence with lifestyle property imagery |
| Expo Home and Learn | Native navigation, amount/goal controls, course panels, dark mode | Almost all text and bordered panels; green actions diverge from web; no visible shared editorial/lesson-media family in inspected views |

### Source anchors

- `apps/web/app/components/HomeLanding.tsx`: photographic hero and current product narrative.
- `apps/web/app/lib/siteAssets.ts`: small photography registry; Marketplace and Simulate reference the same calculator/laptop image.
- `apps/web/public/learning/net-return-flow.png` and `apps/web/app/learn/lessons/[id]/page.tsx`: existing lesson artwork. Extend rather than deny this foundation.
- `apps/web/app/learn/page.tsx`: compact, text-led learning overview.
- `apps/web/app/simulate/CalculatorHub.tsx` and `SimulatorWorkspace.tsx`: actual controls and assumptions future visualisations must share.
- `apps/web/app/marketplace/MarketsWorkspace.tsx`: a live research workspace, not a blank marketing canvas.
- `apps/mobile/src/theme/tokens.ts`: primary remains `#0C8A57` in light mode; its header comment references an older direction.
- `apps/mobile/assets`: inspected bundled images are app/brand icons rather than a topic-art library. This inventory alone is not proof that every native screen lacks media, since screens can also reference remote assets.

## Production backlog

This backlog implements the target in [DESIGN.md](../DESIGN.md). All items are proposed, not shipped. Brief names are not existing asset paths.

| Priority / brief | Visual content | Placement | Acceptance condition |
| --- | --- | --- | --- |
| 1 / Shared media foundations | Palette roles, topic-art style sheet, crop rules, attribution/metadata structure | Web and native together | A sample cover and lesson figure render recognisably in both platforms and themes |
| 1 / Decision journey demo | Supported Plan -> Compare -> inspect evidence -> keep brief sequence | Home, introductory guide | Actual UI and disclosed example data; no payment or portfolio-growth fiction |
| 1 / Course cover family | Original Money Foundations, MMF, Treasury, and Land covers, then remaining published tracks | Learn, course pages, native Learn | Subjects are recognisable without relying solely on title or colour |
| 1 / Net-return explanation | Input-linked amount breakdown with labelled stages | Relevant lesson and simulator | Diagram and result agree; static equivalent and replay work |
| 2 / Time and access | Need-date versus access/maturity calendar | Treasury/MMF lessons and simulation | Understandable at phone width; unknown terms stay unknown |
| 2 / Emergency buffer | Scenario illustration and stepped expense/remaining-buffer view | Foundations course | Teaches access and allocation without implying a guaranteed outcome |
| 2 / Evidence anatomy | Annotated fictional/redacted product fact sheet | Markets, Verify, learning resource | Labelled example; highlights missing facts as well as known fields |
| 2 / Land checks | Landscape context and annotated sample boundary/document explanation | Land and checklist education | No ownership proof, professional verification, listing, or sale-price implication |
| 2 / Learning walkthrough | Produced 45-90 second worked-example video | Course preview, native lesson | Real file, poster, captions, transcript, duration, and static fallback |
| 3 / Resource publication system | Editorial covers, diagram-led guides, real author/reviewer information where available | Resources and public explanations | No invented people, dates, credentials, or unrelated decorative media |

Produce static instructional content before animating it. Roll out web and native variants within each brief, rather than postponing native art until the website is finished. Keep video optional until a clip is produced; do not ship placeholder play controls.

## Changes to the previous brief

1. Expanded "product itself is the visual" into a complete visual vocabulary. Product UI remains important but does not replace photography, conceptual illustration, or video.
2. Replaced subdued-only colour direction with substantial, intentional colour inside artwork and editorial content, separated from functional status colours.
3. Replaced transition-led motion guidance with examples of educational animation and a complete static/reduced-motion equivalent.
4. Added route-by-route visual requirements so expression does not end at the homepage.
5. Made native mobile a first-class consumer of the same design language, with composed phone graphics and offline fallbacks.
6. Preserved neutral comparisons, visible assumptions, privacy, honest availability, and the no-money-movement boundary.

## Release review

For each implemented brief, capture desktop web, phone web, and actual native screenshots; identify which environments were really tested. Verify readable chart labels, crop quality, text enlargement, light/dark contrast, reduced motion, missing-media fallback, and slow-network behaviour. Check that supplied data and animated data agree before considering visual polish complete.

The target is not "Stripe with our logo." It is PesaRoute with comparable visual care, instructional specificity, and media quality.
