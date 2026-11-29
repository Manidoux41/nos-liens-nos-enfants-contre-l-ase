
"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setStatus("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
      website: formData.get("website") || ""
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Une erreur est survenue.");
      }

      form.reset();
      setStatus("Votre message a bien été envoyé. Merci pour votre contact !");

    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Impossible d'envoyer votre message."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="survey-card contact-card" onSubmit={handleSubmit}>
      <div className="survey-topline">
        <span>NOUS CONTACTER</span>
        <span>✉ MESSAGE</span>
      </div>

      <h3>Écrivons-nous.</h3>

      <p className="form-description">
        Une question, un témoignage ou simplement envie d&apos;échanger ?
        Nous vous répondrons avec plaisir.
      </p>

      <label className="field-label" htmlFor="contact-name">
        Votre nom *
      </label>
      <input
        id="contact-name"
        name="name"
        required
        minLength={2}
        maxLength={100}
        autoComplete="name"
        placeholder="Votre nom"
      />

      <label className="field-label" htmlFor="contact-email">
        Votre adresse e-mail *
      </label>
      <input
        id="contact-email"
        name="email"
        type="email"
        required
        maxLength={254}
        autoComplete="email"
        placeholder="vous@exemple.com"
      />

      <label className="field-label" htmlFor="contact-subject">
        Objet *
      </label>
      <input
        id="contact-subject"
        name="subject"
        required
        minLength={2}
        maxLength={150}
        placeholder="Objet de votre message"
      />

      <label className="field-label" htmlFor="contact-message">
        Votre message *
      </label>
      <textarea
        id="contact-message"
        name="message"
        required
        minLength={10}
        maxLength={5000}
        rows={6}
        placeholder="Écrivez votre message ici..."
      />

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)"
        }}
      >
        <label htmlFor="contact-website">Ne pas remplir</label>
        <input
          id="contact-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <button
        type="submit"
        className="button button-primary"
        disabled={loading}
      >
        {loading ? "Envoi en cours..." : "Envoyer mon message"}
        <span aria-hidden="true">↗</span>
      </button>

      <p role="status" aria-live="polite">
        {status}
      </p>

      <p className="form-description">
        Vos coordonnées servent uniquement à répondre à votre message.
        Elles ne sont pas utilisées pour une newsletter.
      </p>
    </form>
  );
}
