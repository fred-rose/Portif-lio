const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function initScrollAnimations(runtime) {
    if (typeof IntersectionObserver !== "function") return;
    // Só os cabeçalhos de seção entram com fade; os cards já aparecem prontos.
    const selectors = ".secao-cabecalho";
    const elements = [...document.querySelectorAll(selectors)];
    const pending = new Set();
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) { pending.add(entry.target); observer.unobserve(entry.target); }
        runtime.wake();
    }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });
    for (const element of elements) {
        if (runtime.state.motion && element.getBoundingClientRect().top > innerHeight) {
            const siblings = [...element.parentElement.children];
            element.style.setProperty("--reveal-delay", `${Math.min(siblings.indexOf(element) % 3, 2) * 65}ms`);
            element.classList.add("reveal-pending");
            observer.observe(element);
        }
    }
    runtime.listen(document, "focusin", event => {
        const parent = event.target.closest?.(".reveal-pending");
        if (parent) { pending.add(parent); runtime.wake(); }
    });
    const unsubscribe = runtime.onPolicy(state => {
        if (!state.motion) { elements.forEach(element => pending.add(element)); runtime.wake(); }
    });
    runtime.add({
        update() {
            for (const element of pending) { element.classList.remove("reveal-pending"); element.classList.add("reveal-ready"); }
            pending.clear();
            return false;
        },
        dispose() {
            observer.disconnect(); unsubscribe(); pending.clear();
            elements.forEach(element => element.classList.remove("reveal-pending"));
        }
    });
}

// Camadas do checkout: entram uma única vez quando metade do desenho aparece; depois disso, ficam paradas.
function initCheckoutLayers(runtime) {
    const stage = document.querySelector(".checkout-camadas");
    if (!stage || typeof IntersectionObserver !== "function") return;
    const large = matchMedia("(min-width: 768px) and (min-height: 600px)");
    const saveData = () => Boolean(navigator.connection?.saveData);
    let seen = false;
    const finish = () => stage.classList.remove("camadas-espera", "camadas-entra");
    const observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < .5) return;
        seen = true; observer.disconnect();
        if (stage.classList.contains("camadas-espera") && runtime.state.motion && large.matches && !saveData()) {
            stage.classList.replace("camadas-espera", "camadas-entra");
        } else finish();
    }, { threshold: .5 });
    const apply = state => {
        stage.classList.toggle("sem-camadas", saveData());
        if (!state.motion || saveData()) finish();
        else if (!seen) stage.classList.add("camadas-espera");
    };
    const unsubscribe = runtime.onPolicy(apply);
    runtime.listen(navigator.connection, "change", () => apply(runtime.state));
    runtime.listen(stage, "animationend", event => { if (event.target.classList.contains("camada-3")) finish(); });
    observer.observe(stage);
    runtime.add({ dispose() { observer.disconnect(); unsubscribe(); finish(); } });
}

function initParallax(runtime) {
    const hero = document.getElementById("inicio");
    const layers = [...(hero?.querySelectorAll("[data-depth]") || [])].map(element => ({
        element, depth: Number(element.dataset.depth) || 0
    }));
    const atmosphere = [...document.querySelectorAll(".page-atmosphere i")];
    const timeline = document.querySelector(".timeline");
    let heroTop = 0, heroHeight = 1, timelineTop = 0, timelineHeight = 1;
    let x = 0, y = 0;
    runtime.add({
        measure(state) {
            if (!state.layoutDirty) return;
            if (hero) { heroTop = hero.getBoundingClientRect().top + state.y; heroHeight = hero.offsetHeight; }
            if (timeline) { timelineTop = timeline.getBoundingClientRect().top + state.y; timelineHeight = Math.max(1, timeline.offsetHeight); }
        },
        update(state) {
            const enabled = state.motion && state.width > 650;
            const inHero = Boolean(hero) && state.y < heroTop + heroHeight && state.y + state.height > heroTop;
            const targetX = enabled && state.fine && state.pointerActive && inHero ? (state.x / state.width - .5) * 2 : 0;
            const targetY = enabled && state.fine && state.pointerActive && inHero ? (state.pointerY / state.height - .5) * 2 : 0;
            const ease = 1 - Math.exp(-5 * state.dt);
            x += (targetX - x) * ease; y += (targetY - y) * ease;
            if (!enabled) { x = 0; y = 0; }
            if (inHero || state.layoutDirty || !enabled) {
                const scroll = enabled ? clamp(state.y - heroTop, -state.height, heroHeight) : 0;
                for (const { element, depth } of layers) {
                    element.style.transform = enabled ? `translate3d(${(x * depth * 65).toFixed(2)}px, ${(scroll * depth * .4 + y * depth * 45).toFixed(2)}px, 0)` : "none";
                }
            }
            if (state.scrollDirty || state.layoutDirty) {
                const pageRatio = state.y / Math.max(1, state.pageHeight - state.height);
                atmosphere.forEach((layer, index) => { layer.style.transform = enabled ? `translate3d(0, ${pageRatio * (index ? -140 : 90)}px, 0)` : "none"; });
                timeline?.style.setProperty("--timeline-progress", state.motion ? clamp((state.y + state.height * .7 - timelineTop) / timelineHeight, 0, 1) : 1);
            }
            return enabled && inHero && (Math.abs(x - targetX) + Math.abs(y - targetY) > .001);
        },
        dispose() {
            layers.forEach(({ element }) => element.style.removeProperty("transform"));
            atmosphere.forEach(element => element.style.removeProperty("transform"));
            timeline?.style.removeProperty("--timeline-progress");
        }
    });
}

