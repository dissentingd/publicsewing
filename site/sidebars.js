import { designGroups } from './catalog-sections.mjs'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const catalog = JSON.parse(readFileSync(join(process.cwd(), 'src', 'generated', 'catalog.json'), 'utf8'))

const localDoc = (entry) => entry.href.startsWith('/designs/')
  ? { type: 'doc', id: `designs/${entry.category}/${entry.id}`, className: 'sidebar-design-link' }
  : null
// Collapsed until opened, or until the reader is on one of its designs. The label also goes to the
// section on the Designs page (src/theme/DocSidebarItem/Category). A section whose designs are all
// on other sites has nothing to open: a plain link.
const section = (id, label, className, items) => items.length
  ? { type: 'category', label, items, collapsible: true, collapsed: true, className, customProps: { href: `/designs#${id}` } }
  : { type: 'link', label, href: `/designs#${id}`, className }
const designs = (id) => catalog.sections[id].map(localDoc).filter(Boolean)
const designItems = designGroups.map((group) => section(group.id, group.label, 'sidebar-section',
  // A group that is its own only section (Accessories) holds its designs directly
  group.sections.length === 1 ? designs(group.sections[0].id) : group.sections.map(({ id, label }) => section(id, label, 'sidebar-subsection', designs(id)))))

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
export default {
  docs: [
    'index', 'search', 'designs/index', ...designItems,
    'wardrobe', 'how-to-use', 'measure', 'sew-and-test', 'learn', 'contribute', 'sources', 'credits',
  ],
}
