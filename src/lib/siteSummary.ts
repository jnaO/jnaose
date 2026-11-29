import {
  CONTACT_EMAIL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL
} from '@/constants'
import { music } from '@/data/music'
import { type ProjectLink, projects } from '@/data/projects'

const hostLinks = (links: ProjectLink[]) =>
  links
    .map(({ href, host }) => `[${host}](${href})`)
    .join(', ')

// Markdown summary of the whole site, served by /llms.txt and /index.md.
export function siteSummary() {
  const work = projects.map(
    ({ name, links, extraLinks, kind, status, about }) => {
      const meta = [kind, status].filter(Boolean).join(', ')
      const extra = extraLinks?.length
        ? ` Links: ${hostLinks(extraLinks)}`
        : ''
      if (links.length === 1)
        return `- [${name}](${links[0].href}): ${meta}. ${about}${extra}`
      return `- ${name}: ${meta}. ${about} Sites: ${hostLinks(links)}${extra}`
    }
  )
  const releases = Object.values(music).map(
    ({ name, href }) => `- [${name}](${href})`
  )

  const body = [
    `# ${SITE_NAME}`,
    `> ${SITE_DESCRIPTION}`,
    '## Work',
    `Sites, apps and packages, also listed at ${new URL('/work', SITE_URL)}`,
    work.join('\n'),
    '## Music',
    releases.join('\n'),
    '## Contact',
    `- [Email](mailto:${CONTACT_EMAIL})`
  ].join('\n\n')

  return `${body}\n`
}
