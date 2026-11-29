import { describe, expect, it } from 'vitest'

import { siteSummary } from './siteSummary'

const line = (start: string) =>
  siteSummary()
    .split('\n')
    .find((l) => l.startsWith(start))

describe('siteSummary', () => {
  it('lists the work as sites, apps and packages', () => {
    expect(siteSummary()).toContain(
      'Sites, apps and packages'
    )
  })

  it('links newspaper image to its tool, npm and GitHub', () => {
    const entry = line('- [newspaper image](')
    expect(entry).toBeDefined()
    expect(entry).toMatch(
      /^- \[newspaper image\]\(https:\/\/newspaper-image\.jnao\.se\): npm package\. /
    )
    expect(entry).toContain(
      'Links: [npmjs.com](https://www.npmjs.com/package/newspaper-image), [github.com](https://github.com/jnaO/newspaper-image)'
    )
  })
})
