const SUCCESS_URL = "https://inneroasisaz.com/contact/?sent=1#contact";
const ERROR_URL = "https://inneroasisaz.com/contact/?error=1#contact";

function redirect(url) {
  return new Response(null, {
    status: 303,
    headers: { Location: url },
  });
}

export async function onRequestPost(context) {
  let form;
  try {
    form = await context.request.formData();
  } catch {
    return redirect(ERROR_URL);
  }

  const field = (name) => (form.get(name) || "").toString().trim();

  // Honeypot: a filled hidden field means a bot. Silently treat as
  // success and send nothing.
  if (field("_honey") !== "") {
    return redirect(SUCCESS_URL);
  }

  const name = field("name");
  const phone = field("phone");
  const email = field("email");
  const topic = field("topic");
  const message = field("message");

  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!name || !email || !message || !emailLooksValid) {
    return redirect(ERROR_URL);
  }

  const apiKey = context.env.BREVO_API_KEY;
  if (!apiKey) {
    return redirect(ERROR_URL);
  }

  const textContent = [
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Topic: ${topic}`,
    `Message: ${message}`,
  ].join("\n");

  let brevoResponse;
  try {
    brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { email: "noreply@caretrace-health.com", name: "Inner Oasis Website" },
        to: [{ email: "referral@makinimentalhealth.com" }],
        replyTo: { email: email },
        subject: "New message from the Inner Oasis website",
        textContent: textContent,
      }),
    });
  } catch {
    return redirect(ERROR_URL);
  }

  if (!brevoResponse.ok) {
    return redirect(ERROR_URL);
  }

  return redirect(SUCCESS_URL);
}
