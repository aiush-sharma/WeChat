# BRAVO! PROJECT COMPLETED 
## 72 hrs coding 🤯🤯

## Email verification

Signup requires a six-digit email code. Codes expire after 10 minutes; verification
allows up to five attempts, and resend requests are rate limited. The account is
created only after the code is verified.

For local development, set these in `backend/.env` to print the code in the
backend terminal instead of sending email:

```env
NODE_ENV=development
EMAIL_MODE=console
```

For Gmail delivery, set `GMAIL_USER` to your Gmail address and
`GMAIL_APP_PASSWORD` to a Google App Password in `backend/.env`. Keep the app
password private. Gmail SMTP is the default email mode. The backend also
requires `MONGODB_URI` and `JWT_SECRET`.

## Production deployment

The frontend is configured for `https://merokura.vercel.app` and the API/socket
server at `https://wechat-8ume.onrender.com`; `VITE_API_URL` and
`VITE_SOCKET_URL` can override these defaults at frontend build time. Set
`NODE_ENV=production`, `CLIENT_URL=https://merokura.vercel.app`, `MONGODB_URI`,
`JWT_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `EMAIL_MODE=smtp` in the
Render service environment. Set the Render root directory to `backend` and its
start command to `npm start`. Set the Vercel root directory to `frontend`; use
`npm run build` with `dist` as the output directory. The backend requires
Node.js 20 or newer. Production authentication cookies require HTTPS.
Render Free web services block outbound SMTP ports, including Gmail's ports
465 and 587. Use a Render plan that permits SMTP or an email delivery service
reachable over HTTPS. SMTP connection timeouts are bounded so signup fails
promptly instead of waiting indefinitely.
