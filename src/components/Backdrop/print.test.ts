import { placeRect } from 'newspaper-image/core'
import { describe, expect, it } from 'vitest'

import {
  ART_PLACEMENT,
  LANDSCAPE,
  loadPress,
  MONO_PLACEMENT,
  PORTRAIT,
  PRINT_IN,
  pickArt,
  restScrollTop,
  SETTLED_FADE,
  sceneFade,
  sceneInMs,
  scrollFade,
  TOTAL_MS
} from './print'

describe('TOTAL_MS', () => {
  it('is one sweep plus one print', () => {
    expect(TOTAL_MS).toBe(830)
  })
})

describe('pickArt', () => {
  it('uses the portrait photo only when narrower than tall', () => {
    expect(pickArt(390, 844)).toBe(PORTRAIT)
    expect(pickArt(1280, 800)).toBe(LANDSCAPE)
    expect(pickArt(500, 500)).toBe(LANDSCAPE)
  })
})

describe('MONO_PLACEMENT', () => {
  it('fills the height of a wide viewport, anchored left', () => {
    // 100×100 image, 200×100 viewport → scale 2, overflow height.
    expect(
      placeRect(100, 100, 200, 100, MONO_PLACEMENT)
    ).toEqual({
      x: 0,
      y: -50,
      width: 200,
      height: 200
    })
  })

  it('fills the height of a tall viewport, cropping the right', () => {
    expect(
      placeRect(100, 100, 100, 300, MONO_PLACEMENT)
    ).toEqual({
      x: 0,
      y: 0,
      width: 300,
      height: 300
    })
  })
})

describe('ART_PLACEMENT', () => {
  it('maps the colour art onto the whole viewport, as .still', () => {
    expect(
      placeRect(400, 300, 1280, 800, ART_PLACEMENT)
    ).toEqual({
      x: 0,
      y: 0,
      width: 1280,
      height: 800
    })
  })
})

describe('restScrollTop', () => {
  it('is the scrollTop where the section ends at the scroller bottom', () => {
    // Scrolled 100, section bottom 1500 in a scroller at top 0, 800 tall.
    expect(restScrollTop(100, 1500, 0, 800)).toBe(800)
    // The same section measured from scrollTop 0.
    expect(restScrollTop(0, 1600, 0, 800)).toBe(800)
  })

  it('measures from the scroller, not the viewport', () => {
    expect(restScrollTop(0, 1650, 50, 800)).toBe(800)
  })
})

describe('scrollFade', () => {
  it('is printed at the top', () => {
    expect(scrollFade(0, 1600)).toBe(0)
  })

  it('is the clean photo at and past the end', () => {
    expect(scrollFade(1600, 1600)).toBe(1)
    expect(scrollFade(5000, 1600)).toBe(1)
  })

  it('eases in and out between', () => {
    expect(scrollFade(800, 1600)).toBeCloseTo(0.5)
    expect(scrollFade(400, 1600)).toBeCloseTo(0.15625)
    expect(scrollFade(1200, 1600)).toBeCloseTo(0.84375)
  })

  it('is the clean photo when the end is at the top', () => {
    expect(scrollFade(0, 0)).toBe(1)
  })
})

describe('sceneInMs', () => {
  it('takes PRINT_IN.sceneMs from the clean photo', () => {
    expect(sceneInMs(1)).toBe(PRINT_IN.sceneMs)
  })

  it('takes a share of it from part-way', () => {
    expect(sceneInMs(0.5)).toBe(PRINT_IN.sceneMs / 2)
  })

  it('takes nothing from the print', () => {
    expect(sceneInMs(0)).toBe(0)
  })
})

describe('sceneFade', () => {
  const ms = PRINT_IN.sceneMs

  it('starts at the fade it set off from', () => {
    expect(sceneFade(1, 0, 1)).toBe(1)
  })

  it('runs the fade down to 0 over sceneInMs', () => {
    expect(sceneFade(1, ms / 4, 1)).toBeCloseTo(0.75)
    expect(sceneFade(0.5, ms / 4, 1)).toBeCloseTo(0.25)
    expect(sceneFade(1, ms, 1)).toBe(0)
  })

  it('shows the scroll fade when it is lower', () => {
    expect(sceneFade(1, ms / 4, 0.4)).toBe(0.4)
  })

  it('holds 0 while the scroll fade is still above it', () => {
    expect(sceneFade(1, ms * 3, 0.6)).toBe(0)
    expect(sceneFade(0, 0, 0.2)).toBe(0)
  })

  it('lets go once the scroll fade settles at the top', () => {
    expect(sceneFade(1, ms, 0)).toBeNull()
    expect(sceneFade(1, ms, SETTLED_FADE)).toBeNull()
    expect(sceneFade(0, 0, 0)).toBeNull()
  })

  it('holds a settled scroll fade until the run is over', () => {
    expect(sceneFade(1, ms / 2, 0)).toBe(0)
  })

  it('holds before the first frame', () => {
    expect(sceneFade(0.8, -5, 1)).toBe(0.8)
  })
})

describe('loadPress', () => {
  it('is blank paper at the first print', () => {
    expect(loadPress(0)).toBe(0)
    expect(loadPress(-5)).toBe(0)
  })

  it('prints in over PRINT_IN.loadMs', () => {
    expect(loadPress(PRINT_IN.loadMs / 2)).toBeCloseTo(0.5)
    expect(loadPress(PRINT_IN.loadMs)).toBe(1)
    expect(loadPress(PRINT_IN.loadMs * 2)).toBe(1)
  })
})
