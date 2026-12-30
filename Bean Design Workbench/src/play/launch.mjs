// Decide before importing a live page. Recorded playback needs neither the
// WebGL arena nor the match solver or the season worker.
import { readPreferences } from "./preferences.mjs";

const config = document.querySelector("script[data-live][data-replay]").dataset;
// Playground and practice always take controls. Only season analysis can
// switch to the recorded viewer instead of computing new predictions.
const live = "interactive" in config || readPreferences().physics;
const url = new URL(live ? config.live : config.replay, document.baseURI);
try {
  const player = await import(url.href);
  if (!live) player.mountAnimation();
} catch (error) {
  console.error(error);
  const notice = document.createElement("p");
  notice.style.cssText = "margin:auto;padding:2rem;max-width:36rem";
  notice.textContent = "Could not load " + (live ? "the simulator" : "the recorded animation") + ". Check your connection. ";
  const retry = document.createElement("button");
  retry.textContent = "Retry";
  retry.onclick = () => location.reload();
  notice.append(retry);
  document.body.replaceChildren(notice);
}
