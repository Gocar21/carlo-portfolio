import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, CircleAlert, CircleCheck, Info, LoaderCircle, Send } from 'lucide-react'
import Container from './ui/Container'
import SectionHeading from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import Button from './ui/Button'
import Magnetic from './ui/Magnetic'
import SocialIcon, { prettyUrl } from './ui/SocialIcon'
import { contact, profile, socials } from '../data/profile'
import { useClock } from '../hooks/useClock'
import IdBadge from './IdBadge'
import RotatingBadge from './ui/RotatingBadge'
import { focusContactForm } from '../lib/events'

/**
 * Form delivery:
 * - If VITE_CONTACT_ENDPOINT is set (e.g. a Formspree URL), the form POSTs JSON there.
 * - Otherwise, if `contact.email` is set, it opens the visitor's email app with the message filled in.
 * - Otherwise, it explains that the form isn't connected yet.
 */
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT

const EMPTY = { name: '', email: '', subject: '', message: '' }

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (!values.subject.trim()) errors.subject = 'Please add a subject.'
  if (values.message.trim().length < 10) errors.message = 'Your message should be at least 10 characters.'
  return errors
}

const channels = [
  {
    id: 'email',
    label: 'Email',
    url: contact.email ? `mailto:${contact.email}` : '',
    display: contact.email,
  },
  ...socials,
  // The CV only shows up once profile.resume is set
  ...(profile.resume ? [{ id: 'resume', label: 'Résumé / CV', url: profile.resume, display: 'Download PDF' }] : []),
]

/** A contact link card (only rendered for channels that have a URL). */
function ChannelLink({ channel }) {
  const content = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-white/[0.03] text-muted transition-colors group-hover:border-accent/40 group-hover:text-fg">
        <SocialIcon id={channel.id} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-fg">{channel.label}</span>
        <span className="block truncate font-mono text-xs text-dim">
          {channel.display || prettyUrl(channel.url)}
        </span>
      </span>
    </>
  )

  const external = !channel.url.startsWith('mailto:')
  return (
    <a
      href={channel.url}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className="glow-card group flex items-center gap-4 rounded-xl border border-line bg-surface/40 p-3.5 transition-colors hover:border-white/15 hover:bg-white/[0.03]"
    >
      {content}
      <ArrowUpRight
        className="size-4 text-dim transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
        aria-hidden="true"
      />
    </a>
  )
}

