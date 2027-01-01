import nodemailer from "nodemailer";

const SMTP2GO_API_URL = "https://api.smtp2go.com/v3/email/send";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GMAIL_SEND_URL =
  "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";

const sendViaGmailApi = async ({ to, subject, text }) => {
  const clientId = process.env.GMAIL_CLIENT_ID?.trim();
  const clientSecret = process.env.GMAIL_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN?.trim();
  const from = (process.env.EMAIL_FROM || process.env.GMAIL_USER)?.trim();

  if (!clientId || !clientSecret || !refreshToken || !from) {
    const error = new Error(
      "GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, and GMAIL_USER (or EMAIL_FROM) are required",
    );
    error.code = "EMAIL_CONFIG";
    throw error;
  }

  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(15000),
  });
  const tokenData = await tokenRes.json().catch(() => null);
  if (!tokenRes.ok || !tokenData?.access_token) {
    const code = tokenData?.error || `HTTP_${tokenRes.status}`;
    const description = tokenData?.error_description || "";
    const detail = description ? `${code}: ${description}` : code;
    const hasQuotes = (value) => /^["'].*["']$/.test(value);
    const diag = [
      `status=${tokenRes.status}`,
      `clientId=${clientId.slice(0, 6)}...(.apps=${clientId.endsWith(".apps.googleusercontent.com")},quotes=${hasQuotes(clientId)})`,
      `secretGocspx=${clientSecret.startsWith("GOCSPX-")}`,
      `secretQuotes=${hasQuotes(clientSecret)}`,
      `refreshPrefix1=${refreshToken.startsWith("1//")}`,
      `refreshQuotes=${hasQuotes(refreshToken)}`,
      `len=${clientId.length}/${clientSecret.length}/${refreshToken.length}`,
    ].join(" ");
    throw new Error(`Gmail OAuth token error: ${detail} [${diag}]`);
  }

  const safeFrom = from.replace(/[\r\n]/g, "");
  const safeTo = to.replace(/[\r\n]/g, "");
  const safeSubject = subject.replace(/[\r\n]/g, "");
  const sender = safeFrom.includes("<") ? safeFrom : `Mayalu <${safeFrom}>`;

  const rawMessage = [
    `From: ${sender}`,
    `To: ${safeTo}`,
    `Subject: ${safeSubject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "",
    text,
  ].join("\r\n");

  const sendRes = await fetch(GMAIL_SEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      raw: Buffer.from(rawMessage, "utf8").toString("base64url"),
    }),
    signal: AbortSignal.timeout(15000),
  });
  const sendData = await sendRes.json().catch(() => null);
  if (!sendRes.ok) {
    const errStatus = sendData?.error?.status || `HTTP_${sendRes.status}`;
    const detail = sendData?.error?.message || `HTTP ${sendRes.status}`;
    throw new Error(`Gmail API error: ${errStatus}: ${detail}`);
  }
};

const sendViaSmtp2goApi = async ({ to, subject, text }) => {
  const apiKey = process.env.SMTP2GO_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    const error = new Error("SMTP2GO_API_KEY and EMAIL_FROM are required");
    error.code = "EMAIL_CONFIG";
    throw error;
  }

  const sender = from.includes("<") ? from : `Mayalu <${from}>`;
  const response = await fetch(SMTP2GO_API_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Smtp2go-Api-Key": apiKey,
    },
    body: JSON.stringify({
      sender,
      to: [to],
      subject,
      text_body: text,
    }),
    signal: AbortSignal.timeout(15000),
  });

  const payload = await response.json().catch(() => null);
  const data = payload?.data;
  if (!response.ok) {
    const detail = data?.error || `HTTP ${response.status}`;
    throw new Error(`SMTP2GO API error: ${detail}`);
  }
  if (data?.error) {
    throw new Error(`SMTP2GO API error: ${data.error}`);
  }
  if (Array.isArray(data?.failures) && data.failures.length > 0) {
    const reasons = data.failures
      .map((item) => (typeof item === "string" ? item : JSON.stringify(item)))
      .join("; ");
    throw new Error(`SMTP2GO rejected recipient: ${reasons}`);
  }
  if (typeof data?.succeeded === "number" && data.succeeded < 1) {
    throw new Error("SMTP2GO did not accept the verification email");
  }
};

export const sendSignupVerificationEmail = async (email, name, otp) => {
  const mode =
    process.env.EMAIL_MODE ||
    (process.env.GMAIL_REFRESH_TOKEN?.trim()
      ? "gmail_api"
      : process.env.SMTP2GO_API_KEY?.trim()
        ? "smtp2go"
        : "smtp");

  if (mode === "console") {
    if (process.env.NODE_ENV !== "development" && process.env.NODE_ENV !== "test") {
      const error = new Error("Console email mode is only available locally");
      error.code = "EMAIL_CONFIG";
      throw error;
    }

    console.info(`[LOCAL EMAIL] Verification code for ${email}: ${otp}`);
    return;
  }

  const subject = "Verify your Mayalu email";
  const text = `Hi ${name},\n\nYour Mayalu verification code is ${otp}. It expires in 10 minutes. If you did not request this, you can ignore this email.`;

  if (mode === "gmail_api") {
    await sendViaGmailApi({ to: email, subject, text });
    return;
  }

  if (mode === "smtp2go") {
    await sendViaSmtp2goApi({ to: email, subject, text });
    return;
  }

  if (mode !== "smtp") {
    const error = new Error(
      "EMAIL_MODE must be gmail_api, smtp2go, smtp, or console",
    );
    error.code = "EMAIL_CONFIG";
    throw error;
  }

  const host =
    process.env.SMTP_HOST ||
    (process.env.NODE_ENV === "production"
      ? "mail.smtp2go.com"
      : "smtp.gmail.com");
  const port = process.env.SMTP_PORT
    ? Number(process.env.SMTP_PORT)
    : host === "mail.smtp2go.com"
      ? 2525
      : 587;
  const secureSetting = process.env.SMTP_SECURE;
  if (secureSetting && secureSetting !== "true" && secureSetting !== "false") {
    const error = new Error("SMTP_SECURE must be true or false");
    error.code = "EMAIL_CONFIG";
    throw error;
  }
  const secure =
    secureSetting === "true" || (secureSetting !== "false" && port === 465);
  const user = process.env.SMTP_USER || process.env.GMAIL_USER;
  const password =
    process.env.SMTP_PASSWORD ||
    process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!user || !password) {
    const error = new Error(
      "SMTP_USER and SMTP_PASSWORD (or Gmail credentials) are required",
    );
    error.code = "EMAIL_CONFIG";
    throw error;
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    const error = new Error("SMTP_PORT must be a valid port number");
    error.code = "EMAIL_CONFIG";
    throw error;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  await transporter.sendMail({
    from: { name: "Mayalu", address: process.env.EMAIL_FROM || user },
    to: email,
    subject,
    text,
  });
};
