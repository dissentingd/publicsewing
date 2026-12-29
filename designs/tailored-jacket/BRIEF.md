# Tailored jacket (semi-fitted)

**Source:** Mitchell, *The New "Standard" Work on Designing and Pattern-Making of Ladies'
Tailor-Made Garments* (1921), corpus `newstandardworko00mitc` (book page = PDF page − 4).
Semi-fitted jacket foundation pp. 36–37, semi-fitted jacket pp. 38–39 (diagram p. 39),
two-piece sleeve pp. 60–61. US 1921, public domain. Inches below are Mitchell's (measures for
a 39" bust).

**Block:** FreeSewing's Breanna (women's bodice block), its bust dart split between the
shoulder and the waist, so the princess seams follow the darts.

**Status:** draft. Not sewn.

## What the source shows (p. 38, diagram p. 39)
"A single-breasted, semi-fitted jacket with a peak lapel and a mannish collar."
- **Four body panels a side:** back, side back, side front, front. The back seam runs from
  half way along the back shoulder (28) to 3½" from CB at the waist (26); the side seam from
  under the arm (34) to the waist, 1" taken in there (35–36); the front seam from the
  shoulder (44, 1¼" past half way, toward the arm) through the top of the dart (39, 4" from
  CF at the bust's depth) to the waist (41–46).
- **Below the waist the seams cross:** each panel's edges continue straight from the waist
  past the hip line (7" below), so the panels flare over the hips (26–27, 30–31, 35–38,
  36–37, 41–42, 46–47).
- **Length:** 32" from the nape; the back 17" from the waist; an even bottom.
- **Front:** a 1¼" lap. The lapel's crease runs from about 3" below the bust line on the front
  edge through a point ½" in front of the neck point (20). Peak lapel.
- **Collar:** "mannish", stand 1¼", 2¾" from the neck point up.
- **CB:** a seam, in 1" at the waist and ½" at the hip line (7, 6).
- **Pockets** (drawn only; read off p. 39 at its scale, 7" waist to hip line):
  - a breast welt about 3⅝" × ¾", its front end about 2⅜" behind CF and ⅞" below the bust
    line, rising about 16° toward the side; it crosses the front seam (17–39), about 2" in
    front of it and 1½" behind;
  - on the side front, two flaps one above the other, both starting at the front seam and
    sloping down about 11° toward the side: the larger about 3 15/16" × 1½", its mouth about
    3⅞" below the waist, ending about ⅞" short of the side seam; the smaller about
    2 5/16" × 1", its mouth about 2¼" below the waist.
- **Sleeve:** two-piece (pp. 60–61).

## How it maps onto the block
| Feature | Mitchell | Here (option default) |
|---|---|---|
| Ease | Drafted from body measures; the panels give the fit | `chestEase` 14% (Breanna's is 10%), `waistEase` 14%, `seatEase` 10%, `bicepsEase` 25% (Breanna's 15% drapes too tight a sleeve) |
| Front seam | Shoulder → top of dart → waist | Breanna's bust dart split: `secondaryBustDart` 12:00 (shoulder) and `primaryBustDart` 06:00 (waist); the seam runs down one dart, through both tips, down the other |
| Back seam | Half way along the shoulder → waist dart | `backSeamAt` 50% along the shoulder from the neck point, down to Breanna's back waist dart and through it |
| Side seam | In 1" at the waist | Breanna's side seam (its waist ease) |
| Flare below the waist | Seams cross; edges straight through the hip line | Each of the 6 seam edges moves out by an equal share of (seat with `seatEase` − waist), at the seat line (`waistToSeat` below), and runs straight on to the hem |
| Length | 17" waist to hem on a 32" jacket | `lengthBelowWaist` 42% of waist-to-floor (17" of about 40") |
| Lap | 1¼" | `buttonExtension` 3.2% of chest (1¼/39) |
| Crease | From 3" below the bust line, through ½" in front of the neck point | `breakBelowBust` 14% of HPS-to-waist-front (3/22), `rollOut` 3.7% of neck (½/13½) |
| Lapel | Peak | `lapelStyle` peak (or notch), `lapelWidth` 26% of neck (about 3½", as p. 39 draws it), `gorgeAt` 55% along the front neck from the neck point |
| Collar | Stand 1¼", 2¾" from the neck point up | `collarWidth` 20% of neck (2¾/13½), `fallCurve` 20 degrees from CB to the gorge and `collarEnd` 120% of the lapel's notch edge (both ours, see "Collar and sleeve"), `collarPoint` 5% of neck |
| Buttons | (not printed) | `buttons` 3, from the break to below the waist; `frontSeamClear` keeps the front seam at least 2.8% of chest from CF at the waist so every mark stays on the panel |
| Sleeve | Two-piece | FreeSewing's two-part sleeve, fitted to the jacket's armhole; or our tailored cut (`sleeveCut`) |
| Facing | (not drafted) | Front facing, lapel included, `facingWidth` 8% of chest; back-neck facing `backFacingDepth` 9% of chest down the CB, meeting the front facing on the shoulder |
| Breast pocket | A welt across the front seam | `breastPocket` on: a welt pocket, `weltFromCF` 6.2% of chest behind CF, `weltBelow` 4% of HPS-to-waist-front below the bust line, `weltLength` 9.2% of chest, `weltRise` 16°, `weltDepth` 22% of its length; cut across the princess seam where it reaches it, the rest of its length on the side front; shortened to clear the underarm |
| Hip pockets | Two flaps on the side front, sloping to the side | `pockets` on: set-in flap pockets with a jet. Hip pocket mouth `pocketBelow` 37% of waist-to-seat below the waist, `pocketFromSeam` 1% of chest behind the princess seam, `pocketWidth` 81% of the side front's width there, `pocketAngle` 11°, `flapDepth` 38% of the mouth. `ticketPocket` on: `ticketAbove` 16% of waist-to-seat higher, `ticketWidth` 58% of `pocketWidth`, `ticketFlapDepth` 46%. Bags `bagDepth` 120% of each mouth |
| Lining | (not drafted) | `lining` on: front lining from the facing's inner edge to the princess seam; back lining below the back-neck facing, on the fold with `liningPleat` 1.4% of chest extra at the CB (a pleat); side back, side front and both sleeve pieces cut again in lining |

## Construction order
Letters are the seam and placement codes on the pattern map; numbers are printed on the pieces. **SS** straight seam pressed open, **HS** hem stitch, **BH** machine buttonhole.

1. Sew the princess seams: the back **2** to the side backs **3** at **PB**, the fronts **1** to the side fronts **4** at **PF**. The back is cut on the fold; with `fitSway` it's a pair, so sew its centre back seam **CB** first.
2. Pockets, at the marked mouths: the breast welt **P12** across the seam between front **1** and side front (welt **12**, bag **13**): interface the welt, fold it lengthwise, lay it below the mouth line with a bag piece above, stitch both, cut between, turn the bag through, press the welt up and sew its ends down, then the bags together. The hip and ticket pockets on the side fronts **4** at **P14** and **P17** (flaps **14**, **17**, jets **15**, **18**, bags **16**, **19**): make up each flap, lay it above the mouth line and the folded jet below; stitch, cut, turn the jet to a single piping and the flap down; a bag piece to each, then the bags together.
3. Sew the shoulders **A** across the front **1**, side front **4**, back **2** and side back **3**, then the side seams **B**.
4. Sew the collar **6** to the neckline **D** of the fronts **1** and back **2** up to the gorge. Join the front facings **5** and back-neck facing **9** at the shoulders, then sew them to the front edges and lapels **E** and the back neck, the collar's under side to the facings' gorge.
5. Sleeves: join the top sleeve **7** and under sleeve **8** at **F** and **G**, then set them into the armhole at **C**, easing the cap.
6. Lining (cut the side panels and sleeves again by the green dashed line): front linings **10** and back lining **11** together with the side panels cut from them (the back's CB pleat folded and tacked at the neck and waist; with `fitSway`, sew the back lining's CB seam first); make up the sleeve linings and set them in; sew the lining to the facings' **5** inner edges.
7. Turn up the hems **H** of the jacket (**1**, **2**, **3**, **4**) and sleeves **7**, **8** with **HS**; hem the lining to the jacket's hem allowance, leaving an ease fold. Work the buttonholes **BH** on the right front and sew the buttons on the left.

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **CB on the fold.** Mitchell's CB is a seam, shaped 1" at the waist. The waist shaping here
  comes from the princess and side seams; the CB is straight. A sway back (below) bends it, and makes it a seam.
- **Princess seams** are smooth curves from the shoulder through the bust (half way between
  the two dart tips, on the back through the waist dart's tip) to the waist, each pair the
  same length; they turn at the waist into the straight flare below. (Before 2026-10-26 they
  were straight segments, which drape showed as a step at the bust.)
- **Pockets** are our reading of the drawing: Mitchell's text has none. The two side front
  rectangles are taken as set-in flap pockets (the smaller a ticket pocket), the slanted one at
  the bust as a welt. Heights are set from the waist as shares of FreeSewing's waist-to-seat,
  which is deeper than Mitchell's hip line (about 10½" against 7" at bust 38–39), so that at
  that size they come where he draws them in inches. The hip pocket's mouth is a share of the
  side front's width, as drawn; this side front is wider than Mitchell's, so at FreeSewing's
  38 set the mouth is about 6" (he draws 4"). The breast welt keeps his length, but this front
  panel is narrower at the bust, so more of it lies on the side front (about 1⅛" in front of
  the seam and 2⅝" behind, against his 2" and 1½").
- **Lining and back-neck facing** are ours (Mitchell drafts neither). The front lining is a
  strip between the facing and the princess seam, as in any princess-line jacket. The lining
  is cut to the jacket's finished length and hemmed to its hem allowance.
- **Mitchell's front seam starts 1¼" past half way along the shoulder;** Breanna's 12:00 dart
  lands at half way, and no other Breanna position keeps it on the shoulder (12:30 is the
  shoulder tip). Moving it needs a dart rotation of our own.
- **On a small men's set, Breanna's front dart can reach CF at the waist.** The notch
  variant's third button then fell 4.4 mm outside the front panel. The `frontSeamClear`
  floor moves the lower princess seam toward the side where needed; this is our fit
  adaptation, not a measurement from Mitchell.

## Collar and sleeve (2026-12-26)
Not from the source. The first collar's outer edge was no longer than its neck edge, so it stood up instead of falling
over its seam. It now curves, and narrows to a front end that suits the lapel. `fallCurve` and `collarEnd` at 0 give the
first draft. Checked by its lengths only: not draped or sewn.

`sleeveCut: tailored` offers the suit jacket's tailored sleeve: more length over the crown to shrink in, less cloth under
the arm. It suits wool. Simple stays the default; the tailored cut hasn't been draped or sewn on this jacket.

The collar's curve is inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), and the
tailored sleeve by her *Metric Pattern Cutting for Menswear* (2006); both in copyright, the maintainer's own copies: the methods only.

## Fitting the figure (2026-12-27)
Three settings for figures the measurements don't describe, ours (`blocks/fit.mjs`), all 0 by default. Each is a share of the
back length to the waist and changes the pattern only above the middle of the armhole:
- `fitStance`: up for a stoop or a rounded upper back, which opens the back at the centre, tapering to nothing at the armhole;
  down for a very upright stance, which opens the front the same way.
- `fitBack`, `fitChest`: the back or the front longer or shorter, level across. A hollow chest wants a shorter front.

The block already takes the wearer's front and back lengths, bust and shoulder slope: measure those first. The bust, waist, side
seams and lower armhole don't move, the shoulders keep their length, and the collar and sleeve follow. Not draped or sewn: judge
them on a muslin. For a hollow lower back, see below. The method is inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's
Wear*, 6th ed. (Wiley, 2015), in copyright, the maintainer's own copy: the idea only.

## Sway back (2026-12-27)

`fitSway`, 0 by default, is for a hollow lower back, where the jacket folds across the back of the waist. It's a share of the back
length to the waist (`sway`, `lib/jacket.mjs`, as on the [fitted jacket](../fitted-jacket/BRIEF.md)):

- It takes a wedge out of the back and side back at the waist, that deep at the centre back and nothing at the side seam. Below 0 it
  lets length in. The side seam, the front and the hem's width don't change.
- A bent edge can't be on a fold, so the back and its lining are then each cut as a pair, with a centre back seam and its allowance.
  At 0 both stay on the fold.

Not draped or sewn: pin the fold out on a muslin and measure it. The idea of taking the excess out at the waist is from the same book
as the figure settings; how ours turns the panels, and its limits, are our own.

## Lining ease (2026-12-28)

A lining the same size as the jacket pulls when the wearer reaches, mostly under the arm, where it has to go up and over the armhole seam.
`liningEase` (`lib/lining-ease.mjs`), 1% of the chest by default, about 1 cm, gives it room:

- It's cut that much higher under the arm, on the side panels and both sleeve pieces alike, fading to nothing at the armhole's middle above
  and at the waist, or the elbow, below. It's about 3 mm wider at each side seam, down to the hem.
- The side panels and sleeves are cut from both cloth and lining, so they carry a green dashed line, "cut the lining here", with its seam
  allowance. Elsewhere the two are cut alike. The front and back linings aren't affected.
- The lining's seams still match each other, and its sleeve its armhole. The jacket itself doesn't change; 0 gives the first draft.

Not sewn. The point that a lining needs more room than the shell, in height and width, is inspired by Winifred Aldrich, *Metric Pattern
Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in copyright: the idea only. The amounts are common tailoring ones, and the drafting is ours.

## Shoulder pads (2026-12-28)

`shoulderPad`, 0 by default, makes room for a pad (`blocks/fit.mjs`). It's the pad's depth at the armhole, as a share of the width
across the shoulders: 2.5% is about 1 cm.

- The shoulder line turns up about the neck point by that much and keeps its length. The armhole above its middle follows; the
  underarm, neck, bust and side seams stay. The armhole grows by about twice the pad.
- The sleeve's cap is raised to fit it, and the sleeve is longer by the pad, so it still reaches the wrist. It isn't wider.
- FreeSewing's own `shoulderSlopeReduction` is also meant for pads, but on this block it lifts the underarm too, which makes the armhole
  smaller. Use one or the other.
- The pads themselves aren't a pattern piece: buy them, or cut them to the armhole.

Not draped or sewn. Pin the pads into a muslin to choose the depth. The idea of opening the armhole and the sleeve's cap by the pad's
depth is inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in copyright: the idea only.
How ours is drafted, and its limits, are our own.
