# NU CTF - Stored XSS

> **Intentionally vulnerable.** This application contains a stored cross-site scripting flaw on purpose. It was written as a challenge for a Nile University CTF and is published for learning only. Do not deploy it as-is, and do not reuse this code in anything real.

## The challenge

A small "corporate" message board behind a session cookie. Whatever a user posts is stored and shown to the next visitor without encoding.

Find the stored XSS, work out how the challenge bot sees your payload, and recover the flag. The flag is read from the `FLAG` environment variable.

## Run it

```bash
npm install
FLAG=your_flag_here node app.js
```

Deployed on Vercel, so `vercel.json` is included.

## What is deliberate

- User input rendered without escaping.
- A hardcoded session key, so a candidate can forge a session once they understand the app.
- No CSRF protection, no output encoding, no content security policy.

Everything in that list is the point of the challenge.