/** Input with a label that sits inside the box and floats up when you focus or type. */
function Field({ id, label, error, as = 'input', ...props }) {
  const Tag = as
  const describedBy = error ? id + '-error' : undefined
  const isArea = as === 'textarea'
  return (
    <div>
      <div className="relative">
        <Tag
          id={id}
          name={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={[
            'peer w-full rounded-lg border bg-ink/60 px-4 text-base text-fg transition-[border-color,box-shadow] outline-none focus:ring-4 sm:text-[15px]',
            isArea ? 'min-h-36 resize-y pt-7 pb-3' : 'h-14 pt-5',
            error
              ? 'border-bug/60 focus:border-bug focus:ring-bug/15'
              : 'border-line hover:border-white/15 focus:border-accent/70 focus:ring-accent/15',
          ].join(' ')}
          {...props}
          placeholder=" "
        />
        <label
          htmlFor={id}
          className={[
            'pointer-events-none absolute left-4 text-base text-dim transition-all duration-200 sm:text-[15px]',
            isArea ? 'top-4' : 'top-1/2 -translate-y-1/2',
            'peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:tracking-wide',
            'peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:tracking-wide',
            error ? 'peer-focus:text-bug' : 'peer-focus:text-accent',
          ].join(' ')}
        >
          {label}
        </label>
      </div>
      {error && (
        <p id={describedBy} className="mt-1.5 text-xs text-bug">
          {error}
        </p>
      )}
    </div>
  )
}

const statusStyles = {
  success: { icon: CircleCheck, cls: 'border-ok/25 bg-ok/[0.06] text-ok' },
  error: { icon: CircleAlert, cls: 'border-bug/25 bg-bug/[0.06] text-bug' },
  info: { icon: Info, cls: 'border-accent/25 bg-accent/[0.06] text-fg/85' },
}

export default function Contact() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null) // { type, message }
  const sending = status?.type === 'sending'
  const [planes, setPlanes] = useState(0) // a paper plane flies off on each successful send
  const time = useClock(profile.timeZone)

  const update = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    if (errors[name]) setErrors((errs) => ({ ...errs, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const found = validate(values)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      form.elements[firstInvalid]?.focus()
      return
    }
    // Honeypot: real visitors never fill this hidden field
    if (form.elements._gotcha?.value) return

    if (!ENDPOINT) {
      if (contact.email) {
        const body = `${values.message}\n\n${values.name} (${values.email})`
        window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(body)}`
        setStatus({ type: 'success', message: 'Your email app should open with the message ready to send.' })
        setPlanes((n) => n + 1)
      } else {
        setStatus({
          type: 'info',
          message: "This form isn't connected to an email service yet. Please reach out through the links on this page.",
        })
      }
      return
    }

    setStatus({ type: 'sending' })
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(values),
      })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      setValues(EMPTY)
      setStatus({ type: 'success', message: "Thanks! Your message has been sent. I'll get back to you soon." })
      setPlanes((n) => n + 1)
    } catch {
      setStatus({ type: 'error', message: 'Something went wrong while sending. Please try again in a moment.' })
    }
  }

  const StatusIcon = status && statusStyles[status.type]?.icon

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-24 md:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-[420px] w-[900px] max-w-[160vw] -translate-x-1/2 translate-y-1/2 rounded-full bg-accent/[0.08] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-40 size-[420px] rounded-full bg-warm/[0.05] blur-[130px]"
      />
      <Container className="relative">
        <div className="flex items-end justify-between gap-10">
          <SectionHeading
            id="contact-title"
            index="07"
            label="Contact"
            title="Let's Build Something *Together.*"
            description="Have a project idea, collaboration opportunity, or just want to talk about technology? Feel free to reach out."
          />
          <Reveal delay={0.15} className="mb-16 hidden lg:block">
            <RotatingBadge
              text={`${profile.status ? `${profile.status} ✦ ` : ''}Let's talk ✦ `}
              label="Write me a message"
              onClick={focusContactForm}
            />
          </Reveal>
        </div>

        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* The ID badge hangs here: drag it, flip it, or use "Say hi" on the back */}
          <Reveal className="order-2 min-w-0 lg:order-1">
            <IdBadge />
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 font-mono text-[11px] text-dim">
              <span>Based in {profile.location}</span>
              <span aria-hidden="true">·</span>
              <span>
                local time <span className="text-fg/80 tabular-nums">{time}</span> GMT+8
              </span>
            </p>
          </Reveal>

          <div className="order-1 min-w-0 lg:order-2">
          <Reveal delay={0.08}>
            <form
              id="contact-form"
              onSubmit={handleSubmit}
              noValidate
              className="border-beam relative rounded-2xl border border-line bg-surface/60 p-6 backdrop-blur-sm sm:p-8"
              aria-describedby={status?.message ? 'form-status' : undefined}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="name" label="Name" autoComplete="name" value={values.name} onChange={update} error={errors.name} />
                <Field id="email" label="Email" type="email" autoComplete="email" value={values.email} onChange={update} error={errors.email} />
              </div>
              <div className="mt-5">
                <Field id="subject" label="Subject" value={values.subject} onChange={update} error={errors.subject} />
              </div>
              <div className="mt-5">
                <Field id="message" label="Message" as="textarea" rows={5} value={values.message} onChange={update} error={errors.message} />
              </div>

              {/* Spam honeypot, hidden from people and screen readers */}
              <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              <div className="mt-7 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-dim">All fields are required.</p>
                <Magnetic className="w-full sm:w-auto">
                  <Button type="submit" size="lg" disabled={sending} className="w-full">
                    {sending ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </Magnetic>
              </div>

              {planes > 0 && (
                <motion.span
                  key={planes}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-10 bottom-24 text-accent"
                  initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
                  animate={{ x: 240, y: -280, opacity: 0, rotate: -18, scale: 0.6 }}
                  transition={{ duration: 1.3, ease: [0.5, 0, 0.75, 0] }}
                >
                  <Send className="size-7" />
                </motion.span>
              )}

              <div aria-live="polite" id="form-status">
                <AnimatePresence>
                  {status?.message && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`mt-5 flex items-start gap-2.5 rounded-lg border p-3.5 text-sm ${statusStyles[status.type].cls}`}
                    >
                      <StatusIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      {status.message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </Reveal>

          <Reveal delay={0.12} className="mt-10">
            <h3 className="label-caps mb-5 flex items-center gap-4 text-dim">
              Find me online
              <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
            </h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {channels.filter((channel) => channel.url).map((channel) => (
                <li key={channel.id}>
                  <ChannelLink channel={channel} />
                </li>
              ))}
            </ul>
          </Reveal>
          </div>
        </div>
      </Container>
    </section>
  )
}
