// The pattern editor for one design: FreeSewing's Editor (@freesewing/react), browser only
// (it reads localStorage and window), with no backend, no account and our views only, plus a
// picker for our size sets. State lives in localStorage, one key per design (see
// patches/@freesewing+react+4.10.2.patch); the visitor's own measurements are kept once, under
// MY_KEY, so they carry from one design to the next.
import React, { useEffect, useMemo, useState } from 'react'
import BrowserOnly from '@docusaurus/BrowserOnly'
import sizes from '@site/src/generated/sizes.json'
import babyLimits from '@site/src/generated/babyLimits.json'

export const MY_KEY = 'publicsewing-my-measurements'
const allGroups = { women: 'Women', men: 'Men', stout: 'Stout figures', girls: 'Girls (USDA 1939)', boys: 'Boys (USDA 1939)', babies: 'Babies and toddlers (CS151-50)' }
// Which groups a design offers: `sizes` from its spec's about, or its freesewing.yaml entry. The baby and
// toddler sets only where it says so, `babies` alone or `all`: most designs aren't made for babies. `adults`
// leaves the children's sets out (the laced corsetry)
const groupsFor = (which) =>
  which === 'babies' ? { babies: allGroups.babies } : which === 'adults' ? Object.fromEntries(Object.entries(allGroups).filter(([g]) => ['women', 'men', 'stout'].includes(g))) : which === 'all' ? allGroups : Object.fromEntries(Object.entries(allGroups).filter(([g]) => g !== 'babies'))

// A design with a pattern map: its annotated downloads replace the stock export, which lacks the map
const hasMap = (Design) => Boolean(Design?.designConfig?.data?.patternMap)

export const editorConfig = (design, Design) => ({
  enableBackend: false,
  stateKey: `publicsewing-editor-${design}`,
  // No 'designs' (FreeSewing's collection picker), 'save' (its backend) or 'docs' (its site)
  // The stock FreeSewing export view bypasses our geometry-linked map. A mapped design's
  // annotated SVG and PDFs are available through the download buttons below the editor.
  mainViews: hasMap(Design) ? ['draft'] : ['draft', 'export'],
  extraViews: hasMap(Design) ? ['measurements', 'undos'] : ['measurements', 'undos', 'layout'],
  // editSettings (the settings as YAML) and timing are FreeSewing's own dev views; neither needs its backend
  devViews: ['inspect', 'logs', 'test', 'editSettings', 'timing'],
  hrefNewSet: false,
})

// A bag or a bow tie needs no body measurements: no size to pick, and it can be drafted and downloaded at once
const needsNone = (Design) => !Design.patternConfig.measurements.length

