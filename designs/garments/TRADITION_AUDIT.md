# Garment tradition marker audit

Scope: 109 built PublicSewing designs with a spec and brief, reviewed 2026-11-13. A design
may have several markers: the national drafting lineage of its cited source, a named garment
tradition, and a specific source uniform or design. These are associations with our reference
or interpretation, not claims of exclusive cultural ownership or authentic reconstruction.
The wardrobe tree's form and function categories are separate.

## First pass: 100 designs marked

The cited drafting publications supply a national **reference tradition** for 96 designs:
73 American, 17 British, and 7 Soviet-era CMEA associations. One design cites both an
American and a British reference. These labels appear as garment tradition
markers, not as a second kind of source-origin badge. ЕМКО vol. 3 was
[issued in Moscow in 1988](https://rusneb.ru/catalog/000200_000018_rc_426814/), and all seven
derived designs carry the USSR flag. The label describes that volume's drafting lineage;
the CMEA method and the garments circulated across several Eastern Bloc countries.

Three designs have a specific source tradition in their briefs:

| Design | Additional tradition | Basis |
|---|---|---|
| `field-trousers` | British Army CS95 field uniform | Cited Open+Pattern digitization of the CS95 Field Combat Trouser. |
| `anorak` | US tactical smock | Its cited Open+Pattern source uses that name; official issue is not established. |
| `jumpsuit` | Thayaht's TuTa, Florence 1920 | The brief and Uffizi Galleries identify the specific design. |

Three South Asian designs built 2026-11-15, the `salwar`, `kameez` and `churidar`, carry the
**Punjab patternmaking tradition** (maintainer's decision, 2026-11-16), shown with both the India
and Pakistan flags: the salwar kameez came from the Punjab, which is split between the two
countries, and no single flag stands for the region. Their cited source, CBSE's *Basic Pattern
Development* (Delhi, 2014), is credited on the Sources page.

Six named styles have an initial garment-tradition association. Their briefs establish the
garment name and construction; the national association is a first-pass classification to
check against garment-history sources before adding more detailed period or community claims.

| Designs | Named tradition | Qualification |
|---|---|---|
| `kilt` | Scottish kilt | Mostly our own design; the brief expressly says it is not a traditional reconstruction. |
| `balmacaan` | Scottish Balmacaan coat | Based on Simons' American rendition of the named coat. |
| `inverness-coat` | Scottish Inverness coat | Based on Merz's American rendition of the named coat. |
| `eton-jacket` | English Eton jacket | Based on Simons' American rendition. |
| `norfolk-jacket` | English Norfolk jacket | Based on Simons' American rendition. |
| `harrington-jacket` | British Harrington jacket | Our simplified interpretation; its brief lists omitted classic features. |

This yields 100 marked designs because five of the six named styles also inherit a book's
national reference tradition. The labels coexist; one does not replace another.

## Nine designs without a marker

`t-shirt` (a generic Open+Pattern source), and eight of our own designs on FreeSewing
blocks: `cardigan`, `fitted-dress`, `henley`, `joggers`, `princess-dress`, `shell-top`,
`turtleneck`, `wrap-dress`. A block's location is not a garment tradition. Research their
particular design influences before adding a cultural, national, period, social, or religious
label.

## Linked catalog entries

The 28 linked Open+Pattern rows were reviewed separately after an omission in the first
audit. Their own names and descriptions explicitly identify a national military or workwear
reference for 25 entries, so those now have flag icons too. This includes the German Army
Bundeswehr reversible snow jacket, Finnish, Swedish, Swiss, British, and US examples, and
the TuTa jumpsuit's Italian source. The three generic T-shirt entries remain unassigned.
These markers describe Open+Pattern's source objects; they do not mean PublicSewing drafted
those linked patterns. The 59 FreeSewing listings still need a separate tradition review.

## Second pass: 2026-12-24, all 144 designs

Every built design's marker was checked against its cited source, its brief and, for a named
garment, a history reference. Names alone don't earn a marker: the garment itself has to belong to
the tradition.

**Markers that had gone missing**
- The seven ЕМКО designs lost theirs when their sources stopped citing the corpus id. A book in
  copyright is now matched by its name, and the site build fails if a book in
  `source-traditions.yaml` matches no design.
- `pantry-jacket` (Vincent 1897, British) and `brimmed-hat` (Ben-Yûsuf, New York 1909, American):
  their books weren't in `source-traditions.yaml`.

**Named garments added**

| Design | Marker | Basis |
|---|---|---|
| `ulster` | Irish Ulster coat | Named for the province and sold by [J. G. McGee & Co. of Belfast](https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/ulster); the firm's 1866 date is its own claim. Both flags, since the province is split between Ireland and Northern Ireland. Ours has no cape. |
| `mackinaw` | Mackinaw coat, Canada | [Parks Canada](https://parks.canada.ca/lhn-nhs/on/stjoseph/info/bulletin/02): forty coats made from blankets at Fort St. Joseph in 1811. Accounts say Métis women were among those who sewed them, but differ on the details. |
| `duffle-coat` | British Royal Navy duffle coat | [Royal Museums Greenwich](https://www.rmg.co.uk/collections/objects/rmgc-object-1204402). The cloth is named for Duffel, Belgium; a Polish ancestor is suggested but not settled. |
| `trench-coat` | British Army officers' trench coat | [V&A](https://www.vam.ac.uk/blog/textiles-and-fashion/trench-coats-from-real-mud-to-nostalgia-of-mud) and the [National Army Museum](https://www.nam.ac.uk/node/205). Officers' civilian raincoats came before the war. |
| `jodhpurs` | Jodhpur riding breeches, Rajasthan | Named for the city; [Sir Pratap Singh is credited](https://en.wikipedia.org/wiki/Jodhpurs) with taking them to England. A better reference is wanted. Our draft follows Simons' American one. |
| `pyjama-trousers` | South Asian paijama | The word and the trousers came through [British India](https://www.nationalgeographic.com/history/article/origin-pajamas-pjs). The matching jacket is the British sleeping suit's, so `pyjama-jacket` keeps its British marker only. |
| `henley` | English Henley rowing shirt | [Named for the rowers' shirts of Henley-on-Thames](https://en.wikipedia.org/wiki/Henley_shirt). A better reference is wanted. |
| `jeans` | American blue jeans | [Smithsonian](https://www.si.edu/object/nmah_371609): Davis and Strauss's riveted trousers, patented in 1873. |
| `kaftan` | Egyptian kaftan and yelek | Its two variants follow single garments drawn by Tilke (1922), plates 21 and 24, which he places in Egypt and the Near East. The default is a modern Western garment that borrows the name. Kaftans are also Turkish, Moroccan, Persian and Central Asian, among others, and none of those cuts is claimed. |
| FreeSewing's `holmes` | British deerstalker | [V&A](https://collections.vam.ac.uk/item/O98247/deerstalker-ss-wilson). Sources differ between Scotland and England, so it has the UK flag. The other FreeSewing listings still need a review. |

**Changed:** `choli` had the Punjab marker. It's worn [across India and in Nepal](https://en.wikipedia.org/wiki/Choli),
so it now has an Indian one.

**Considered, no marker added**
- `kimono-dress`, `kimono-jacket`: the drafting books' name for a sleeve cut in one with the body.
  Neither is a Japanese garment, and a Japanese flag would say it was.
- `dolman-cape`: named for the dolman mantle, whose name is [Turkish](https://risdmuseum.org/art-design/collection/dolman-591247),
  but it's a 1949 American cape.
- `peacoat`, `womens-peacoat`, `reefer`: the Dutch name and the Royal Navy's and US Navy's claims
  weren't settled by the references found.

**Open questions**
- `churidar` and `kalidar-kurta` have the Punjab marker, but some accounts tie both to Awadh
  (Lucknow). The references found were too thin to change it.
- Designs from the modern textbooks (Aldrich, Joseph-Armstrong, Cole) have no national marker for
  the book, though ЕМКО's do.
- Not yet checked against garment histories: `prince-albert-jacket`, `smoking-jacket`,
  `middy-blouse`, `sailor-pants`, the scout uniform and `dinner-jacket`.

For every addition, record the tradition's own name, community or region, period where
known, and what PublicSewing changed. A garment can belong to more than one tradition;
religious, cultural, social, and fashion-wave labels need icons that represent them well.
