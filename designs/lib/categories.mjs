// The sections of the site's Designs page and sidebar, in order. Each design names one as
// `about.category` in its spec; `test/categories.test.mjs` checks them. `image`: the line
// drawing (site/drawings/<image>.svg) that links to the section at the top of the page; without one
// the link shows the label alone.
export const categories = [
  { id: 'coats', label: 'Coats', image: 'balmacaan' },
  { id: 'jackets', label: 'Jackets', image: 'windbreaker' },
  { id: 'vests', label: 'Vests', image: 'waistcoat' },
  { id: 'tops', label: 'Shirts & tops', image: 'dress-shirt' },
  { id: 'dresses', label: 'Dresses', image: 'shirtwaist-dress.short-sleeves' },
  { id: 'skirts', label: 'Skirts', image: 'pleated-skirt' },
  { id: 'trousers', label: 'Trousers & overalls', image: 'work-pants' },
  { id: 'sleepwear', label: 'Sleepwear & underwear', image: 'nightshirt' },
  { id: 'swim', label: 'Swim & sport', image: 'swim' },
  { id: 'babies', label: 'Babies & toddlers', image: 'babies' },
  { id: 'hats', label: 'Hats', image: 'hats' },
  { id: 'accessories', label: 'Accessories', image: 'accessories' },
]
