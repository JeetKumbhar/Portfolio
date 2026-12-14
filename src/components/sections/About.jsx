import { useRef } from 'react'
import { profile } from '@/data/profile'
import { useReveal } from '@/hooks/useReveal'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Section } from '@/components/layout/Section'
import { SectionHeading } from '@/components/layout/SectionHeading'
import { Placeholder } from '@/components/ui/Placeholder'
import { Portrait } from '@/components/ui/Portrait'

/** Editorial About: story on the left, portrait on the right (tablet/desktop), key facts underneath. */
export function About() {
  const { bio, mobileBio, portrait, role, education } = profile
  const isTabletOrDesktop = useMediaQuery('(min-width: 48rem)')
  const useContinuousPortrait = useMediaQuery('(min-width: 64rem) and (prefers-reduced-motion: no-preference)')
  const activeBio = !isTabletOrDesktop && mobileBio?.length ? mobileBio : bio
  const hasBio = activeBio.length > 0
  const sectionRef = useRef(null)
  useReveal(sectionRef)

  return (
    <Section ref={sectionRef} id="about" className="ambient-r relative isolate overflow-hidden">
      <div className="grid items-start gap-14 md:grid-cols-[1.15fr_1fr] md:gap-20">
        <div className="flex flex-col gap-10">
          <SectionHeading sectionId="about">About</SectionHeading>

          {hasBio ? (
            <div data-reveal data-reveal-delay="0.05" className="flex max-w-[60ch] flex-col gap-5 text-lg text-ink-muted">
              {activeBio.map((paragraph, index) => (
                // The first paragraph is the opening line, so it gets a larger, brighter style.
                <p key={paragraph} className={index === 0 ? 'text-lead text-ink' : undefined}>
                  {paragraph}
                </p>
              ))}
            </div>
          ) : (
            <div data-reveal data-reveal-delay="0.05" className="max-w-[60ch]">
              <Placeholder>
                Biography to be added. Jeet's own words go in <code>src/data/profile.js</code>.
              </Placeholder>
            </div>
          )}

          <dl data-reveal data-reveal-delay="0.1" className="grid max-w-[60ch] gap-8 border-t border-line pt-8">
            <div>
              <dt className="text-sm text-ink-muted">Role</dt>
              <dd className="mt-1 font-display text-2xl font-semibold">{role}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-muted">Education</dt>
              <dd className="mt-1">
                <span className="block font-display text-2xl font-semibold">{education.degree}</span>
                {/* Stacked blocks have no punctuation between them; this gives screen readers a pause. */}
                <span className="sr-only">, </span>
                <span className="mt-1 block text-ink-muted">
                  {education.institution}, {education.date}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {isTabletOrDesktop &&
          (useContinuousPortrait && portrait ? (
            /* Geometric landing slot for the single continuous portrait (never shifted by reveal or sticky). */
            <div
              data-about-portrait-slot
              aria-hidden="true"
              className="aspect-[4/5] w-full max-w-[27rem] lg:mt-4 lg:justify-self-end"
            />
          ) : (
            <div data-reveal data-reveal-delay="0.15" className="md:sticky md:top-28">
              <Portrait portrait={portrait} className="w-full max-w-[27rem] md:ml-auto" />
            </div>
          ))}
      </div>
    </Section>
  )
}
