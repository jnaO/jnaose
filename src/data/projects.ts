import type { StaticImageData } from 'next/image'

import areClimbing from '@/assets/images/projects/are-climbing.png'
import bakersmaths from '@/assets/images/projects/bakersmaths.png'
import hangboardBuzzer from '@/assets/images/projects/hangboard-buzzer.png'
import martakei from '@/assets/images/projects/martakei.png'
import newspaperImage from '@/assets/images/projects/newspaper-image.png'
import showMeTheMoney from '@/assets/images/projects/show-me-the-money.png'

export interface ProjectLink {
  href: string
  host: string
}

export interface Project {
  slug: string
  name: string
  links: ProjectLink[]
  // Linked after `links`; the name links only when `links` has one entry.
  extraLinks?: ProjectLink[]
  kind: string
  icon?: StaticImageData
  about: string
  // Shown after the kind in the project's meta line, e.g. 'in review'.
  status?: string
}

// Two-digit project number, e.g. 3 → "03".
export const projectNumber = (n: number) =>
  String(n).padStart(2, '0')

export const projects: Project[] = [
  {
    slug: 'marta-kei',
    name: 'marta_kei_',
    links: [
      { href: 'https://martakei.com', host: 'martakei.com' }
    ],
    kind: 'site',
    icon: martakei,
    about:
      'A home for Marta’s art, workshops and creative rituals. I built it end to end: she runs it all herself, sells artworks and workshop seats through Stripe checkout in two currencies, and the site speaks English, Swedish and Polish.'
  },
  {
    slug: 'hangboard-buzzer',
    name: 'hangboard buzzer',
    links: [
      {
        href: 'https://hangboard-buzzer.jnao.se',
        host: 'hangboard-buzzer.jnao.se'
      }
    ],
    kind: 'iPhone app',
    icon: hangboardBuzzer,
    about:
      'An interval timer for hangboard training. Set up your hangs once, press start, and it counts you through every hang and rest with sound and haptics, logs the session to Apple Health, and ends with an arcade round on a Game Center leaderboard. Free, no ads, no account, no data collected. You can download it from the Apple App Store.'
  },
  {
    slug: 'bakers-maths',
    name: 'bakers maths',
    links: [
      {
        href: 'https://bakersmaths.com',
        host: 'bakersmaths.com'
      }
    ],
    kind: 'web app',
    icon: bakersmaths,
    about:
      'A bread recipe library and baking calculator: sourdough recipes with baker’s percentages, and live bakes you follow step by step. It began as my own rabbit hole as a forgetful sourdough baker, so it catches you up on folds you forgot to time, and installed on your phone it buzzes your wrist when a timer ends.'
  },
  {
    slug: 'show-me-the-money',
    name: 'show me the money',
    links: [
      {
        href: 'https://showmethemoney.jnao.se',
        host: 'showmethemoney.jnao.se'
      }
    ],
    kind: 'Mac app',
    icon: showMeTheMoney,
    about:
      'Personal finance that never leaves your Mac. Import your bank exports, let patterns categorise every transaction, plan with envelopes, and trace where the money goes on visual dashboards: no account, no sync, no tracking. You can download it from the Apple App Store.'
  },
  {
    slug: 'climbing-are',
    name: 'åre climbing',
    links: [
      {
        href: 'https://välaberget.se',
        host: 'välaberget.se'
      },
      {
        href: 'https://lillahelvetet.jnao.se',
        host: 'lillahelvetet.jnao.se'
      }
    ],
    kind: 'sites',
    icon: areClimbing,
    about:
      'Guides to two crags in the Åre region of Sweden, Väjaberget and Lilla Helvetet. Each site has a short introduction to the crag, an interactive topo, and a description of how to find your way there.'
  },
  {
    slug: 'newspaper-image',
    name: 'newspaper image',
    links: [
      {
        href: 'https://newspaper-image.jnao.se',
        host: 'newspaper-image.jnao.se'
      }
    ],
    extraLinks: [
      {
        href: 'https://www.npmjs.com/package/newspaper-image',
        host: 'npmjs.com'
      },
      {
        href: 'https://github.com/jnaO/newspaper-image',
        host: 'github.com'
      }
    ],
    kind: 'npm package',
    icon: newspaperImage,
    about:
      'The newspaper print behind this site’s backgrounds, as an npm package: any photo printed in CMYK halftone dots on newsprint, swept in from another image and dissolved back to the clean photo. Tune a print in the settings tool, copy its settings, and pass them to the React component.'
  }
]
