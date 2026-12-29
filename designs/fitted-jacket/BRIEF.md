# Fitted jacket (tight-fitted)

**Source:** Mitchell, *The New "Standard" Work on Designing and Pattern-Making of Ladies'
Tailor-Made Garments* (1921), corpus `newstandardworko00mitc` (book page = PDF page − 4).
Tight-fitted jacket foundation p. 42 (diagram p. 43), tight-fitted single-breasted jacket with a
shawl collar p. 44 (diagram p. 45), two-piece sleeve pp. 60–61. US 1921, public domain. Inches
below are Mitchell's (his standard figure: bust 36, waist 26½, hips 40). The archived pipeline's
reading is `archive/recipes/mitchell/tight_fitted_jacket.yaml`, with
`archive/recipes/mitchell/FINDINGS.md` ("Tight-fitted jacket, single dart").

**Block:** FreeSewing's Breanna, through the tailored jacket's library (`lib/jacket.mjs`): its
princess seams and flare, with three additions made for this jacket: an under-arm panel in place
of the side seam, a shaped CB seam, and a shawl collar cut in one with the front.

**Status:** draft. Not sewn.

## What the source shows
"A tight-fitted, single-breasted jacket, with a shawl collar."
- **Foundation (p. 42):** the semi-fitted one with the centre back taken in more: 2 in at the
  waist (against 1) and 1½ in at the hip line, 7 in below it (against ½).
- **Five body panels a side:** back, side back, under-arm, side front, front. The back and front
  seams run as on the semi-fitted jacket (shoulder to waist).
- **The under-arm panel** takes the bottom of the armhole, from the back width line (10, the
  back armhole's innermost point) to ½ in in front of the blade (32, about ½ in in front of
  where a side seam would be). Its back seam is taken in 1¼ in at the waist (35–36, ⅝ each
  side); its front seam isn't (33).
- **Below the waist the seams cross**, as on the semi-fitted jacket.
- **Shawl collar** cut in one with the front, with a small neck dart behind the neck point.
- **No length, lap or hem is printed** ("finish as represented").

## How it maps onto the block
| Feature | Mitchell | Here (option default) |
|---|---|---|
| Ease | Drafted from body measures | As the tailored jacket, but `waistEase` 20%: Breanna's waist is drafted looser and the CB and under-arm seams take the rest in (6–11% over the waist when sewn, at the women's 28–44 and men's 40 sets) |
| CB seam | In 2 in at the waist, 1½ at the hip line | `cbSuppression` 30% of (half seat − half waist, with ease): 2 of 6¾ in; `cbSeat` 62% of that still in at FreeSewing's seat line (1¼ in at 10½ in down, on the line from 2 in at the waist to 1½ in at 7 in). The back is then cut in pairs |
| Under-arm panel | From the back width line to ½ in in front of the side | `underarmBack` 90% of the way from the side to the back armhole's innermost point; `underarmFront` 25% of the way to the front's |
| Under-arm back seam | In 1¼ in at the waist | `underarmSuppression` 18% of (half seat − half waist): 1¼ of 6¾ |
| Small figures | — | The CB and under-arm shaping are scaled down where they would leave the waist with less than about 6% ease (FreeSewing's smallest women's sets have a bigger seat-to-waist drop than Mitchell's figure) |
| Flare below the waist | Seams cross | Each of the 8 seam edges (no side seam now) out by an equal share of what the seat needs, the CB shaping counted |
| Shawl collar | Cut in one with the front | The neck edge runs on from the neck point for the back neck's length, turned `shawlLean` 18 degrees off the crease (ours); `collarWidth` 22% of the neck at CB (3 in), `lapelWidth` 26% (3½ in), sewn to the back neck, joined at CB |
| Length, lap, crease, buttons, pockets, sleeve, facing, lining | As the semi-fitted jacket | As the tailored jacket; the facing and the lining run up into the shawl |

## Construction order
1. Join the PF front and PB back princess seams and the CB centre back, then sew the SF side-front and SB side-back seams to the under-arm panels.
2. If hip pockets are selected, prepare their flaps, jets and bags at P14, turn the openings and close the bags before the shoulders.
3. If a breast pocket is selected, make its P12 welt and bag before closing the front.
4. If a ticket pocket is selected, make its P17 welt and bag while the front is flat.
5. Sew the A shoulders and the shawl collars' CB join, attach them at D to the back neck, then sew the E facings to the fronts and shawl.
6. Join each two-piece sleeve at its F front and G back seams, then set it at C into the armhole, including the under-arm panel.
7. Make the body and sleeve linings (cut the side panels, under-arm panel and sleeves again by the green dashed line) with a centre-back ease pleat and attach them to the facings.
8. Finish the H jacket and sleeve hems with lining ease; work the BH front buttonholes and attach buttons.

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **No neck dart in the shawl.** Mitchell's ½ in neck dart behind the neck point shapes the
  shawl round the neck; here the shawl's neck edge is a straight line up the crease, as on the
  mackinaw's shawl.
- **The under-arm panel** is made from the tailored jacket's side back and side front: the
  front part turned so the side seams above the waist meet, the side seam dropped, and the
  panel's two edges below the waist flared down its middle. The back seam's 1¼ in is taken in
  at the waist; Mitchell's ⅝ in crossing at the hip on the front seam comes from the flare.
- **The waist is looser than Mitchell's** at his proportions: his figure is corseted (waist
  26½ on hips 40), and the same shaping on FreeSewing's sets would leave no ease.
- **Mitchell's double-dart tight-fitted jacket** (pp. 46–47: seven parts, two front seams over
  the shoulder, no collar) is its own design, `double-dart-jacket`, on this one.

## Collar and sleeve (2026-12-26)
Not from the source. Running straight on up the crease, the shawl's outer edge was no longer than its neck edge, so it
stood up instead of falling over its seam. `shawlLean` turns the back of it off the crease; 0 gives the first draft.
Checked by its lengths only: not draped or sewn.

`sleeveCut: tailored` offers the suit jacket's tailored sleeve: more length over the crown to shrink in, less cloth under
the arm. It suits wool. Simple stays the default; the tailored cut hasn't been draped or sewn on this jacket.

The collar's lean is inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), and the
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
length to the waist (`sway`, `lib/jacket.mjs`):

- It takes a wedge out of the back and side back at the waist, that deep at the centre back and nothing at the under-arm panel. What
  is below turns up to close it, so the centre back seam bends into the hollow. Below 0 it lets length in.
- The two panels lose the same amount where they meet. The under-arm panel, the front, and the hem's width don't change.
- The back lining bends the same way, so it's cut as a pair with a centre back seam, its ease pleat kept.
- With no centre back shaping (`cbSuppression` 0) the back is on the fold; any sway back gives it a seam.

Not draped or sewn: pin the fold out on a muslin and measure it. The idea of taking the excess out at the waist is from the same book
as the figure settings; how ours turns the panels, and its limits, are our own.

## Shoulder pads (2026-12-28)

`shoulderPad`, 0 by default, makes room for a pad, as on the [tailored jacket](../tailored-jacket/BRIEF.md): the shoulder and the upper armhole
rise, and the sleeve follows. Not draped or sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*, 2015, in copyright); the
drafting is ours.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
