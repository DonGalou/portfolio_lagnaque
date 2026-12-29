// L'interrupteur « en travaux ». true : les visiteurs voient travaux.html ; false : le site normal.
// Pour voir le vrai site pendant les travaux : ouvrir une fois lagnaque.fr/?coulisses (retenu 30 jours
// sur cet appareil). Ce n'est pas un secret : le dépôt est public.
// Les pages concernées sont listées dans _routes.json ; /admin, images et mentions n'y sont pas, donc jamais fermés.

import { SECURITE } from "./_page.js";

const EN_TRAVAUX = true;

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (!EN_TRAVAUX || url.pathname === "/sitemap.xml") return securiser(await next());

  if (url.searchParams.has("coulisses")) {
    return new Response(null, { status: 302, headers: {
      "Location": url.pathname,
      "Set-Cookie": "coulisses=1; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax",
      "Cache-Control": "no-store"
    } });
  }
  if (/(^|;\s*)coulisses=1(;|$)/.test(request.headers.get("Cookie") || "")) {
    const reponse = securiser(await next());
    reponse.headers.set("Cache-Control", "private, no-store");
    return reponse;
  }

  // 503 : dit à Google que c'est provisoire, qu'il garde les pages et repasse demain
  const page = await env.ASSETS.fetch(new URL("/travaux", url));
  return securiser(new Response(page.body, { status: 503, headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "86400"
  } }));
}

// les consignes de _headers, si Cloudflare ne les met pas sur cette réponse
function securiser(reponse) {
  const copie = new Response(reponse.body, reponse);
  for (const [nom, valeur] of Object.entries(SECURITE)) if (!copie.headers.has(nom)) copie.headers.set(nom, valeur);
  return copie;
}
