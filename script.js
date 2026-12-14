
/* Navegacao e acessibilidade funcionam independentemente da camada visual. */
(() => {
    "use strict";
    const isEnglish = (document.documentElement.lang || "").toLowerCase().startsWith("en");
    const t = (pt, en) => (isEnglish ? en : pt);

    function createRuntime() {
        const root = document.documentElement;
        const header = document.querySelector("header");
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        const pointer = matchMedia("(hover: hover) and (pointer: fine)");
        const effects = new Set();
        const policies = new Set();
        const events = new AbortController();
        let paused = false;
        try { paused = localStorage.getItem("portfolio-motion") === "paused"; } catch { /* Storage opcional. */ }
        let frame = 0, last = 0, disposed = false, layoutVersion = 0;
        const state = {
            width: innerWidth, height: innerHeight, y: scrollY, pageHeight: 1, headerHeight: 96,
            motion: !reduced.matches && !paused, fine: pointer.matches,
            visible: !document.hidden, layoutDirty: true, scrollDirty: true,
            x: innerWidth / 2, pointerY: innerHeight / 2, pointerActive: false, hoverCard: null,
            dt: 0, time: 0
        };
        function wake() {
            if (!frame && state.visible && !disposed) frame = requestAnimationFrame(tick);
        }
        function tick(now) {
            frame = 0;
            if (disposed || !state.visible) return;
            // Monitores de alta frequencia nao precisam recalcular estilos a cada refresh.
            const interval = state.fine ? 1000 / 60 : 1000 / 30;
            if (last && now - last < interval - .5 && !state.layoutDirty && !state.scrollDirty) { wake(); return; }
            state.dt = Math.min((now - (last || now)) / 1000, .05);
            last = now;
            if (state.motion) state.time += state.dt;
            const version = layoutVersion;
            // Efeitos adicionados durante um frame serao medidos no proximo.
            const work = [...effects];
            // Leituras de layout agrupadas antes de qualquer escrita dos efeitos.
            if (state.layoutDirty) {
                state.width = innerWidth; state.height = innerHeight;
                state.pageHeight = root.scrollHeight;
                state.y = scrollY;
                state.headerHeight = header?.offsetHeight || 0;
            }
            for (const effect of work) if (effects.has(effect)) effect.measure?.(state);
            if (state.layoutDirty) root.style.setProperty("--header-height", `${state.headerHeight}px`);
            let continuous = false;
            for (const effect of work) if (effects.has(effect)) continuous = Boolean(effect.update?.(state)) || continuous;
            state.layoutDirty = layoutVersion !== version; state.scrollDirty = false;
            if (continuous && state.motion) wake();
            else last = 0;
        }
        const listen = (target, event, fn, options = {}) => target?.addEventListener(event, fn, { ...options, signal: events.signal });
        function invalidate() { layoutVersion++; state.layoutDirty = true; state.scrollDirty = true; wake(); }
        function syncPolicy() {
            state.motion = !reduced.matches && !paused;
            state.fine = pointer.matches;
            root.classList.toggle("motion-off", !state.motion);
            if (!state.motion) state.pointerActive = false;
            for (const fn of policies) fn(state);
            invalidate();
        }
        listen(window, "scroll", () => { state.y = scrollY; state.scrollDirty = true; wake(); }, { passive: true });
        listen(window, "resize", invalidate, { passive: true });
        listen(document, "pointermove", event => {
            if (!state.motion || !state.fine || event.pointerType !== "mouse") return;
            state.x = event.clientX; state.pointerY = event.clientY; state.pointerActive = true;
            state.hoverCard = event.target.closest?.("[data-tilt]") || null;
            wake();
        }, { passive: true });
        listen(document, "pointerleave", () => { state.pointerActive = false; state.hoverCard = null; wake(); });
        listen(document, "visibilitychange", () => {
            state.visible = !document.hidden;
            root.classList.toggle("page-hidden", !state.visible);
            if (!state.visible) { cancelAnimationFrame(frame); frame = 0; last = 0; }
            syncPolicy();
        });
        listen(reduced, "change", syncPolicy);
        listen(pointer, "change", syncPolicy);
        const observer = typeof ResizeObserver === "function" ? new ResizeObserver(invalidate) : null;
        if (document.body) observer?.observe(document.body);
        if (header) observer?.observe(header);
        listen(window, "load", invalidate);
        document.fonts?.ready.then(() => { if (!disposed) invalidate(); });
        const runtime = {
            state, wake, invalidate, listen,
            get disposed() { return disposed; },
            add(effect) { effects.add(effect); invalidate(); return () => { if (effects.delete(effect)) effect.dispose?.(); }; },
            onPolicy(fn) { policies.add(fn); fn(state); return () => policies.delete(fn); },
            isReduced: () => reduced.matches,
            toggleMotion() {
                paused = !paused;
                try { localStorage.setItem("portfolio-motion", paused ? "paused" : "active"); } catch { /* Storage opcional. */ }
                syncPolicy();
            },
            dispose() {
                if (disposed) return;
                disposed = true; cancelAnimationFrame(frame); events.abort(); observer?.disconnect();
                for (const effect of [...effects]) if (effects.delete(effect)) effect.dispose?.();
                policies.clear();
            }
        };
        listen(window, "pagehide", event => {
            if (!event.persisted) runtime.dispose();
            else { state.visible = false; root.classList.add("page-hidden"); cancelAnimationFrame(frame); frame = 0; last = 0; }
        });
        listen(window, "pageshow", () => {
            state.visible = !document.hidden;
            root.classList.toggle("page-hidden", !state.visible);
            syncPolicy();
        });
        syncPolicy();
        return runtime;
    }

    function initNavigation(runtime) {
        const header = document.querySelector("header");
        const button = document.getElementById("menu-btn");
        const menu = document.getElementById("menu");
        const links = [...(menu?.querySelectorAll("a") || [])];
        const sections = [...document.querySelectorAll("main > section")];
        const progress = document.getElementById("scroll-progress");
        const top = document.getElementById("voltar-topo");
        let offsets = [], current = "", keyboardNavigation = false;
        function setMenu(open) {
            if (!menu || !button) return;
            if (menu.classList.contains("ativo") === open) return;
            menu.classList.toggle("ativo", open);
            button.textContent = open ? "✕" : "☰";
            button.setAttribute("aria-expanded", String(open));
            button.setAttribute("aria-label", open ? t("Fechar menu", "Close menu") : t("Abrir menu", "Open menu"));
        }
        runtime.listen(button, "click", () => setMenu(button.getAttribute("aria-expanded") !== "true"));
        runtime.listen(menu, "click", event => {
            const link = event.target.closest?.("a");
            if (!link) return;
            setMenu(false);
            const target = document.getElementById(link.hash.slice(1));
            if (target && document.activeElement === link) {
                const hadTabindex = target.hasAttribute("tabindex");
                if (!hadTabindex) target.setAttribute("tabindex", "-1");
                target.focus({ preventScroll: true });
                if (!hadTabindex) runtime.listen(target, "blur", () => target.removeAttribute("tabindex"), { once: true });
            }
        });
        runtime.listen(document, "click", event => { if (!header?.contains(event.target)) setMenu(false); });
        runtime.listen(document, "pointerdown", () => { keyboardNavigation = false; }, { passive: true });
        runtime.listen(document, "keydown", event => {
            keyboardNavigation = event.key === "Tab";
            if (event.key === "Escape" && menu?.classList.contains("ativo")) { setMenu(false); button?.focus(); }
        });
        runtime.listen(header, "focusout", event => {
            // WebKit pode desfocar o botao no clique sem indicar um novo alvo.
            // O clique externo ja fecha o menu; aqui acompanhamos a navegacao por teclado.
            // O seletor de idioma fica no header, mas fora do menu: sair do menu tambem o fecha.
            const next = event.relatedTarget;
            if ((next || keyboardNavigation) && !menu?.contains(next) && !button?.contains(next)) setMenu(false);
        });
        runtime.listen(matchMedia("(max-width: 1200px)"), "change", () => setMenu(false));
        runtime.listen(top, "click", () => {
            window.scrollTo({ top: 0, behavior: runtime.state.motion ? "smooth" : "auto" });
            document.getElementById("conteudo")?.focus({ preventScroll: true });
        });
        runtime.add({
            measure(state) {
                if (state.layoutDirty) offsets = sections.map(section => ({ id: section.id, top: section.getBoundingClientRect().top + state.y }));
            },
            update(state) {
                if (!state.layoutDirty && !state.scrollDirty) return false;
                const ratio = Math.min(1, Math.max(0, state.y / Math.max(1, state.pageHeight - state.height)));
                if (progress) progress.style.transform = `scaleX(${ratio})`;
                header?.classList.toggle("header-scroll", state.y > 50);
                top?.classList.toggle("aparecer", state.y > 500);
                const active = offsets.filter(section => section.top <= state.y + state.headerHeight + 80).at(-1)?.id || "inicio";
                if (active !== current) {
                    current = active;
                    links.forEach(link => {
                        const selected = link.hash === `#${active}`;
                        link.classList.toggle("ativo-link", selected);
                        if (selected) link.setAttribute("aria-current", "location");
                        else link.removeAttribute("aria-current");
                    });
                }
                return false;
            }
        });
        if (header && menu && button) document.documentElement.classList.add("js");
    }

    function initMotionControl(runtime) {
        const button = document.getElementById("motion-toggle");
        if (!button) return;
        button.hidden = false;
        runtime.listen(button, "click", runtime.toggleMotion);
        runtime.onPolicy(state => {
            button.disabled = runtime.isReduced();
            button.textContent = runtime.isReduced() ? t("Movimento reduzido", "Reduced motion") : state.motion ? t("Pausar animações", "Pause animations") : t("Ativar animações", "Play animations");
            button.setAttribute("aria-pressed", String(!state.motion));
        });
    }

    function initContact(runtime) {
        const toast = document.getElementById("feedback-toast");
        let timeout;
        document.querySelectorAll("[data-copy-email]").forEach(button => { button.hidden = false; });
        runtime.listen(document, "click", async event => {
            const button = event.target.closest?.("[data-copy-email]");
            if (!button) return;
            event.preventDefault();
            if (toast) toast.textContent = "";
            let message = t("Copie o e-mail: pato.p.rose@gmail.com", "Copy the email: pato.p.rose@gmail.com");
            try {
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText("pato.p.rose@gmail.com");
                    message = t("E-mail copiado para a área de transferência.", "Email copied to clipboard.");
                }
            } catch { /* O endereco permanece disponivel para copia manual. */ }
            if (runtime.disposed || !toast) return;
            toast.textContent = message;
            toast.classList.add("is-visible"); clearTimeout(timeout);
            timeout = setTimeout(() => toast.classList.remove("is-visible"), 4500);
        });
        runtime.add({ dispose() { clearTimeout(timeout); } });
    }

    const runtime = createRuntime();
    initNavigation(runtime);
    initMotionControl(runtime);
    initContact(runtime);
    import("./scripts/depth-effects.js")
        .then(({ initExperience }) => { if (!runtime.disposed) initExperience(runtime); })
        .catch(() => {
            document.documentElement.classList.add("visual-fallback");
            document.querySelectorAll(".reveal-pending").forEach(element => element.classList.remove("reveal-pending"));
        });
    // Player dos vídeos fica num módulo à parte para não pesar no carregamento inicial.
    if (document.querySelector(".demo-toggle[data-video]")) {
        import("./scripts/demo-video.js")
            .then(({ initDemoVideos }) => { if (!runtime.disposed) initDemoVideos(runtime, isEnglish); })
            .catch(() => { /* Sem o módulo, ficam a imagem e o link da demonstração. */ });
    }
})();
