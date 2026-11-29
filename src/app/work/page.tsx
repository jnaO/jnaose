import classNames from 'classnames'
import Image from 'next/image'

import forest from '@/assets/images/forest.jpg'
import ExternalIcon from '@/components/ExternalIcon/ExternalIcon'
import Ruler from '@/components/Ruler/Ruler'
import { SITE_NAME } from '@/constants'
import { projectNumber, projects } from '@/data/projects'

import styles from '../page.module.scss'
import { pageMetadata } from '../pageMetadata'
import workStyles from './work.module.scss'

export const metadata = pageMetadata({
  path: '/work',
  title: `work · ${SITE_NAME}`,
  description: `Sites, apps and packages built by ${SITE_NAME}`,
  image: forest
})

export default function Work() {
  return (
    <>
      {projects.map((project, i) => (
        <section
          key={project.slug}
          id={project.slug}
          className={workStyles.project}
        >
          {project.icon && (
            <Image
              src={project.icon}
              alt=""
              width={88}
              height={88}
              loading="eager"
              className={workStyles.icon}
            />
          )}
          <div className={workStyles.text}>
            <p className={workStyles.meta}>
              work · {projectNumber(i + 1)} /{' '}
              {projectNumber(projects.length)} ·{' '}
              {project.kind}
              {project.status && ` · ${project.status}`}
            </p>
            <h2 className={workStyles.heading}>
              {project.links.length === 1 ? (
                <a
                  className={classNames(
                    styles.link,
                    workStyles.name
                  )}
                  href={project.links[0].href}
                >
                  {project.name}
                </a>
              ) : (
                <span className={workStyles.name}>
                  {project.name}
                </span>
              )}
            </h2>
            <p className={workStyles.about}>
              {project.about}
            </p>
            {[
              ...project.links,
              ...(project.extraLinks ?? [])
            ].map(({ href, host }) => (
              <a
                key={href}
                className={styles.link}
                href={href}
              >
                {host}
                <ExternalIcon />
              </a>
            ))}
          </div>
        </section>
      ))}
      <Ruler
        label="Projects"
        items={projects.map(({ slug, name }) => ({
          id: slug,
          name
        }))}
      />
    </>
  )
}
