import nodemailer from "nodemailer";

export const sendSignupVerificationEmail = async (email, name, otp) => {
  const mode = process.env.EMAIL_MODE || "smtp";

  if (mode === "console") {
    if (process.env.NODE_ENV !== "development" && process.env.NODE_ENV !== "test") {
      const error = new Error("Console email mode is only available locally");
      error.code = "EMAIL_CONFIG";
      throw error;
    }

    console.info(`[LOCAL EMAIL] Verification code for ${email}: ${otp}`);
    return;
  }
  if (mode !== "smtp") {
    const error = new Error("EMAIL_MODE must be smtp or console");
    error.code = "EMAIL_CONFIG";
    throw error;
  }

  const user = process.env.GMAIL_USER;
  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!user || !password) {
    const error = new Error("GMAIL_USER and GMAIL_APP_PASSWORD are required");
    error.code = "EMAIL_CONFIG";
    throw error;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  await transporter.sendMail({
    from: { name: "Mayalu", address: user },
    to: email,
    subject: "Verify your Mayalu email",
    text: `Hi ${name},\n\nYour Mayalu verification code is ${otp}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
  });
};
