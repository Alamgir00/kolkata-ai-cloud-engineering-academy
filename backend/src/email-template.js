const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])

export function makeEmail(kind, enquiry, from, adminEmail = '') {
  const reference = escapeHtml(enquiry.reference_id)
  const name = escapeHtml(enquiry.name)
  const course = escapeHtml(enquiry.course)
  if (kind === 'student') {
    const text = `Hello ${enquiry.name},\n\nThank you for contacting KACEA. We have received your enquiry about ${enquiry.course}.\n\nYour enquiry reference is ${enquiry.reference_id}. Please include it if you contact us about this request.\n\nKolkata AI & Cloud Engineering Academy`
    return {
      from,
      to: [enquiry.email],
      subject: `KACEA enquiry received · ${enquiry.reference_id}`,
      text,
      html: `<div style="font-family:Arial,sans-serif;color:#13253a;line-height:1.7;max-width:600px;margin:auto"><h1 style="color:#126ed4">Thank you for contacting KACEA</h1><p>Hello ${name},</p><p>We have received your enquiry about <strong>${course}</strong>.</p><p>Your enquiry reference is <strong>${reference}</strong>. Please include it if you contact us about this request.</p><p>Our team will follow up using the contact details you provided.</p><hr style="border:0;border-top:1px solid #dbe3ea"><p>Kolkata AI &amp; Cloud Engineering Academy<br>Learn Simply. Build Practically. Achieve Confidently.</p></div>`,
    }
  }
  if (kind === 'admin' && adminEmail) {
    const mobile = escapeHtml(enquiry.mobile)
    const email = escapeHtml(enquiry.email)
    const mode = escapeHtml(enquiry.learning_mode)
    const level = escapeHtml(enquiry.experience_level)
    const message = escapeHtml(enquiry.message || 'No additional message.')
    return {
      from,
      to: [adminEmail],
      subject: `New KACEA enquiry · ${enquiry.reference_id}`,
      text: `New student enquiry\nReference: ${enquiry.reference_id}\nName: ${enquiry.name}\nMobile: ${enquiry.mobile}\nEmail: ${enquiry.email}\nCourse: ${enquiry.course}\nLearning mode: ${enquiry.learning_mode}\nExperience: ${enquiry.experience_level}\nMessage: ${enquiry.message || 'No additional message.'}`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.7"><h1>New KACEA enquiry</h1><p>Reference: <strong>${reference}</strong></p><p>Name: ${name}<br>Mobile: ${mobile}<br>Email: ${email}<br>Course: ${course}<br>Learning mode: ${mode}<br>Experience: ${level}</p><p>Message: ${message}</p></div>`,
    }
  }
  throw new Error('Unsupported email type')
}

export function safeHtmlEscape(value) {
  return escapeHtml(value)
}
