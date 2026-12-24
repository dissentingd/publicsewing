import React from 'react'
import Category from '@theme-original/DocSidebarItem/Category'

// A sidebar category's own link can only be a page. Ours (sidebars.js) jump to a heading on the
// Designs page, so they carry the address in customProps: the label goes there and opens the
// section, the arrow only opens or closes it.
export default function CategoryWrapper(props) {
  const href = props.item.customProps?.href
  return <Category {...props} item={href ? { ...props.item, href } : props.item} />
}
