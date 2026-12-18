'use client'

import { toast } from '@payloadcms/ui'
import { useEffect, type ReactNode } from 'react'

/**
 * Kép beillesztése a vágólapról (Ctrl+V / Cmd+V) az adminban.
 *
 * A Payload ezt magától csak akkor kezeli, ha a fókusz épp a feltöltőmezőn van,
 * illetve a szövegszerkesztőben csak akkor, ha a vágólapon nincs HTML. A böngészőből
 * („Kép másolása”, pl. Facebookról) másolt képnél viszont van HTML is (egy <img> a
 * Facebook szerverére mutató címmel), amit a szerkesztő CORS miatt nem tud letölteni.
 *
 * Ez a figyelő:
 *  1. a szövegszerkesztőben a csak képet tartalmazó beillesztésből eldobja a HTML-t,
 *     így a kép fájlként kerül feltöltésre (a Payload saját tömeges feltöltő ablakával);
 *  2. a szerkesztőn kívül (szövegmezőben csak ha a vágólapon nincs szöveg) a képet a megfelelő feltöltőmezőbe teszi:
 *     a nyitott ablak (pl. „Új létrehozása”) mezőjébe, egyébként az oldal egyetlen üres
 *     képmezőjébe, vagy ha több van, abba, amelyikre a felhasználó utoljára kattintott.
 */

const handled = new WeakSet<Event>()

const imageFiles = (dt: DataTransfer | null): File[] =>
  dt ? Array.from(dt.files).filter((f) => f.type.startsWith('image/')) : []

/** Csak a fájlokat tartalmazó, új vágólap-esemény (Safari ezt nem tudja: ott null). */
const pasteEventWith = (files: File[]): ClipboardEvent | null => {
  try {
    const dt = new DataTransfer()
    files.forEach((f, i) => {
      // A vágólapról jövő kép neve mindig „image.png”: adjunk neki beszédesebbet.
      const ext = f.type.split('/')[1]?.replace('jpeg', 'jpg') || 'png'
      const name = /^image\.\w+$/.test(f.name)
        ? `beillesztett-kep-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}${files.length > 1 ? `-${i + 1}` : ''}.${ext}`
        : f.name
      dt.items.add(new File([f], name, { type: f.type, lastModified: f.lastModified }))
    })
    const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
    return ev.clipboardData?.files?.length ? ev : null
  } catch {
    return null
  }
}

const htmlHasText = (html: string): boolean => {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return Boolean(doc.body.textContent?.replace(/\s+/g, ''))
}

const isVisible = (el: Element) => el.getClientRects().length > 0

/** A legfelső nyitott ablak (drawer), ha van; különben az egész oldal. */
const topLayer = (): ParentNode => {
  const open = Array.from(document.querySelectorAll('.drawer--is-open')).filter(isVisible)
  return open[open.length - 1] ?? document
}

let lastZone: Element | null = null

const onPointerDown = (e: PointerEvent) => {
  const zone = (e.target as Element | null)?.closest?.('.dropzone')
  if (zone) lastZone = zone
}

const onPaste = (e: ClipboardEvent) => {
  if (handled.has(e)) return
  const files = imageFiles(e.clipboardData)
  if (!files.length) return
  const target = e.target instanceof Element ? e.target : null

  // 1. Szövegszerkesztő (Lexical)
  const editor = target?.closest('[data-lexical-editor="true"]')
  if (editor) {
    const dt = e.clipboardData!
    if (!dt.types.includes('text/html')) return // ezt a Payload magától kezeli
    if (htmlHasText(dt.getData('text/html'))) return // szöveg + kép: maradjon a szokásos beillesztés
    const clean = pasteEventWith(files)
    if (!clean) return
    e.preventDefault()
    e.stopImmediatePropagation()
    handled.add(clean)
    editor.dispatchEvent(clean)
    return
  }

  // 2. Szöveges mezőben a szokásos beillesztés marad, ha a vágólapon szöveg is van.
  const text = e.clipboardData?.getData('text/plain').trim()
  if (text && target?.closest('input, textarea, [contenteditable="true"], .code-editor')) return
  // A Payload feltöltőmezője magától kezeli, ha a fókusz benne van.
  if (target?.closest('.dropzone')) return

  // 3. Feltöltőmező keresése
  const layer = topLayer()
  const zones = Array.from(layer.querySelectorAll('.dropzone')).filter(isVisible)
  let zone: Element | undefined
  if (zones.length === 1) zone = zones[0]
  else if (lastZone && zones.includes(lastZone)) zone = lastZone

  if (!zone) {
    if (zones.length > 1) {
      toast.info(
        'Több képmező is van itt. Kattints arra, ahova a képet szánod, aztán illeszd be újra.',
      )
    }
    return
  }

  e.preventDefault()
  e.stopImmediatePropagation()
  const clean = pasteEventWith(files)
  if (clean) {
    handled.add(clean)
    zone.dispatchEvent(clean)
    return
  }
  // Tartalék (pl. Safari): a mező rejtett fájlválasztójába tesszük a képet.
  const input = zone.querySelector<HTMLInputElement>('input[type="file"]')
  if (input) {
    const dt = new DataTransfer()
    files.forEach((f) => dt.items.add(f))
    input.files = dt.files
    input.dispatchEvent(new Event('change', { bubbles: true }))
  } else {
    toast.error(
      'Ebben a böngészőben a beillesztés itt nem működik. Húzd be a képet, vagy válaszd ki a fájlt.',
    )
  }
}

export const PasteImageProvider = ({ children }: { children?: ReactNode }) => {
  useEffect(() => {
    window.addEventListener('paste', onPaste, true)
    window.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      window.removeEventListener('paste', onPaste, true)
      window.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [])
  return <>{children}</>
}
