import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// NOTE: Two setup steps are required for this to deliver mail, see RESEND_SETUP.md:
// 1) RESEND_API_KEY must be set in Vercel > Environment Variables (Production)
//    and the site redeployed. Without it Resend throws "Missing API key".
//    (Done Nov 26, 2026 — the key now reaches the deployment.)
// 2) The default sender onboarding@resend.dev can ONLY deliver to the
//    Resend account owner's inbox (ibelete2000@gmail.com). To deliver to
//    team.webinnovativetech@gmail.com you must verify
//    webinnovativetechnology.com in Resend > Domains and set
//    RESEND_FROM_EMAIL to an address on that verified domain
//    (e.g. contact@webinnovativetechnology.com). Until then, messages go
//    to the Resend account owner's email (TEMPORARY — switch back by
//    setting CONTACT_TO_EMAIL in Vercel after the domain is verified).

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error('Email send error: RESEND_API_KEY is not set');
      return NextResponse.json(
        { success: false, error: 'Email service is not configured (RESEND_API_KEY is missing).' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { name, email, message, type } = body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json({ success: false, error: 'Please enter your name.' }, { status: 400 });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 10) {
      return NextResponse.json({ success: false, error: 'Please write a message of at least 10 characters.' }, { status: 400 });
    }

    const resend = new Resend(apiKey);

    const to = process.env.CONTACT_TO_EMAIL || 'ibelete2000@gmail.com';
    const from = process.env.RESEND_FROM_EMAIL || 'Web Innovative Tech <onboarding@resend.dev>';

    const safeName = escapeHtml(name.trim());
    const safeEmail = escapeHtml(email.trim());
    const safeMessage = escapeHtml(message.trim()).replace(/\n/g, '<br />');

    const emailContent =
      type === 'appointment'
        ? `
        <h2>New Appointment Request</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Details:</strong> ${safeMessage}</p>
      `
        : `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Message:</strong></p>
        <p>${safeMessage}</p>
      `;

    // Resend returns { data, error } instead of throwing on API errors
    // (invalid key, unverified domain, test-mode recipient). A previous
    // version ignored `error` and returned success:true anyway.
    const { data, error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: email.trim(),
      subject:
        type === 'appointment'
          ? `New Appointment Request from ${name.trim()}`
          : `New Contact Form Message from ${name.trim()}`,
      html: emailContent,
    });

    if (error) {
      console.error('Resend send error:', error);
      // Resend's error shape varies (string, { message }, or nested
      // { error: { message } }), so extract defensively — never "undefined".
      const detail =
        typeof error === 'string'
          ? error
          : (error as { message?: string })?.message ||
            (error as { error?: { message?: string } })?.error?.message ||
            JSON.stringify(error);
      return NextResponse.json(
        { success: false, error: `Failed to send email: ${detail}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (error) {
    console.error('Email send error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send email. Please try again.' },
      { status: 500 }
    );
  }
}
