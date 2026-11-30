import "server-only";
import { Resend } from "resend";

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function getEmailConfiguration() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.AUTH_EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error("Email delivery is not configured.");
  }

  return { resend: new Resend(apiKey), from };
}

async function sendEmail({ to, subject, html, text }) {
  const { resend, from } = getEmailConfiguration();
  const { error } = await resend.emails.send({ from, to, subject, html, text });

  if (error) {
    throw new Error("Email delivery failed.");
  }
}

export async function sendSignInEmail({ email, url }) {
  const safeUrl = escapeHtml(url);

  await sendEmail({
    to: email,
    subject: "Your secure sign-in link",
    html: `<p>Use this link to sign in to Fleet Operations:</p><p><a href="${safeUrl}">Continue to your workspace</a></p><p>If you did not request this link, you can ignore this email.</p>`,
    text: `Use this link to sign in to Fleet Operations:\n${url}\n\nIf you did not request this link, you can ignore this email.`,
  });
}

export async function sendOrganizationInvitation({ email, organizationName, role, url }) {
  const safeName = escapeHtml(organizationName);
  const safeRole = escapeHtml(role.toLowerCase());
  const safeUrl = escapeHtml(url);

  await sendEmail({
    to: email,
    subject: `Invitation to join ${organizationName}`,
    html: `<p>You have been invited to join <strong>${safeName}</strong> as a ${safeRole}.</p><p><a href="${safeUrl}">Review invitation</a></p><p>This link expires in seven days.</p>`,
    text: `You have been invited to join ${organizationName} as a ${role.toLowerCase()}.\nReview invitation: ${url}\nThis link expires in seven days.`,
  });
}
