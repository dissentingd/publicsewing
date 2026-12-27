# Kaftan

**Source:** two, one for each cut:
- The modern cut (the default) is inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010),
  the maintainer's own copy; not in the repository. In copyright: only its method is used. This text and the pattern are our own.
- The Egyptian kaftan and the yelek are measured from Max Tilke, *Oriental Costumes, Their Designs and Colors* (Brentano, New York,
  1922; `orientalcostumes00tilk`, public domain in the US), plates 21 and 24 with their notes. Tilke drew garments in collections laid flat
  at 1:10, so that their cut can be read.

**Names:** a kaftan is a long open robe worn across the Near East and beyond, over many centuries and in many cuts. Tilke gives plate 21 as
the Egyptian *kaftan* or *kuftan*, the Turkish *entari*, a man's garment worn by people of rank and the middle class and always belted; and plate
24 as the *yelek*, the woman's kaftan. The default here is a modern Western garment named after them, not a version of either. The
two variants follow one drawn garment each; they are interpretations, not reproductions, and other regions cut theirs differently.

**Block:** none. Cut flat from `polygon` pieces, as the kalidar kurta is, on a hidden Brian part that only carries the measurements.

**Status:** draft. Not sewn. The modern and Egyptian cuts are draped; see below.

**Threadloop (2026-12-26):** "kaftan" finds 9 free patterns and "caftan" 4, among them By Hand London's Kaftan-Style Cover Up, Mood's Cassandra and
Initiative Handarbeit's Caftan Dress. Whether any is drafted from measurements wasn't checked.

## What we took
- **Modern cut:** the sleeve in one with the body, a straight line from the wrist to the hem, a V neck, rounded front corners, and a front that just
  laps and is held by a sash.
- **Egyptian kaftan (plate 21):** a straight panel over each shoulder, straight sleeves sewn to its sides, small triangular underarm gussets,
  narrow gores from the waist to the hem, and a long wedge on each front from the neck to the hem, so that the fronts wrap deeply.
- **Yelek (plate 24):** the same panels and sleeves, closer, with a low open neck, small buttons from the breast to the waist, sides open below the
  waist, and sleeves slit at the wrist.

## The plates' sizes
In cm, scaled from the 1:10 drawings, to within about half a centimetre. The wearers aren't known.

| | Plate 21, kaftan | Plate 24, yelek |
|---|---|---|
| Length | 133.5 | 139 |
| Body panel, whole width | 48 | 43 |
| Wrist to wrist | 161 | about 177 |
| Sleeve, half width at the top and hem | 17.6 and 13.3 | 15.2 |
| Gusset, along the body and sleeve | 11 and 8 | 10 and 5 |
| Side gores start; hem of each | 48.5 down; 10.7 | 52 down; 6 |
| Front wedge at the hem | 32 | 5.5, from the waist |
| Neck, width and depth | 11.7 and 10.4 | 10.5 and 29 |

## How it maps onto the pieces
| Feature | Modern | Egyptian | Yelek |
|---|---|---|---|
| Length below the waist, `kaftanLength`, of waist to floor | 88% | 84% | 86% |
| Sleeve, `sleeveLength`, of shoulder to wrist | 95% | 100% | 108% |
| Half the sleeve's hem, `sleeveOpening`, of the wrist | 90% | 80% | 85% |
| Neck, `neckWidth` and `neckDepth`, of the chest | 8% and 33% | 7.5% and 11% | 6.5% and 32% |
| Flare each side, `kaftanFlare`, of the chest | 6% | 11% | 7% |
| Fall along the arm, `overarmSlope` | 21% | level | level |
| Rounded front corners, `hemRound`, of the chest | 28% | no | no |
| Lap past the centre, `frontLap`, of the neck | 6.5% | the wedges | no |
| Sash slots, `sashSlotAt`, from the centre front, of the waist | 24% | no | no |
| Body panel, `panelWidth`, a quarter round, of the chest | no | 28% | 28% |
| Armhole and gusset, `armholeDepth` and `gussetSize`, of the chest | no | 21% and 11% | 21% and 11% |
| Front wedge, `frontWedge`, of the chest | no | 33%, from the neck | 6.5%, from the waist |
| Side slits, `sideSlitShare`; sleeve slits, `sleeveSlitShare` | no | none | the whole gore; 45% of the seam |
| Buttons, `loopButtons` | none | none | 8 |