function SizePicker({ design, Design, useLocalStorageState, which, skip }) {
  // `skip` (freesewing.yaml): size sets the design can't draft at
  const skipped = (skip ?? '').split(' ')
  const groups = groupsFor(which)
  const [state, setState] = useLocalStorageState(editorConfig(design).stateKey, { defaultValue: {} })
  const [mine, setMine] = useLocalStorageState(MY_KEY, { defaultValue: null })
  const needed = [...Design.patternConfig.measurements, ...Design.patternConfig.optionalMeasurements]
  const current = state?.settings?.measurements
  const setName = state?.settings?.metadata?.setName

  // Measurements entered by hand (no set loaded) become "my measurements"
  useEffect(() => {
    if (current && !setName && Object.keys(current).length) setMine((m) => ({ ...(m || {}), ...current }))
  }, [JSON.stringify(current), setName])

  // With nothing to measure, open on the pattern: the editor would open on its menu of views
  useEffect(() => {
    if (needsNone(Design) && !state?.view) setState((cur) => ({ ...(cur || {}), view: 'draft' }))
  }, [state?.view])

  const load = (measurements, name) => {
    const m = Object.fromEntries(needed.filter((k) => measurements[k] !== undefined).map((k) => [k, measurements[k]]))
    setState((cur) => ({
      ...(cur || {}),
      view: 'draft',
      settings: { ...(cur?.settings || {}), measurements: m, metadata: name ? { setName: name } : undefined },
    }))
  }
  const pick = (e) => {
    const v = e.target.value
    if (v === 'mine') load(mine, undefined)
    else {
      const set = Object.values(sizes).flat().find((s) => s.id === v)
      if (set) load(set.measurements, set.label)
    }
    e.target.value = ''
  }
  const missingMine = mine ? needed.filter((k) => Design.patternConfig.measurements.includes(k) && mine[k] === undefined) : []

  if (needsNone(Design))
    return (
      <div className="size-picker">
        <span>
          <strong>No measurements needed.</strong> This one isn't fitted to a body, so the pattern is ready. <a href="/how-to-use">How to use this tool</a>
        </span>
      </div>
    )

  return (
    <div className="size-picker">
      <label>
        <strong>Size set:</strong>{' '}
        <select onChange={pick} defaultValue="">
          <option value="" disabled>
            {setName ? `${setName} (change)` : current ? 'My measurements (change)' : 'Choose…'}
          </option>
          {mine ? <option value="mine">My measurements{missingMine.length ? ` (${missingMine.length} missing)` : ''}</option> : null}
          {Object.entries(groups).map(([g, label]) => (
            <optgroup key={g} label={label}>
              {sizes[g].filter((s) => !skipped.includes(s.id)).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>{' '}
      <span className="size-picker-note">
        Or <a href={`/measure?for=${design}`}>take your own, step by step</a>, or enter them under <em>Pattern Measurements</em>;
        they're kept in this browser for every design. <a href="/how-to-use">How to use this tool</a>
      </span>
    </div>
  )
}

// PDFs come as one byte per character; everything else is text
const save = (name, text, type) => {
  const body = type === 'application/pdf' ? Uint8Array.from(text, (c) => c.charCodeAt(0)) : text
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// Files for other pattern software, drafted from the editor's current settings, and a SeamlyMe
// measurements file loaded in as "my measurements"
function OtherSoftware({ design, Design, useLocalStorageState }) {
  const [state, setState] = useLocalStorageState(editorConfig(design).stateKey, { defaultValue: {} })
  const [, setMine] = useLocalStorageState(MY_KEY, { defaultValue: null })
  const [note, setNote] = React.useState('')
  const settings = state?.settings ?? {}
  const ready = needsNone(Design) || (settings.measurements && Object.keys(settings.measurements).length)
  const size = settings.metadata?.setName ?? (needsNone(Design) ? 'one size' : 'own measurements')

  const download = (key, ext, type) => {
    const { exportFiles, exportTiled } = require('../../../designs/lib/export/index.mjs')
    const { about } = require('@site/src/lib/collection.mjs')
    // CAD and Seamly expect the allowance: the editor's width (kept in samm even while it's
    // switched off), else 10 mm
    const sa = settings.samm ?? settings.sa ?? 10
    try {
      const meta = { name: design, size, source: about[design]?.source }
      const paper = { a4: 'a4', letter: 'letter' }[key]
      const files = paper ? { [key]: exportTiled(Design, { ...settings, sa }, { ...meta, paper }) } : exportFiles(Design, { ...settings, sa }, meta)
      save(`${design}-${size.replace(/[^\w.-]+/g, '_')}${{ darkPdf: '-dark', a4: '-a4', letter: '-letter' }[key] ?? ''}.${ext}`, files[key], type)
      setNote('')
    } catch (e) {
      setNote(`Couldn't make the file: ${e.message}`)
    }
  }
  const load = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const { fromSmis } = require('../../../designs/lib/export/index.mjs')
    try {
      const { measurements, skipped } = fromSmis(await file.text())
      setMine((m) => ({ ...(m || {}), ...measurements }))
      setState((cur) => ({ ...(cur || {}), view: 'draft', settings: { ...(cur?.settings || {}), measurements: { ...(cur?.settings?.measurements || {}), ...measurements }, metadata: undefined } }))
      setNote(`Loaded ${Object.keys(measurements).length} measurements from ${file.name}${skipped.length ? `; ${skipped.length} have no match here and were left out` : ''}. Check them under Measurements.`)
    } catch (err) {
      setNote(`Couldn't read ${file.name}: ${err.message}`)
    }
  }

  return (
    <details className="other-software" open={hasMap(Design)}>
      <summary>
        <strong>{hasMap(Design) ? 'Download the pattern' : 'For other pattern software and projectors'}</strong>{' '}
        {hasMap(Design) ? '(PDF to print or project, SVG, CAD and Seamly2D)' : '(Seamly2D, CLO3D and other CAD, Inkscape)'}
      </summary>
      {hasMap(Design) ? (
        <p>
          <strong>To print at home,</strong> choose your paper. Print at 100%, measure the square on the first page, then join the sheets.{' '}
          <a href="/how-to-use#print">How to print it</a>
          <br />
          <button className="button button--primary button--sm" disabled={!ready} onClick={() => download('a4', 'pdf', 'application/pdf')}>
            A4 PDF
          </button>{' '}
          <button className="button button--primary button--sm" disabled={!ready} onClick={() => download('letter', 'pdf', 'application/pdf')}>
            Letter PDF
          </button>
        </p>
      ) : null}
      <p>
        {hasMap(Design) ? <strong>For a projector, a print shop or other software: </strong> : null}
        Drafted at the size and options above, with seam allowance. AAMA DXF opens in CLO3D, Marvelous Designer,
        Browzwear, Style3D, Optitex, Gerber and Lectra, and as a drawing in LibreCAD or Inkscape. The Seamly2D file
        is fixed at these measurements: draft again here for other ones. The SVG is full size with a layer per piece
        (Inkscape, cutting machines); the projector PDF is one page at 100%, to project onto the cutting table.
      </p>
      <p>
        <button className="button button--secondary button--sm" disabled={!ready} onClick={() => download('dxf', 'dxf', 'application/dxf')}>
          AAMA DXF
        </button>{' '}
        <button className="button button--secondary button--sm" disabled={!ready} onClick={() => download('sm2d', 'sm2d', 'application/xml')}>
          Seamly2D (.sm2d)
        </button>{' '}
        <button className="button button--secondary button--sm" disabled={!ready} onClick={() => download('smis', 'smis', 'application/xml')}>
          SeamlyMe measurements (.smis)
        </button>{' '}
        <button className="button button--secondary button--sm" disabled={!ready} onClick={() => download('svg', 'svg', 'image/svg+xml')}>
          Layered SVG
        </button>{' '}
        <button className="button button--secondary button--sm" disabled={!ready} onClick={() => download('pdf', 'pdf', 'application/pdf')}>
          Projector PDF
        </button>{' '}
        <button className="button button--secondary button--sm" disabled={!ready} onClick={() => download('darkPdf', 'pdf', 'application/pdf')}>
          Projector PDF, dark
        </button>{' '}
        <label className="button button--secondary button--sm">
          Load SeamlyMe measurements…
          <input type="file" accept=".smis,.vit" onChange={load} hidden />
        </label>
      </p>
      {!ready ? <p>Choose a size set or enter measurements first.</p> : null}
      {note ? <p>{note}</p> : null}
    </details>
  )
}

// A link to a section below the tool (a variant, the brief) lands short: the browser scrolls before
// the tool has loaded and pushed the section down. Go back to the section as the page grows, for a
// few seconds, until the visitor scrolls for themselves. The same for a section link pressed on the
// page while the tool is still loading.
function HashLanding() {
  const [hash, setHash] = useState(0) // counts the section links pressed
  useEffect(() => {
    const pressed = () => setHash((n) => n + 1)
    window.addEventListener('hashchange', pressed)
    return () => window.removeEventListener('hashchange', pressed)
  }, [])
  useEffect(() => {
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
    if (!target) return undefined
    const land = () => target.scrollIntoView()
    const stop = () => {
      observer.disconnect()
      clearTimeout(timer)
      for (const e of ['wheel', 'touchstart', 'keydown', 'mousedown']) window.removeEventListener(e, stop)
    }
    const observer = new ResizeObserver(land)
    observer.observe(document.getElementById('__docusaurus') ?? document.documentElement)
    const timer = setTimeout(stop, 5000)
    for (const e of ['wheel', 'touchstart', 'keydown', 'mousedown']) window.addEventListener(e, stop, { passive: true })
    land()
    return stop
  }, [hash])
  return null
}

// FreeSewing's editor. At a baby's or toddler's measurements, a design whose safety review restricts an option (Onyx's
// zip) has only the allowed choices on its menu, a setting it doesn't allow is changed, and a note says why. The design
// itself couldn't be drafted otherwise (collection.mjs); this keeps what the menu shows in step with what is drawn
function LimitedEditor({ design, designs, Editor, useLocalStorageState }) {
  const { isBaby, disallowed, babyMenu } = require('../../../designs/lib/baby-limits.mjs')
  const Design = designs[design]
  const restrict = babyLimits[design]
  const config = editorConfig(design, Design)
  const [state, setState] = useLocalStorageState(config.stateKey, { defaultValue: {} })
  const baby = isBaby(state?.settings?.measurements)
  const shown = useMemo(() => (baby ? { ...designs, [design]: babyMenu(Design, restrict) } : designs), [baby])
  const wrong = baby ? Object.keys(disallowed(Design, restrict, state?.settings?.options)) : []
  useEffect(() => {
    if (!wrong.length) return
    setState((cur) => {
      const options = { ...(cur?.settings?.options ?? {}) }
      const right = disallowed(Design, restrict, options)
      for (const [o, v] of Object.entries(right)) {
        if (v === Design.patternConfig.options[o].dflt) delete options[o]
        else options[o] = v
      }
      return { ...(cur || {}), settings: { ...(cur?.settings || {}), options } }
    })
  }, [wrong.join()])
  const { i18n } = require('@site/src/lib/collection.mjs')
  const label = (key, plain) => i18n[design]?.en?.o?.[key]?.t || plain
  return (
    <>
      {baby ? (
        <div className="baby-limits" role="status">
          {Object.entries(restrict).map(([o, { allow, why }]) => (
            <p key={o}>
              <strong>
                At baby and toddler sizes, {label(o, o)} can only be {allow.map((v) => label(`${o}.${v}`, String(v))).join(' or ')}.
              </strong>{' '}
              {why} <a href="#safety-at-baby-sizes">Safety at baby sizes</a>
            </p>
          ))}
        </div>
      ) : null}
      <Editor design={design} localDesigns={shown} config={config} />
    </>
  )
}

export default function PatternEditor({ design, sizes: which, skip }) {
  return (
    <BrowserOnly fallback={<div className="pattern-editor">Loading the pattern tool…</div>}>
      {() => {
        const { Editor } = require('@freesewing/react/components/Editor')
        const { designs } = require('@site/src/lib/collection.mjs')
        const useLocalStorageState = require('use-local-storage-state').default
        const { patternStyle } = require('./patternStyle.mjs')
        return (
          <div className="pattern-editor">
            <style>{patternStyle}</style>
            <HashLanding />
            <SizePicker design={design} Design={designs[design]} useLocalStorageState={useLocalStorageState} which={which} skip={skip} />
            {babyLimits[design] ? (
              <LimitedEditor design={design} designs={designs} Editor={Editor} useLocalStorageState={useLocalStorageState} />
            ) : (
              <Editor design={design} localDesigns={designs} config={editorConfig(design, designs[design])} />
            )}
            <OtherSoftware design={design} Design={designs[design]} useLocalStorageState={useLocalStorageState} />
          </div>
        )
      }}
    </BrowserOnly>
  )
}
