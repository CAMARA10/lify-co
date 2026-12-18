/**
 * Vidéo de présentation : on n'héberge rien, on intègre un lien YouTube ou Vimeo.
 * Le lien saisi est validé puis converti en URL d'intégration ; tout autre domaine est refusé.
 */
export type VideoIntegree = { embed: string; fournisseur: "youtube" | "vimeo" };

export function analyserVideo(brut: string | null | undefined): VideoIntegree | null {
  if (!brut) return null;
  let u: URL;
  try {
    u = new URL(brut.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const hote = u.hostname.replace(/^(www\.|m\.)/, "");

  if (hote === "youtu.be") {
    const id = u.pathname.slice(1).split("/")[0];
    return idYoutube(id);
  }
  if (hote === "youtube.com" || hote === "youtube-nocookie.com") {
    if (u.pathname === "/watch") return idYoutube(u.searchParams.get("v") ?? "");
    const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/);
    return m ? idYoutube(m[1]) : null;
  }
  if (hote === "vimeo.com" || hote === "player.vimeo.com") {
    const m = u.pathname.match(/(?:^|\/)(\d{6,12})(?:\/|$)/);
    return m
      ? { embed: `https://player.vimeo.com/video/${m[1]}?dnt=1`, fournisseur: "vimeo" }
      : null;
  }
  return null;
}

function idYoutube(id: string): VideoIntegree | null {
  if (!/^[\w-]{11}$/.test(id)) return null;
  return { embed: `https://www.youtube-nocookie.com/embed/${id}`, fournisseur: "youtube" };
}
