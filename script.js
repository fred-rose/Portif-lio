const menuBtn = document.getElementById("menu-btn");
const menu = document.getElementById("menu");
const linksMenu = document.querySelectorAll("nav a");

menuBtn.addEventListener("click", () => {
    menu.classList.toggle("ativo");

    if (menu.classList.contains("ativo")) {
        menuBtn.innerHTML = "✕";
        menuBtn.setAttribute("aria-label", "Fechar menu");
    } else {
        menuBtn.innerHTML = "☰";
        menuBtn.setAttribute("aria-label", "Abrir menu");
    }
});

linksMenu.forEach((link) => {
    link.addEventListener("click", () => {
        menu.classList.remove("ativo");
        menuBtn.innerHTML = "☰";
        menuBtn.setAttribute("aria-label", "Abrir menu");
    });
});

const observer = new IntersectionObserver(
    (entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("mostrar");
            }
        });
    },
    {
        threshold: 0.15
    }
);

secoes.forEach((secao) => {
    secao.classList.add("esconder");
    observer.observe(secao);
});

window.addEventListener("scroll", () => {
    const header = document.querySelector("header");

    if (window.scrollY > 50) {
        header.classList.add("header-scroll");
    } else {
        header.classList.remove("header-scroll");
    }
});
// TEXTO DIGITANDO

const textoDigitado = document.getElementById("texto-digitado");

const frases = [
    "Desenvolvedor em formação",
    "Estudante de ADS",
    "Focado em desenvolvimento web",
    "Apaixonado por tecnologia",
    "Construindo soluções digitais"
];

let fraseAtual = 0;
let letraAtual = 0;
let apagando = false;

function efeitoDigitacao() {
    const frase = frases[fraseAtual];

    if (!apagando) {
        textoDigitado.textContent = frase.substring(0, letraAtual + 1);
        letraAtual++;

        if (letraAtual === frase.length) {
            apagando = true;
            setTimeout(efeitoDigitacao, 1400);
            return;
        }
    } else {
        textoDigitado.textContent = frase.substring(0, letraAtual - 1);
        letraAtual--;

        if (letraAtual === 0) {
            apagando = false;
            fraseAtual = (fraseAtual + 1) % frases.length;
        }
    }

    const velocidade = apagando ? 45 : 85;
    setTimeout(efeitoDigitacao, velocidade);
}

efeitoDigitacao();


// BARRA DE PROGRESSO + BOTÃO VOLTAR AO TOPO

const scrollProgress = document.getElementById("scroll-progress");
const voltarTopo = document.getElementById("voltar-topo");

window.addEventListener("scroll", () => {
    const alturaTotal = document.documentElement.scrollHeight - window.innerHeight;
    const progresso = (window.scrollY / alturaTotal) * 100;

    scrollProgress.style.width = progresso + "%";

    if (window.scrollY > 500) {
        voltarTopo.classList.add("aparecer");
    } else {
        voltarTopo.classList.remove("aparecer");
    }
});

voltarTopo.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


// DESTACAR LINK ATIVO DO MENU

const linksNavegacao = document.querySelectorAll("nav a");
const secoesPagina = document.querySelectorAll("section");

window.addEventListener("scroll", () => {
    let secaoAtual = "";

    secoesPagina.forEach((secao) => {
        const topoSecao = secao.offsetTop - 160;
        const alturaSecao = secao.offsetHeight;

        if (window.scrollY >= topoSecao && window.scrollY < topoSecao + alturaSecao) {
            secaoAtual = secao.getAttribute("id");
        }
    });

    linksNavegacao.forEach((link) => {
        link.classList.remove("ativo-link");

        if (link.getAttribute("href") === "#" + secaoAtual) {
            link.classList.add("ativo-link");
        }
    });
});
function copiarEmail(event) {
    event.preventDefault();

    const email = "pato.p.rose@gmail.com";

    navigator.clipboard.writeText(email).then(() => {
        alert("E-mail copiado: " + email);
    });
}