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

export async function sendPasswordResetEmail({ email, url }) {
  const safeUrl = escapeHtml(url);

  await sendEmail({
    to: email,
    subject: "Reset your Fleet Operations password",
    html: `<p>Use this link to set or reset your Fleet Operations password:</p><p><a href="${safeUrl}">Set a new password</a></p><p>This link expires in one hour and can only be used once. If you did not request it, you can ignore this email.</p>`,
    text: `Set or reset your Fleet Operations password:\n${url}\n\nThis link expires in one hour and can only be used once. If you did not request it, you can ignore this email.`,
  });
}

export async function sendEmailVerificationEmail({ email, url }) {
  const safeUrl = escapeHtml(url);

  await sendEmail({
    to: email,
    subject: "Verify your Fleet Operations email",
    html: `<p>Confirm this email address to finish creating your Fleet Operations account:</p><p><a href="${safeUrl}">Verify email address</a></p><p>This link expires in 24 hours. If you did not request an account, you can ignore this email.</p>`,
    text: `Confirm this email address to finish creating your Fleet Operations account:\n${url}\n\nThis link expires in 24 hours. If you did not request an account, you can ignore this email.`,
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

export async function sendOrganizationStatusNotification({
  email,
  organizationName,
  status,
  reason,
}) {
  const safeName = escapeHtml(organizationName);
  const safeStatus = escapeHtml(status.toLowerCase());
  const safeReason = reason ? escapeHtml(reason) : "";
  const reasonHtml = safeReason ? `<p>Reason: ${safeReason}</p>` : "";
  const reasonText = reason ? `\nReason: ${reason}` : "";

  await sendEmail({
    to: email,
    subject: `CargoNex workspace status updated: ${organizationName}`,
    html: `<p>The CargoNex workspace <strong>${safeName}</strong> is now marked as <strong>${safeStatus}</strong>.</p>${reasonHtml}`,
    text: `The CargoNex workspace ${organizationName} is now marked as ${status.toLowerCase()}.${reasonText}`,
  });
}
