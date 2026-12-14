const courseNames = new Set([
  'Advanced AI Engineering',
  'Production AI Engineering',
  // Keep aliases accepted while browser caches or previously opened forms age out.
  'AI Engineering with Python',
  'Agentic AI Engineering',
  'AI Agent Development',
  'DevOps & SRE Engineering',
  'Cloud & Multi-Cloud Engineering',
  'Demo registration',
  'Not selected',
])
const learningModes = new Set(['To discuss', 'Classroom', 'Online', 'Hybrid'])
const experienceLevels = new Set(['To discuss', 'Beginner', 'Student / fresher', 'Working professional', 'Experienced engineer'])

export function validateEnquiry(input) {
  const fields = {}
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, fields: { form: 'Invalid request body.' } }

  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const mobile = typeof input.mobile === 'string' ? input.mobile.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const course = typeof input.course === 'string' && input.course.trim() ? input.course.trim() : 'Not selected'
  const learningMode = typeof input.learningMode === 'string' ? input.learningMode : 'To discuss'
  const experienceLevel = typeof input.experienceLevel === 'string' ? input.experienceLevel : 'To discuss'
  const message = typeof input.message === 'string' ? input.message.trim() : ''

  if (name.length < 2 || name.length > 120) fields.name = 'Enter a name between 2 and 120 characters.'
  if (!/^\+?[0-9]{10,15}$/.test(mobile)) fields.mobile = 'Enter 10 to 15 digits, with an optional leading +.'
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = 'Enter a valid email address.'
  if (!courseNames.has(course)) fields.course = 'Choose one of the listed KACEA programs.'
  if (!learningModes.has(learningMode)) fields.learningMode = 'Choose a valid learning mode.'
  if (!experienceLevels.has(experienceLevel)) fields.experienceLevel = 'Choose a valid experience level.'
  if (message.length > 2000) fields.message = 'Keep your message under 2,000 characters.'
  if (input.consent !== true) fields.consent = 'Consent is required to respond to this enquiry.'

  if (Object.keys(fields).length) return { ok: false, fields }
  return { ok: true, value: { name, mobile, email, course, learningMode, experienceLevel, message, consent: true } }
}

export function validSubmissionKey(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{16,128}$/.test(value)
}

export function validReferenceId(value) {
  return typeof value === 'string' && /^KACEA-[0-9A-F-]{36}$/i.test(value)
}
