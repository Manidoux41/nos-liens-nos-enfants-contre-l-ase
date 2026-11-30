"use client";

import { useRef, useState } from "react";
import { normalizeFacebookPostUrl } from "@/lib/facebook-links";
import dynamic from "next/dynamic";

type Medium = {
  id: string;
  title: string;
  mimeType: string;
};

const Editor = dynamic(
  () => import("@tinymce/tinymce-react").then((mod) => mod.Editor),
  { ssr: false }
);

const FORMAT_PREFIX = "RICH_HTML_V1\n";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initialContent(value?: string) {
  if (!value) return "<p></p>";

  if (value.startsWith(FORMAT_PREFIX)) {
    return value.slice(FORMAT_PREFIX.length);
  }

  return value
    .split(/\n\s*\n/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function RichTextEditor({
  value,
  media,
  onImageInserted,
}: {
  value?: string;
  media: Medium[];
  onImageInserted: (id: string) => boolean;
}) {
  const [html, setHtml] = useState(() => initialContent(value));
  const [selectedImage, setSelectedImage] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [facebookLabel, setFacebookLabel] = useState("");
  const [facebookError, setFacebookError] = useState("");
  const editorRef = useRef<unknown>(null);

  function insertImage() {
    const editor = editorRef.current as {
      insertContent: (content: string) => void;
    } | null;

    if (!editor || !selectedImage) return;

    const medium = media.find((item) => item.id === selectedImage);

    if (!medium || !medium.mimeType.startsWith("image/")) return;
    if (!onImageInserted(medium.id)) return;

    const imageHtml =
      `<p><img src="/medias/${medium.id}" ` +
      `alt="${escapeHtml(medium.title)}" ` +
      `title="${escapeHtml(medium.title)}"></p>`;

    editor.insertContent(imageHtml);
    setSelectedImage("");
  }

  function insertFacebookLink() {
    const editor = editorRef.current as {
      insertContent: (content: string) => void;
      selection: { getContent: (args: { format: string }) => string };
    } | null;

    const safeUrl = normalizeFacebookPostUrl(facebookUrl);

    if (!safeUrl) {
      setFacebookError("Adresse invalide. Collez un lien HTTPS vers une publication Facebook.");
      return;
    }

    if (!editor) {
      setFacebookError("L’éditeur n’est pas encore prêt. Réessayez.");
      return;
    }

    const selectedText = editor.selection.getContent({ format: "text" }).trim();
    const label = facebookLabel.trim() || selectedText || "Voir la publication Facebook";

    editor.insertContent(
      `<a href="${escapeHtml(safeUrl)}">${escapeHtml(label)}</a>`
    );

    setFacebookUrl("");
    setFacebookLabel("");
    setFacebookError("");
  }

  return (
    <div className="rich-editor">
      <input
        type="hidden"
        name="content"
        value={`${FORMAT_PREFIX}${html}`}
      />

      <Editor
        apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || "no-api-key"}
        initialValue={html}
        onInit={(_, editor) => {
          editorRef.current = editor;
        }}
        onEditorChange={(content) => setHtml(content)}
        init={{
          height: 620,
          min_height: 400,
          resize: true,
          menubar: "file edit view insert format tools table help",
          plugins: [
            "advlist",
            "autolink",
            "lists",
            "link",
            "charmap",
            "preview",
            "anchor",
            "searchreplace",
            "visualblocks",
            "code",
            "fullscreen",
            "insertdatetime",
            "table",
            "help",
            "wordcount",
          ],
          toolbar: [
            "undo redo | blocks | fontfamily fontsize",
            "bold italic underline strikethrough | forecolor backcolor",
            "alignleft aligncenter alignright alignjustify",
            "bullist numlist | outdent indent",
            "link table | removeformat | code fullscreen",
          ].join(" | "),
          toolbar_mode: "sliding",
          content_style: `
            body {
              font-family: Arial, Helvetica, sans-serif;
              font-size: 16px;
              line-height: 1.7;
              color: #263238;
              padding: 12px;
            }
            h2, h3, h4 {
              line-height: 1.3;
              margin-top: 1.5em;
            }
            blockquote {
              border-left: 4px solid #94a3b8;
              margin-left: 0;
              padding-left: 16px;
              color: #475569;
            }
            img {
              max-width: 100%;
              height: auto;
            }
          `,
          paste_data_images: false,
          link_default_target: "_blank",
          link_assume_external_targets: true,
          branding: true,
          promotion: false,
          statusbar: true,
        }}
      />

      <div className="rich-editor-image-tools">
        <label htmlFor="article-image-select">
          Insérer une image depuis la médiathèque
        </label>

        <select
          id="article-image-select"
          value={selectedImage}
          onChange={(event) => setSelectedImage(event.target.value)}
        >
          <option value="">Choisir une image</option>
          {media
            .filter((item) => item.mimeType.startsWith("image/"))
            .map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
        </select>

        <button
          type="button"
          className="button button-small"
          onClick={insertImage}
          disabled={!selectedImage}
        >
          Insérer dans l&apos;article
        </button>

        {!media.some((item) => item.mimeType.startsWith("image/")) && (
          <span className="field-help">
            Importez d&apos;abord une image dans la médiathèque.
          </span>
        )}
      </div>

      <div className="rich-editor-image-tools">
        <strong>Ajouter un lien vers une publication Facebook</strong>
        <label htmlFor="facebook-post-url">Adresse de la publication</label>
        <input
          id="facebook-post-url"
          type="url"
          value={facebookUrl}
          onChange={(event) => {
            setFacebookUrl(event.target.value);
            setFacebookError("");
          }}
          placeholder="https://www.facebook.com/groups/.../posts/..."
        />
        <label htmlFor="facebook-post-label">Texte du lien (facultatif)</label>
        <input
          id="facebook-post-label"
          type="text"
          value={facebookLabel}
          onChange={(event) => setFacebookLabel(event.target.value)}
          placeholder="Lire la publication dans le groupe"
          maxLength={180}
        />
        <button
          type="button"
          className="button button-small"
          onClick={insertFacebookLink}
          disabled={!facebookUrl.trim()}
        >
          Insérer le lien Facebook
        </button>
        {facebookError && (
          <span className="field-help" role="alert">{facebookError}</span>
        )}
        <span className="field-help">
          Le lien ouvrira directement la publication Facebook. Les lecteurs
          devront éventuellement être connectés à Facebook et membres du groupe.
        </span>
      </div>

      <p className="field-help">
        La mise en forme collée depuis Word ou un autre éditeur est conservée.
        Les images doivent être importées dans la médiathèque avant insertion.
      </p>
    </div>
  );
}
