
import { readJsonBody } from "@/lib/json-body";
import { consumeQuota, sameOrigin, logFailure } from "@/lib/request-security";

const headers = { "Cache-Control": "no-store" };
const DESTINATION = "lherissondu41@gmail.com";

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request)) {
      return Response.json(
        { error: "Origine non autorisée." },
        { status: 403, headers }
      );
    }

    if (!(await consumeQuota("contact-form", 5, 3600))) {
      return Response.json(
        { error: "Trop de messages. Réessayez plus tard." },
        { status: 429, headers }
      );
    }

    let body: unknown;

    try {
      body = await readJsonBody(request, 10_000);
    } catch {
      return Response.json(
        { error: "Requête invalide." },
        { status: 400, headers }
      );
    }

    if (!body || typeof body !== "object") {
      return Response.json({ error: "Message invalide." }, { status: 400, headers });
    }

    const data = body as Record<string, unknown>;

    if (
      Object.keys(data).sort().join(",") !== "email,message,name,subject,website" ||
      typeof data.website !== "string" ||
      data.website.length > 200
    ) {
      return Response.json({ error: "Formulaire invalide." }, { status: 400, headers });
    }

    // Champ piège anti-robots : les visiteurs ne doivent pas le remplir.
    if (data.website !== "") {
      return Response.json({ success: true }, { headers });
    }

    const name = typeof data.name === "string" ? data.name.trim() : "";
    const email = typeof data.email === "string" ? data.email.trim() : "";
    const subject = typeof data.subject === "string" ? data.subject.trim() : "";
    const message = typeof data.message === "string" ? data.message.trim() : "";

    if (
      name.length < 2 || name.length > 100 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      subject.length < 2 || subject.length > 150 ||
      message.length < 10 || message.length > 5000
    ) {
      return Response.json(
        { error: "Vérifiez les champs du formulaire." },
        { status: 400, headers }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.SURVEY_EMAIL_FROM;

    if (!apiKey || !from) {
      return Response.json(
        { error: "Service d'envoi momentanément indisponible." },
        { status: 503, headers }
      );
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: [DESTINATION],
        reply_to: email,
        subject: `[Contact du site] ${subject}`,
        text: [
          "Nouveau message depuis le formulaire de contact.",
          "",
          `Nom : ${name}`,
          `E-mail : ${email}`,
          `Objet : ${subject}`,
          "",
          "Message :",
          message
        ].join("\n")
      }),
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      const resendError = await response.text();

      console.error("[contact-form] Resend API error:", {
        status: response.status,
        details: resendError.slice(0, 1000),
      });

      throw new Error(`Resend rejected the email (HTTP ${response.status}).`);
    }

    const result: unknown = await response.json();

    if (
      !result ||
      typeof result !== "object" ||
      !("id" in result) ||
      typeof result.id !== "string"
    ) {
      throw new Error("Email delivery was not confirmed.");
    }

    return Response.json({ success: true }, { headers });

  } catch (error) {
    logFailure("contact-form", error);

    return Response.json(
      { error: "Impossible d'envoyer votre message. Réessayez ultérieurement." },
      { status: 503, headers }
    );
  }
}
