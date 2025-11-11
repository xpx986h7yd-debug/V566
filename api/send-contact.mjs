import { Resend } from "resend";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Méthode non autorisée" });
  }
  try {
    let body = req.body || {};
    if (typeof body === "string") {
      try { body = JSON.parse(body); } catch {}
    }

    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    const MAIL_FROM = process.env.MAIL_FROM;
    if (!RESEND_API_KEY) {
      return res.status(400).json({ ok: false, error: "RESEND_API_KEY manquante (Vercel → Settings → Environment Variables)" });
    }

    const resend = new Resend(RESEND_API_KEY);
    const from = (MAIL_FROM && MAIL_FROM.trim()) ? MAIL_FROM : "Night Vision <onboarding@resend.dev>";

    const required = ["NomPrenom", "Telephone", "Capacite"];
    for (const k of required) {
      if (!body[k]) return res.status(400).json({ ok: false, error: "Champ manquant: " + k });
    }

    const to = ["marco@nightvisionclub.com","gaetan@nightvisionclub.com","contact@nightvisionclub.com"];
    const subject = "Nouveau contact — Night Vision";
    const html = `
      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;line-height:1.6">
        <h2>Nouveau message</h2>
        <ul>
          <li><strong>Nom Prénom</strong>: ${body.NomPrenom || "-"}</li>
          <li><strong>Fonction</strong>: ${body.Fonction || "-"}</li>
          <li><strong>Établissement</strong>: ${body.Etablissement || "-"}</li>
          <li><strong>Type</strong>: ${body.Type || "-"}</li>
          <li><strong>Ville</strong>: ${body.Ville || "-"}</li>
          <li><strong>Capacité</strong>: ${body.Capasite || body.Capacite || "-"}</li>
          <li><strong>Téléphone</strong>: ${body.Telephone || "-"}</li>
          <li><strong>Email</strong>: ${body.Email || "-"}</li>
        </ul>
        ${body.Message ? `<p><strong>Message</strong><br/>${String(body.Message).replace(/\n/g,"<br/>")}</p>` : ""}
      </div>
    `;

    const result = await resend.emails.send({ from, to, subject, html });
    if (result?.error) return res.status(502).json({ ok: false, error: String(result.error) });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e?.message || "Envoi impossible" });
  }
}