## Draped (2026-12-26)
The modern and Egyptian cuts in 3D on a women's 36, in light cotton, with the arms out. A tied sash can't be simulated, so the fronts were
pinned at the waist instead: at the centre, and for the Egyptian kaftan also where its wedges lap.
- **Modern:** it hangs evenly, with a clean V and wide, soft wings. Checking how its sash would work showed that one tied round everything would pin the
  arms, which is why it has slots.
- **Egyptian:** the wedges lie flat across each other from the chest to the hem. A small V opens between the round neck and the lap. At its first length
  (88%) the wedges hung to within about 1 cm of the floor and the back to 3 cm, so this variant is now 84% and the yelek 86%, shorter than their plates' share.
- **Not settled:** the arms-down drapes failed, so how either looks with the arms lowered is unknown. The shoulder seams gaped by 1 to 2 cm in the
  simulation; check the shoulders on the first muslin. The yelek wasn't draped.

## Changes and what isn't modelled
- **More room.** The plates' panels go about once round a 96 cm or 86 cm chest with no ease. Ours adds 12%, and never less than 4% over the seat.
- **Shoulder seams.** The old panels run over the shoulder uncut. To do the same, join the front and back panels at the shoulder line before
  cutting, leaving out both allowances: the lines are level and equal.
- **The gores' and wedges' tops are blunt,** 1 and 1.5 cm wide, since a sharp point can't be sewn. Their slanted edges are as long as their
  straight ones, so the hem dips a little between.
- **The yelek's back gores are ours,** the same as its front ones. The plate shows the back only through the open front.
- **The plates' wrists** end in a turned-back corner (21) and a small cuff (24). Neither is drawn.
- **Slots for the sash, in the modern cut, are ours.** Its sleeve and side are one wide wing. A sash tied round all of it would leave only about 12 cm
  of cloth between the sleeve's hem and the waist on a women's 36, and hold the arms down. So the sash goes in at a slot in one front, round the
  back inside, and out at the other; the back and the wings hang free.
- **No lining.** Tilke notes a ramie lining in both. Cut one from the same pieces if you want it.
- **No facing or binding piece.** The neck and front edges are straight or gently curved: use bias tape.
- **The modern cut needs wide cloth.** On a women's 36 each front is about 80 cm wide and the back 155 cm: use wide cloth, or join the back at the centre.

## Variants
- **Egyptian kaftan:** straight panels, a close round neck, and fronts that wrap under a cloth sash.
- **Women's yelek:** a low neck, small buttons and loops, open sides and slit sleeves.

## Pieces
Modern cut:
1. Front, cut two.
2. Back, on the fold.

Panel cut:
3. Front panel, cut two.
4. Back panel, on the fold.
5. Sleeve, on the fold (the top of the arm), cut two.
6. Side gore, cut four.
7. Underarm gusset, cut two; its fold lies under the arm.
8. Front wedge, cut two.

Both:
9. Sash, two halves joined at the centre back.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. L: modern cut: face or bind a slot for the sash in each front (1), or work it as a large buttonhole.
2. A: sew the fronts to the back at the shoulders: (1) to (2) along the whole arm in the modern cut, (3) to (4) in the panel cut.
3. W: panel cut: sew a wedge (8) to each front panel's centre edge, its straight edge to the panel. For the yelek it starts at the notch at the waist.
4. SL: panel cut: open the body flat and sew each sleeve (5) to the panels' sides, its fold at the shoulder seam, down to the first notches.
5. K: panel cut: join a gore (6) to every panel side below the lowest notch, straight edge to panel, matching the hems.
6. G: panel cut: set a gusset (7) into each underarm. Its two shorter sides go to the sleeve's edges, front and back, and its two longer sides to the panels, down to the second notches.
7. B or U: sew the sides. In the modern cut, sew each side from the sleeve's hem to the kaftan's hem in one. In the panel cut, sew each sleeve's underarm from its hem to the gusset, then the panels' sides and the gores to the hem. For the yelek, stop at the notches: the gores stay apart and the sleeves stay open at the wrist.
8. E: bind or face the neck and the front edges, and any slits.
9. H: hang the kaftan for a day, since its slanted edges drop, then level the hem. Hem it and the sleeves.
10. S: join the halves of the sash (9), fold it lengthways right sides together, sew it round leaving a gap, turn it and close the gap. In the modern cut, thread it through the slots, round the back inside.
11. For the yelek, sew the buttons to one front at the marks and thread or cord loops to the other front's edge.
