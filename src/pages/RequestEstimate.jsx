import React, { useRef, useState } from 'react';
import { COMPANY, SERVICES } from '../data.js';
import { Link } from 'react-router-dom';
import ServiceIcon from '../components/ServiceIcon.jsx';
import { trackEvent } from '../analytics.js';
import { sendToFormspree, openMailto } from '../forms.js';

const STEP_LABELS = ['Project', 'Details', 'Contact'];
const TIMELINES = ['As soon as possible', 'Within the next month', '1–3 months', 'Just exploring options'];
const PROPERTY_TYPES = ['Residential', 'Commercial'];
const MAX_FILE_MB = 10;

const EMPTY_FORM = {
  service: '',
  timeline: '',
  propertyType: '',
  area: '',
  details: '',
  attachment: null,
  name: '',
  email: '',
  phone: '',
  contactMethod: 'Email',
};

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Stepper({ step }) {
  return (
    <div className="stepper">
      {STEP_LABELS.map((label, i) => {
        const n = i + 1;
        const state = step === n ? 'current' : step > n ? 'done' : '';
        return (
          <div className={`stepper-item ${state}`} key={label}>
            <span className="stepper-dot">{step > n ? '✓' : n}</span>
            <span className="stepper-label">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function RequestEstimate() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef(null);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const started = useRef(false);
  const next = () => {
    // estimate_start: someone finished step 1 (picked a service). Compared
    // with generate_lead it shows how many people drop off part way through.
    if (!started.current) {
      started.current = true;
      trackEvent('estimate_start', { service: form.service });
    }
    setStep((s) => Math.min(s + 1, 3));
  };
  const back = () => setStep((s) => Math.max(s - 1, 1));

  function handleFileChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError(`That file is over ${MAX_FILE_MB}MB — please choose a smaller photo or PDF.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setFileError('');
    update('attachment', file);
  }

  function removeFile() {
    update('attachment', null);
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  // Sends through Formspree when it's set up (see src/forms.js); otherwise
  // opens the visitor's email app with the request filled in.
  async function handleSubmit(e) {
    e.preventDefault();
    if (sending) return;
    const subject = `Estimate request: ${form.service} (${form.name})`;
    const sendsFile = form.attachment && COMPANY.formspreeUploads;
    const fields = {
      Service: form.service,
      Timeline: form.timeline,
      'Property type': form.propertyType,
      Area: form.area,
      Details: form.details,
      Attachment: form.attachment && !sendsFile ? `${form.attachment.name} (not uploaded, ask the customer to email it)` : '',
      Name: form.name,
      Email: form.email,
      Phone: form.phone,
      'Preferred contact': form.contactMethod,
    };
    setSending(true);
    const sent = await sendToFormspree({ subject, replyTo: form.email, fields, file: form.attachment });
    setSending(false);
    trackEvent('generate_lead', { form_name: 'estimate', service: form.service });
    if (sent) {
      setSubmitted('sent');
    } else {
      if (form.attachment) fields.Attachment = `${form.attachment.name} (please attach it to this email)`;
      openMailto({ subject, fields });
      setSubmitted('mailto');
    }
  }

  if (submitted) {
    return (
      <>
        <section className="page-hero">
          <div className="container">
            <p className="hero-eyebrow">{COMPANY.shortName}</p>
          <h1>Request an Estimate</h1>
            <p>Tell us about your project and we'll follow up with a straightforward estimate.</p>
          </div>
        </section>
        <section className="block">
          <div className="container" style={{ maxWidth: 680 }}>
            <div className="wizard-card estimate-success">
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10.5" stroke="#C0762A" strokeWidth="1.6" />
                <path d="M7.5 12.5 L10.5 15.5 L16.5 8.5" stroke="#C0762A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {submitted === 'sent' ? (
                <>
                  <h2>Thanks{form.name ? `, ${form.name.split(' ')[0]}` : ''} — we've got it.</h2>
                  <p className="section-subheading" style={{ margin: '0 auto 24px' }}>
                    We'll review your project and get back to you by {form.contactMethod.toLowerCase()} within one
                    business day with next steps.
                    {form.attachment && !COMPANY.formspreeUploads && <> Please email your photo or PDF to <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> so we can take a look.</>}
                  </p>
                </>
              ) : (
                <>
                  <h2>Almost done{form.name ? `, ${form.name.split(' ')[0]}` : ''} — just hit send.</h2>
                  <p className="section-subheading" style={{ margin: '0 auto 24px' }}>
                    Your email app should have opened with your request filled in. Press send and we'll get back to
                    you by {form.contactMethod.toLowerCase()} within one business day.
                    {form.attachment && ' Remember to attach your photo or PDF before sending.'}
                  </p>
                </>
              )}
              <dl className="estimate-summary">
                {form.service && (<><dt>Service</dt><dd>{form.service}</dd></>)}
                {form.timeline && (<><dt>Timeline</dt><dd>{form.timeline}</dd></>)}
                {form.propertyType && (<><dt>Property type</dt><dd>{form.propertyType}</dd></>)}
                {form.area && (<><dt>Area</dt><dd>{form.area}</dd></>)}
                {form.details && (<><dt>Details</dt><dd>{form.details}</dd></>)}
                {form.attachment && (<><dt>Attachment</dt><dd>{form.attachment.name}</dd></>)}
                <dt>Contact</dt>
                <dd>{form.name} &middot; {form.email}{form.phone ? ` · ${form.phone}` : ''}</dd>
              </dl>
              <p style={{ color: 'var(--gray)' }}>
                {submitted === 'sent' ? 'Need to reach us sooner? Call' : <>Email app didn't open? Send these details to <a href={`mailto:${COMPANY.email}`} style={{ color: 'var(--steel)', fontWeight: 600 }}>{COMPANY.email}</a> or call</>}{' '} <a href={COMPANY.phoneHref} style={{ color: 'var(--steel)', fontWeight: 600 }}>{COMPANY.phone}</a>.
              </p>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="hero-eyebrow">{COMPANY.shortName}</p>
          <h1>Request an Estimate</h1>
          <p>A few quick questions so we can give you an accurate, free estimate based on your project specs or drawings.</p>
        </div>
      </section>

      <section className="block">
        <div className="container" style={{ maxWidth: 720 }}>
          <div className="how-it-works">
            <div className="how-it-works-item">
              <span className="how-it-works-badge">1</span>
              <p>Tell us about your project</p>
            </div>
            <div className="how-it-works-item">
              <span className="how-it-works-badge">2</span>
              <p>We review &amp; call you back</p>
            </div>
            <div className="how-it-works-item">
              <span className="how-it-works-badge">3</span>
              <p>Free estimate from your project specs</p>
            </div>
          </div>

          <p className="scope-note">{COMPANY.scopeNote}</p>

          <div className="wizard-card">
            <Stepper step={step} />

            <form
              className="contact-form"
              onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); next(); }}
            >
              {step === 1 && (
                <>
                  <label id="service-label">What do you need help with?</label>
                  <div className="option-grid" role="group" aria-labelledby="service-label">
                    {SERVICES.map((s) => (
                      <button
                        type="button"
                        key={s.title}
                        className={`option-card${form.service === s.title ? ' selected' : ''}`}
                        aria-pressed={form.service === s.title}
                        onClick={() => update('service', s.title)}
                      >
                        <ServiceIcon name={s.icon} size={26} />
                        <span>{s.title}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`option-card${form.service === "Not sure yet" ? ' selected' : ''}`}
                      aria-pressed={form.service === 'Not sure yet'}
                      onClick={() => update('service', 'Not sure yet')}
                    >
                      <span>Not sure yet</span>
                    </button>
                  </div>

                  <div className="wizard-actions">
                    <span />
                    <button className="btn btn-primary" type="submit" disabled={!form.service}>Next</button>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <label htmlFor="timeline">When are you looking to start?</label>
                  <select id="timeline" value={form.timeline} onChange={(e) => update('timeline', e.target.value)} required>
                    <option value="" disabled>Select a timeline</option>
                    {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>

                  <label id="property-label">Property type</label>
                  <div className="pill-group" role="group" aria-labelledby="property-label">
                    {PROPERTY_TYPES.map((p) => (
                      <button
                        type="button"
                        key={p}
                        className={`pill${form.propertyType === p ? ' selected' : ''}`}
                        aria-pressed={form.propertyType === p}
                        onClick={() => update('propertyType', p)}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <label htmlFor="area">Area</label>
                  <select id="area" value={form.area} onChange={(e) => update('area', e.target.value)}>
                    <option value="" disabled>Select an area</option>
                    {COMPANY.serviceAreas.map((a) => <option key={a} value={a}>{a}</option>)}
                    <option value="Other">Other</option>
                  </select>

                  <label htmlFor="details">Anything else we should know? (optional)</label>
                  <textarea
                    id="details"
                    value={form.details}
                    onChange={(e) => update('details', e.target.value)}
                    placeholder="Rough size, specific finishes in mind, etc."
                  />

                  {/* The form service (Formspree Free) can't carry files, so the picker
                      only shows once COMPANY.formspreeUploads is turned on. Until then,
                      customers are asked to email photos after sending. */}
                  {COMPANY.formspreeUploads ? (
                    <>
                      <label htmlFor="attachment">Attach a photo or PDF (optional)</label>
                      <div className="file-upload">
                        <input
                          ref={fileInputRef}
                          id="attachment"
                          type="file"
                          accept="image/*,.pdf,application/pdf"
                          onChange={handleFileChange}
                          style={{ display: 'none' }}
                        />
                        {!form.attachment ? (
                          <button
                            type="button"
                            className="file-upload-btn"
                            onClick={() => fileInputRef.current && fileInputRef.current.click()}
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path d="M12 16V4M12 4L7 9M12 4l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Choose a photo or PDF
                          </button>
                        ) : (
                          <div className="file-chip">
                            <span className="file-chip-name">{form.attachment.name}</span>
                            <span style={{ color: 'var(--gray)', fontWeight: 500 }}>({formatFileSize(form.attachment.size)})</span>
                            <button type="button" className="file-chip-remove" onClick={removeFile} aria-label="Remove attached file">
                              ×
                            </button>
                          </div>
                        )}
                        {fileError ? (
                          <p className="file-upload-hint" style={{ color: '#B3432B' }}>{fileError}</p>
                        ) : (
                          <p className="file-upload-hint">A photo of the space or a floor plan helps us scope things faster. JPG, PNG, or PDF, up to {MAX_FILE_MB}MB.</p>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="contact-form-label">Photos or drawings (optional)</p>
                      <p className="file-upload-hint">
                        A photo of the space or a floor plan helps us scope things faster. After you send this
                        request, email them to <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> and we&rsquo;ll
                        match them to it.
                      </p>
                    </>
                  )}

                  <div className="wizard-actions">
                    <button className="btn-back" type="button" onClick={back}>Back</button>
                    <button className="btn btn-primary" type="submit" disabled={!form.timeline}>Next</button>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <label htmlFor="name">Name</label>
                  <input id="name" value={form.name} onChange={(e) => update('name', e.target.value)} required />

                  <label htmlFor="email">Email</label>
                  <input id="email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required />

                  <label htmlFor="phone">Phone</label>
                  <input id="phone" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} required />

                  <label>Preferred contact method</label>
                  <div className="pill-group">
                    {['Email', 'Phone'].map((m) => (
                      <button
                        type="button"
                        key={m}
                        className={`pill${form.contactMethod === m ? ' selected' : ''}`}
                        onClick={() => update('contactMethod', m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <div className="wizard-actions">
                    <button className="btn-back" type="button" onClick={back}>Back</button>
                    <button className="btn btn-primary" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Submit request'}</button>
                  </div>
                  <p className="form-privacy-note">We use your details only to reply about your project. See our <Link to="/privacy-policy">Privacy Policy</Link>.</p>
                </>
              )}
            </form>
            <p className="file-upload-hint" style={{ textAlign: 'center', marginTop: 18 }}>
              Prefer to talk? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> or
              email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
