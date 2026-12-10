document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || form.id !== "orcamento-form") return;

  event.preventDefault();
  event.stopImmediatePropagation();

  const data = new FormData(form);
  const message = [
    `Nome: ${data.get("nome") || ""}`,
    `Telefone: ${data.get("telefone") || ""}`,
    `E-mail: ${data.get("email") || ""}`,
    `Serviço: ${data.get("servico") || ""}`,
    `Descrição: ${data.get("mensagem") || "Não informada"}`,
  ].join("\n");
  const subject = encodeURIComponent(`Pedido de orçamento — ${data.get("servico") || "Reformas"}`);
  window.location.href = `mailto:contato@casanovareformas.com.br?subject=${subject}&body=${encodeURIComponent(message)}`;
}, true);

const heroVideoStarts = new WeakMap();

function enableHeroVideo(video) {
  const existingStart = heroVideoStarts.get(video);
  if (existingStart) {
    existingStart();
    return;
  }

  video.dataset.playbackManaged = "true";
  video.muted = true;
  video.playsInline = true;
  video.loop = true;

  const showFallback = () => {
    if (!video.isConnected || !video.paused || video.parentElement.querySelector(".video-play-fallback")) return;
    const button = document.createElement("button");
    button.className = "video-play-fallback";
    button.type = "button";
    button.textContent = "Reproduzir vídeo";
    button.addEventListener("click", () => start(true), { once: true });
    video.parentElement.append(button);
  };

  const start = (userInitiated = false) => {
    if (!video.isConnected || (document.hidden && !userInitiated)) return;
    const playback = video.play();
    if (!playback) return;
    playback.then(() => {
      if (video.paused) showFallback();
      else video.parentElement.querySelector(".video-play-fallback")?.remove();
    }).catch(showFallback);
  };

  heroVideoStarts.set(video, start);
  video.addEventListener("pause", () => {
    if (!video.isConnected) return;
    window.setTimeout(() => {
      if (!document.hidden) start();
      if (video.paused) showFallback();
    }, 100);
  });
  video.addEventListener("loadeddata", start, { once: true });
  window.setTimeout(showFallback, 2000);
  if (video.readyState >= 2) start();
}

const videoObserver = new MutationObserver(() => {
  document.querySelectorAll(".stage video").forEach(enableHeroVideo);
});
videoObserver.observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) document.querySelectorAll(".stage video").forEach(enableHeroVideo);
});