function initProjectTilt(runtime) {
    let active = null, bounds = null, x = 0, y = 0;
    const light = document.querySelector(".cursor-light");
    let cursorX = 0, cursorY = 0, cursorStarted = false;
    runtime.add({
        measure(state) {
            const next = state.motion && state.fine && state.pointerActive ? state.hoverCard : null;
            if (next && (next !== active || state.scrollDirty || state.layoutDirty)) bounds = next.getBoundingClientRect();
        },
        update(state) {
            const enabled = state.motion && state.fine && state.width > 650 && state.pointerActive;
            const next = enabled ? state.hoverCard : null;
            if (active !== next) {
                if (active) { active.classList.remove("tilt-active"); active.style.setProperty("--tilt-x", "0deg"); active.style.setProperty("--tilt-y", "0deg"); }
                active = next; x = 0; y = 0;
                active?.classList.add("tilt-active");
            }
            const ease = 1 - Math.exp(-10 * state.dt);
            let settling = false;
            if (active && bounds) {
                const px = clamp((state.x - bounds.left) / Math.max(1, bounds.width), 0, 1);
                const py = clamp((state.pointerY - bounds.top) / Math.max(1, bounds.height), 0, 1);
                const targetX = (.5 - py) * 4, targetY = (px - .5) * 4;
                x += (targetX - x) * ease; y += (targetY - y) * ease;
                active.style.setProperty("--tilt-x", `${x.toFixed(3)}deg`);
                active.style.setProperty("--tilt-y", `${y.toFixed(3)}deg`);
                active.style.setProperty("--shine-x", `${(px * 100).toFixed(1)}%`);
                active.style.setProperty("--shine-y", `${(py * 100).toFixed(1)}%`);
                settling = Math.abs(targetX - x) + Math.abs(targetY - y) > .005;
            }
            light?.classList.toggle("is-active", enabled);
            if (enabled && light) {
                if (!cursorStarted) { cursorX = state.x; cursorY = state.pointerY; cursorStarted = true; }
                cursorX += (state.x - cursorX) * ease; cursorY += (state.pointerY - cursorY) * ease;
                light.style.transform = `translate3d(${(cursorX - 180).toFixed(1)}px, ${(cursorY - 180).toFixed(1)}px, 0)`;
                settling ||= Math.abs(state.x - cursorX) + Math.abs(state.pointerY - cursorY) > .2;
            } else cursorStarted = false;
            return enabled && settling;
        },
        dispose() {
            if (active) {
                active.classList.remove("tilt-active");
                ["--tilt-x", "--tilt-y", "--shine-x", "--shine-y"].forEach(name => active.style.removeProperty(name));
            }
            light?.classList.remove("is-active");
            light?.style.removeProperty("transform");
        }
    });
}

function initThreeScene(runtime) {
    const host = document.getElementById("hero-scene");
    if (!host?.parentElement || typeof IntersectionObserver !== "function") return;
    const visual = host.parentElement;
    let inView = false, loading = false, failed = false, disposed = false;
    let scene = null, removeScene = null;
    function release() {
        removeScene?.(); removeScene = null; scene = null;
        visual.classList.remove("has-webgl"); host.replaceChildren();
    }
    function eligible() { return runtime.state.motion && runtime.state.width > 650 && !navigator.connection?.saveData; }
    async function reconcile() {
        if (disposed) return;
        if (!eligible()) { release(); host.dataset.scene = "static"; return; }
        if (scene) { scene.active = inView; runtime.wake(); return; }
        if (!inView || loading || failed || !runtime.state.visible) return;
        loading = true; host.dataset.scene = "loading";
        let context;
        try {
            const canvas = document.createElement("canvas");
            context = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "low-power" });
            if (!context) throw new Error("WebGL2 unavailable");
            const { createThreeScene } = await import("./three-scene.js");
            if (disposed || !eligible() || !inView || !runtime.state.visible) {
                context.getExtension("WEBGL_lose_context")?.loseContext();
                if (!disposed) host.dataset.scene = eligible() ? "fallback" : "static";
                return;
            }
            scene = createThreeScene({ host, canvas, context, onLost: () => {
                failed = true; release(); host.dataset.scene = "fallback";
            } });
            scene.active = inView; removeScene = runtime.add(scene);
            visual.classList.add("has-webgl"); host.dataset.scene = "ready";
        } catch {
            failed = true; release(); host.dataset.scene = "fallback";
            context?.getExtension("WEBGL_lose_context")?.loseContext();
        } finally { loading = false; }
    }
    const observer = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting;
        if (scene) scene.active = inView;
        reconcile(); runtime.wake();
    });
    observer.observe(visual);
    const unsubscribe = runtime.onPolicy(reconcile);
    runtime.listen(navigator.connection, "change", reconcile);
    runtime.add({
        update(state) { if (state.layoutDirty) reconcile(); return false; },
        dispose() { disposed = true; observer.disconnect(); unsubscribe(); release(); }
    });
}

export function initExperience(runtime) {
    initScrollAnimations(runtime);
    initCheckoutLayers(runtime);
    initParallax(runtime);
    initProjectTilt(runtime);
    initThreeScene(runtime);
}
