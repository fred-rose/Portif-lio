/* Vídeos das demonstrações: o arquivo só é pedido quando o vídeo vai tocar.
   Toca sozinho uma vez (sem loop) com movimento ligado e sem economia de dados: no desktop (ponteiro fino,
   tela > 650 px) e no tablet (toque, a partir de 768 px de largura e 600 px de altura, o que deixa de fora
   o celular deitado). Nos demais casos fica a imagem e o botão toca sob demanda. */
export function initDemoVideos(runtime, isEnglish) {
    const t = (pt, en) => (isEnglish ? en : pt);
    const buttons = [...document.querySelectorAll(".demo-toggle[data-video]")];
    if (!buttons.length || typeof HTMLVideoElement !== "function") return;
    const largeScreen = () => (runtime.state.fine ? runtime.state.width > 650
        : runtime.state.width >= 768 && innerHeight >= 600);
    const autoplayAllowed = () => runtime.state.motion && runtime.state.visible && largeScreen()
        && !navigator.connection?.saveData;
    const players = buttons.map(button => {
        const host = button.closest(".projeto-preview");
        const name = button.dataset.projeto || "";
        const duration = button.dataset.duracao || "";
        const player = { host, video: null, inView: false, started: false, userPaused: false, suspended: false };
        function render() {
            const video = player.video;
            const playing = Boolean(video && !video.paused && !video.ended);
            button.textContent = playing ? t("Pausar vídeo", "Pause video")
                : video?.ended ? t("Ver de novo", "Replay") : t(`Ver vídeo · ${duration}`, `Watch video · ${duration}`);
            button.setAttribute("aria-label", playing ? t(`Pausar o vídeo do ${name}`, `Pause the ${name} video`)
                : t(`Ver o vídeo de demonstração do ${name} (${duration})`, `Watch the ${name} demo video (${duration})`));
            host?.classList.toggle("is-playing", playing);
        }
        player.play = () => {
            if (!player.video) {
                const video = document.createElement("video");
                video.className = "demo-video";
                video.muted = true; video.playsInline = true; video.preload = "none";
                video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.setAttribute("aria-hidden", "true");
                // WebM (AV1) só onde o navegador decodifica; nos demais, o MP4 (H.264).
                const webm = button.dataset.videoWebm;
                video.src = webm && video.canPlayType('video/webm; codecs="av01.0.04M.08"') ? webm : button.dataset.video;
                for (const type of ["playing", "pause", "ended"]) runtime.listen(video, type, render);
                runtime.listen(video, "playing", () => host?.classList.add("has-video"), { once: true });
                host?.insertBefore(video, button);
                player.video = video;
            }
            if (player.video.ended) player.video.currentTime = 0;
            player.started = true; player.suspended = false;
            player.video.play()?.catch(render);
        };
        player.pause = () => { if (player.video && !player.video.paused) player.video.pause(); };
        runtime.listen(button, "click", () => {
            const video = player.video;
            if (video && !video.paused && !video.ended) { player.userPaused = true; player.pause(); }
            else { player.userPaused = false; player.play(); }
        });
        button.hidden = false;
        render();
        return player;
    });
    function reconcile() {
        for (const player of players) {
            const video = player.video;
            const playing = Boolean(video && !video.paused && !video.ended);
            if (playing && (!player.inView || !runtime.state.motion || !runtime.state.visible)) {
                player.suspended = true; player.pause();
            } else if (!playing && player.inView && autoplayAllowed() && !player.userPaused && !video?.ended
                && (!player.started || player.suspended)) {
                player.play();
            }
        }
    }
    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
        for (const entry of entries) {
            const player = players.find(item => item.host === entry.target);
            if (player) player.inView = entry.intersectionRatio >= .5;
        }
        reconcile();
    }, { threshold: [0, .5] }) : null;
    players.forEach(player => { if (player.host) observer?.observe(player.host); });
    const unsubscribe = runtime.onPolicy(reconcile);
    runtime.add({ dispose() { observer?.disconnect(); unsubscribe(); players.forEach(player => player.pause()); } });
}
