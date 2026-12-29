// The Designs menu, in three tiers: groups and sections in the sidebar, and, where a section is long,
// finer headings (`parts`) on the Designs page only. Sections go by what a garment is worn for, so
// nobody has to tell a coat from a jacket. These ids refer to catalog entries, including linked
// Open+Pattern designs. Assign each entry once; the generator checks this list.
// `was`: ids of the sections a part took over, kept as addresses so that old links still land.
const ids = (list) => list.trim().split(/\s+/)
const part = (id, label, list, was = '') => ({ id, label, ids: ids(list), was: was ? ids(was) : [] })
/** A section with finer headings: its parts */
const section = (id, label, ...parts) => ({ id, label, parts, ids: parts.flatMap((p) => p.ids) })
/** A section that is one list */
const list = (id, label, designs, was) => section(id, label, part(id, null, designs, was))

export const designGroups = [
  { id: 'coats-jackets', label: 'Coats & jackets', image: 'balmacaan', was: ['outer-layers'], sections: [
    list('everyday-outerwear', 'Everyday', `barbers-coat boys-work-coat chore-coat devon field-jacket hunting-coat jett painters-jacket pantry-jacket safari-jacket scout-coat shirt-jacket shop-coat`, 'everyday-jackets'),
    section('weather-outerwear', 'Cold & wet weather',
      part('winter-coats', 'Warm', `carlita carlton duffle-coat mackinaw peacoat quilted-jacket reefer ulster winter-coat womens-peacoat`),
      part('rain-wind-jackets', 'Rain & wind', `anorak harrington-jacket raincoat trench-coat windbreaker yoked-duster`, 'protective-coats'),
      part('capes-wraps', 'Capes', `cape cape-overcoat dolman-cape inverness-coat mantle`)),
    section('smart-outerwear', 'Smart & formal',
      part('suit-jackets', 'Suits', `boys-suit-jacket collarless-jacket corset-coat double-dart-jacket fitted-jacket jaeger kimono-jacket norfolk-jacket sack-coat suit-jacket tailored-jacket`, 'dress-jackets'),
      part('overcoats', 'Overcoats', `balmacaan box-overcoat fitted-overcoat girls-coat overcoat princess-coat skirt-coat surtout swing-coat three-piece-long-coat topcoat womens-box-coat`, 'everyday-coats tailored-coats'),
      part('evening-wear', 'Evening', `dinner-jacket eton-jacket frock-coat prince-albert-jacket smoking-jacket tailcoat`),
      part('riding-coats', 'Riding', `riding-frock-coat riding-habit-coat`)),
    list('military-outerwear', 'Military', `military-tunic service-frock openpattern-british-army-combat-rain-jacket-pattern openpattern-british-army-cs95-field-combat-smock openpattern-bundeswehr-reversible-jacket-snow openpattern-finnish-m62-reversible-jacket openpattern-ma-1-bomber-jacket-1971 openpattern-swedish-army-m90-air-combat-jacket openpattern-swedish-army-motorcycle-jacket-ordonnansjacka-m-1954 openpattern-swiss-m70-field-jacket openpattern-us-army-acu-jacket-2014 openpattern-us-army-bdu-jacket-1981 openpattern-us-army-m65-jacket openpattern-us-army-tropical-combat-jacket openpattern-us-m1951-fishtail-parka-pattern openpattern-us-pt-windbreaker-jacket openpattern-us-tactical-smock`, 'cold-weather-jackets utility-jackets'),
  ] },
  { id: 'tops', label: 'Tops', image: 'dress-shirt', was: ['upper-layers'], sections: [
    section('shirts-blouses', 'Shirts & blouses',
      part('shirts', 'Shirts', `dress-shirt formal-shirt service-shirt simon simone work-shirt openpattern-british-95-combat-shirt-pattern openpattern-british-army-cs95-ubacs-shirt openpattern-m83-swiss-overshirt openpattern-swiss-m59-field-shirt`, 'shirts-overshirts'),
      part('blouses', 'Blouses & other woven tops', `bustier button-middy childrens-smock choli cowl-top middy-blouse peasant-blouse shell-top tamiko tristan wrap-top`, 'blouses-smocks')),
    section('t-shirts-knitwear', 'T-shirts & knitwear',
      part('tshirts-tanks', 'T-shirts', `aaron openpattern-loose-fit-t-shirt openpattern-slim-fit-t-shirt openpattern-standard-fit-t-shirt t-shirt teagan`),
      part('knit-tops', 'Other knit tops', `bibi bodysuit diana tunic-top`, 'simple-tops'),
      part('sweaters-hoodies', 'Sweaters & hoodies', `cardigan fleece-jacket hannah henley huey hugo openpattern-us-navy-sweater sven track-jacket turtleneck yuri`)),
    list('vests-waistcoats', 'Vests', `bar-vest db-waistcoat openpattern-british-high-vis-vest wahid waistcoat`),
  ] },
  { id: 'trousers-skirts', label: 'Trousers & skirts', image: 'work-pants', was: ['lower-layers'], sections: [
    section('trousers', 'Trousers',
      part('everyday-trousers', 'Everyday', `charlie crux jeans joggers paco peg-pants sailor-pants slacks suit-trousers womens-trousers`),
      part('utility-trousers', 'Work', `field-trousers openpattern-british-army-cs95-field-combat-trouser openpattern-swiss-m70-field-pant openpattern-us-army-combat-uniform-acu-pant scout-pants work-pants`),
      part('draped-trousers', 'Loose & wrap', `churidar salwar waralee`),
      part('breeches', 'Knee-length', `boys-knickers breeches cornelius cycling-breeches golf-pants jodhpurs khaki-knickerbockers knee-pants`)),
    list('shorts-leggings', 'Shorts & leggings', `ashley lily lumina lumira percy shale shorts`, 'shorts active-bottoms'),
    list('skirts', 'Skirts', `apron-riding-skirt circular-skirt culottes draped-wrap-skirt four-gore-skirt gathered-skirt gored-skirt kilt pegged-skirt penelope pleated-skirt riding-skirt sandy sports-skirt straight-skirt tiered-skirt tunic-skirt two-piece-skirt yoke-skirt`, 'full-skirts fitted-skirts divided-skirts'),
  ] },
  { id: 'dresses-one-pieces', label: 'Dresses & one-pieces', image: 'shirtwaist-dress', was: ['one-piece'], sections: [
    section('dresses', 'Dresses',
      part('shaped-dresses', 'Fitted', `fitted-dress fitted-kameez halter-dress knit-dress princess-dress sasha sophie strapless-dress wrap-dress`),
      part('relaxed-dresses', 'Loose', `childs-dress dungaree-dress frock kaftan kalidar-kurta kameez kimono-dress pinafore pleated-dress shift-dress smocked-dress t-shirt-dress`),
      part('shirt-dresses', 'Shirt dresses', `shirt-dress shirtwaist-dress`)),
    list('overalls-jumpsuits', 'Overalls & jumpsuits', `bib-overall coverall dungarees jumpsuit opal openpattern-tuta-jumpsuit-thayaht-1920 overall-pants`),
    list('baby-one-pieces', 'Baby', `baby-dungarees onyx otis sleepsuit snowsuit`),
  ] },
  { id: 'underwear-sleep-swim', label: 'Underwear, sleep & swim', image: 'nightshirt', was: ['close-to-body'], sections: [
    list('underwear-sleepwear', 'Underwear & sleepwear', `bathrobe bloomers boxer-shorts bruce cathrin drawers dressing-gown jersey-pyjamas nightgown nightshirt pyjama-jacket pyjama-trousers slip uma umbra undershirt`, 'underwear sleepwear'),
    list('swim-sport', 'Swim & sport', `bee leggings sabrina shelly shin swimsuit`),
  ] },
  // One short list: the group is its own only section
  { id: 'accessories', label: 'Accessories', image: 'brimmed-hat', was: ['accessory-group'], sections: [
    list('accessories', 'Accessories', `albert aprons benjamin bob brimmed-hat florent holmes hortensia trayvon waist-cincher`, 'hats aprons-bibs neckwear-bags'),
  ] },
]
