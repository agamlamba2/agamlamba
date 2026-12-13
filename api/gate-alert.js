// Vercel serverless function: emails the site owner when a visitor gets the
// case study password wrong 3 times (see src/components/ProjectGate).
//
// Setup (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY  – API key from https://resend.com (required)
//   ALERT_EMAIL     – the address alerts go to (required)
//   ALERT_FROM      – verified sender, e.g. "Portfolio <alerts@yourdomain.com>"
//                     (defaults to Resend's test sender, which can only send
//                     to the email you signed up to Resend with)

const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";

const clean = (v, max = 200) =>
  String(v || "")
    .replace(/[\r\n\t]+/g, " ")
    .slice(0, max);

const decode = (v) => {
  try {
    return decodeURIComponent(v || "");
  } catch {
    return v || "";
  }
};

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL;
  if (!key || !to)
    return res.status(503).json({ error: "Alerts not configured" });

  let body = req.body || {};
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const slug = clean(body.slug, 80);
  if (!/^[a-z0-9-]{1,80}$/.test(slug))
    return res.status(400).json({ error: "Bad request" });
  const attempts = Math.min(Math.max(parseInt(body.attempts, 10) || 3, 1), 99);

  const h = req.headers;
  const where = [
    decode(h["x-vercel-ip-city"]),
    h["x-vercel-ip-country-region"],
    h["x-vercel-ip-country"],
  ]
    .filter(Boolean)
    .join(", ");
  const host = clean(h["x-forwarded-host"] || h.host, 100);

  const text = [
    `Someone entered the wrong password ${attempts} times on a locked case study.`,
    "",
    `Case study: https://${host}/${slug}`,
    `When: ${new Date().toUTCString()}`,
    `Location (approx.): ${clean(where) || "unknown"}`,
    `Referrer: ${clean(body.referrer) || "none"}`,
    `Browser: ${clean(h["user-agent"], 300) || "unknown"}`,
  ].join("\n");

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.ALERT_FROM || DEFAULT_FROM,
        to: [to],
        subject: `Portfolio: ${attempts} wrong password attempts on /${slug}`,
        text,
      }),
    });
    if (!r.ok) return res.status(502).json({ error: "Email failed" });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "Email failed" });
  }
};
