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

For local Gmail SMTP, set `GMAIL_USER` to your Gmail address and
`GMAIL_APP_PASSWORD` to a Google App Password in `backend/.env`. Keep the app
password private. Gmail SMTP on port 587 is the default when no SMTP host is
configured. The backend also requires `MONGODB_URI` and `JWT_SECRET`.

## Production deployment

The frontend is configured for `https://merokura.vercel.app` and the API/socket
server at `https://wechat-8ume.onrender.com`; `VITE_API_URL` and
`VITE_SOCKET_URL` can override these defaults at frontend build time. Set `NODE_ENV=production`, `CLIENT_URL=https://merokura.vercel.app`, `MONGODB_URI`,
`JWT_SECRET`, `EMAIL_MODE=gmail_api`, `GMAIL_USER`, `GMAIL_CLIENT_ID`,
`GMAIL_CLIENT_SECRET`, and `GMAIL_REFRESH_TOKEN` in the Render service
environment when sending from a `@gmail.com` address without a custom domain.
This calls the Gmail REST API over HTTPS (port `443`), avoiding Render Free's
outbound SMTP restrictions on ports 25, 465, and 587 and passing Google's
SPF/DKIM/DMARC checks. Keep OAuth credentials private.

If you later add a custom domain, `EMAIL_MODE=smtp2go` (with `SMTP2GO_API_KEY`
and a verified custom-domain `EMAIL_FROM`) is also supported — SMTP2GO does not
allow free `@gmail.com` sender addresses. `EMAIL_MODE=smtp` remains available
for local Gmail SMTP or paid hosts that allow outbound SMTP. See
[Render's free-service limitations](https://render.com/docs/free) and
[Gmail API send docs](https://developers.google.com/gmail/api/guides/sending).
Set the Render root directory to `backend` and its start command to `npm start`.
Set the Vercel root directory to `frontend`; use `npm run build` with `dist` as
the output directory. The backend requires Node.js 20 or newer. Production
authentication cookies require HTTPS. SMTP connection timeouts are bounded so
signup fails promptly instead of waiting indefinitely.
