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

  const text = [
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Topic: ${topic}`,
    `Message: ${message}`,
  ].join("\n");

  // The mailer Worker (service binding MAILER) sends through Cloudflare
  // Email Sending, from the ClearThread sending domain. The destination
  // and sender are pinned in the Worker; no credentials are involved in
  // this path.
  let mailerResponse;
  try {
    mailerResponse = await context.env.MAILER.fetch("https://mailer/send", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        to: "referral.makini@gmail.com",
        from: "noreply@getclearthread.com",
        fromName: "Inner Oasis Website",
        replyTo: email,
        subject: "New message from the Inner Oasis website",
        text: text,
      }),
    });
  } catch {
    return redirect(ERROR_URL);
  }

  if (!mailerResponse.ok) {
    return redirect(ERROR_URL);
  }

  let mailerResult;
  try {
    mailerResult = await mailerResponse.json();
  } catch {
    return redirect(ERROR_URL);
  }

  if (!mailerResult || mailerResult.ok !== true) {
    return redirect(ERROR_URL);
  }

  return redirect(SUCCESS_URL);
}
