import {
  createPrinter,
  revealTime
} from 'newspaper-image/core'

import { SCROLLER_ID } from '@/constants'
import { publish } from '@/lib/backdropFrame'

import {
  ART_PLACEMENT,
  FADE_END_SEGMENT,
  LEAVE_SPEED,
  loadPress,
  MONO_PLACEMENT,
  PRINT,
  PRINT_IN,
  restScrollTop,
  sceneFade,
  sceneInMs,
  scrollFade,
  TOTAL_MS
} from './print'

export interface BackdropPrint {
  setMono(img: HTMLImageElement): void
  // `art` from paintArt at the w×h viewport snapshot.
  setArt(art: HTMLCanvasElement, w: number, h: number): void
  // Runs the fade to 0 (sceneFade), then the clock to the colour's
  // end; jumps there when `animate` is false or there is no printer.
  reveal(colour: boolean, animate: boolean): void
  // A redraw on the next frame (resize, scroll); skipped when the
  // time, fade, viewport and dpr all match the last draw.
  request(): void
  dispose(): void
}

// The scroll fade now. Pages render their segments as the scroller's
// direct <section> children (page.tsx, work/page.tsx); the fade ends
// at the snap rest of the FADE_END_SEGMENT-th, else the last.
function readFade() {
  const scroller = document.getElementById(SCROLLER_ID)
  if (!scroller) return 0
  const sections = scroller.querySelectorAll(
    ':scope > section'
  )
  const section =
    sections[
      Math.min(FADE_END_SEGMENT, sections.length) - 1
    ]
  if (!section) return 0
  const end = restScrollTop(
    scroller.scrollTop,
    section.getBoundingClientRect().bottom,
    scroller.getBoundingClientRect().top,
    scroller.clientHeight
  )
  return scrollFade(scroller.scrollTop, end)
}

export interface BackdropPrintEvents {
  // Whether the canvas holds a print.
  onPainted(painted: boolean): void
  // Once, when the paper cover is to go: at the first print, at once
  // without a printer, on a lost context or after PRINT_IN.coverMs.
  onUncover(): void
}

// Drives the Backdrop canvas's printer from one reveal clock and
// publishes every draw to backdropFrame.
export function createBackdropPrint(
  canvas: HTMLCanvasElement,
  { onPainted, onUncover }: BackdropPrintEvents
): BackdropPrint {
  let art: {
    canvas: HTMLCanvasElement
    w: number
    h: number
  } | null = null
  let time = 0
  // A scene change's print-in, until sceneFade lets go.
  let scene: { from: number; t0: number } | null = null
  let press = 0
  let covered = true
  let coverTimer = 0
  let last = ''
  let tickFrame = 0
  let pressFrame = 0
  let requestFrame = 0

  const shownFade = () => {
    const real = readFade()
    if (!scene) return real
    const fade = sceneFade(
      scene.from,
      performance.now() - scene.t0,
      real
    )
    if (fade === null) scene = null
    return fade ?? real
  }

  const uncover = () => {
    if (!covered) return
    covered = false
    window.clearTimeout(coverTimer)
    onUncover()
  }
  const pressIn = () => {
    const t0 = performance.now()
    const tick = (now: number) => {
      press = loadPress(now - t0)
      draw()
      if (press < 1)
        pressFrame = requestAnimationFrame(tick)
    }
    pressFrame = requestAnimationFrame(tick)
  }

  const draw = () => {
    if (!art) return
    const W = window.innerWidth
    const H = window.innerHeight
    const dpr = window.devicePixelRatio || 1
    const fade = shownFade()
    const key = [time, fade, press, W, H, dpr].join()
    if (key === last) return
    last = key
    if (printer) {
      const cw = Math.round(W * dpr)
      const ch = Math.round(H * dpr)
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw
        canvas.height = ch
      }
      const drawn = printer.draw(
        { W, H, origin: [0, 0], dpr },
        { time, fade, press }
      )
      if (drawn) {
        onPainted(true)
        if (covered) {
          uncover()
          pressIn()
        }
      }
    }
    publish({
      art: art.canvas,
      time,
      fade,
      w: art.w,
      h: art.h
    })
  }
  const redraw = () => {
    last = ''
    draw()
  }

  const printer = createPrinter(canvas, {
    settings: PRINT,
    onLost: () => {
      onPainted(false)
      uncover()
    },
    onRestore: redraw
  })
  if (printer)
    coverTimer = window.setTimeout(() => {
      press = 1
      uncover()
    }, PRINT_IN.coverMs)
  else uncover()

  return {
    setMono(img) {
      printer?.setFrom(img, MONO_PLACEMENT)
      redraw()
    },
    setArt(source, w, h) {
      art = { canvas: source, w, h }
      printer?.setTo(source, ART_PLACEMENT)
      redraw()
    },
    reveal(colour, animate) {
      cancelAnimationFrame(tickFrame)
      const target = colour ? TOTAL_MS : 0
      if (!animate || !printer) {
        scene = null
        time = target
        draw()
        return
      }
      const from = time
      const t0 = performance.now()
      const fade = shownFade()
      const wait = sceneInMs(fade)
      scene = { from: fade, t0 }
      const tick = (now: number) => {
        time = revealTime(
          from,
          colour,
          now - t0 - wait,
          TOTAL_MS,
          LEAVE_SPEED
        )
        draw()
        if (time !== target || now - t0 < wait)
          tickFrame = requestAnimationFrame(tick)
      }
      tickFrame = requestAnimationFrame(tick)
    },
    request() {
      cancelAnimationFrame(requestFrame)
      requestFrame = requestAnimationFrame(draw)
    },
    dispose() {
      window.clearTimeout(coverTimer)
      cancelAnimationFrame(tickFrame)
      cancelAnimationFrame(pressFrame)
      cancelAnimationFrame(requestFrame)
      printer?.dispose()
    }
  }
}
