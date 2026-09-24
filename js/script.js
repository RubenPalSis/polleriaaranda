/* ==========================================================================
   POLLERÍA ARANDA · Interacciones
   - Menú móvil (abrir / cerrar / teclado)
   - Header al hacer scroll
   - Enlace activo según sección
   - Animaciones de aparición (IntersectionObserver)
   - Botón flotante de WhatsApp (aparece al hacer scroll)
   - Día actual en el horario
   - Año automático del footer
   ========================================================================== */
(function () {
    "use strict";

    var root = document.documentElement;
    root.classList.add("js");

    var header = document.getElementById("header");
    var nav = document.getElementById("nav");
    var toggle = document.getElementById("navToggle");
    var overlay = document.getElementById("navOverlay");
    var navLinks = document.querySelectorAll(".nav__link");
    var waFloat = document.getElementById("waFloat");
    var mobileQuery = window.matchMedia("(max-width: 960px)");

    /* ---------- Menú móvil ---------- */
    function openMenu() {
        nav.classList.add("is-open");
        overlay.hidden = false;
        // Forzar reflow para que la transición de opacidad se aplique
        void overlay.offsetWidth;
        overlay.classList.add("is-visible");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Cerrar menú");
        document.body.classList.add("menu-open");
        var firstLink = nav.querySelector("a");
        if (firstLink) firstLink.focus();
    }

    function closeMenu(returnFocus) {
        if (!nav.classList.contains("is-open")) return;
        nav.classList.remove("is-open");
        overlay.classList.remove("is-visible");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menú");
        document.body.classList.remove("menu-open");
        setTimeout(function () { overlay.hidden = true; }, 350);
        if (returnFocus) toggle.focus();
    }

    toggle.addEventListener("click", function () {
        if (nav.classList.contains("is-open")) {
            closeMenu(false);
        } else {
            openMenu();
        }
    });

    overlay.addEventListener("click", function () { closeMenu(false); });

    // Cerrar al pulsar cualquier enlace del menú
    nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) closeMenu(false);
    });

    // Escape para cerrar y mantener el foco dentro del menú abierto
    document.addEventListener("keydown", function (e) {
        if (!nav.classList.contains("is-open")) return;

        if (e.key === "Escape") {
            closeMenu(true);
            return;
        }

        if (e.key === "Tab") {
            var focusables = [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll("a")));
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    // Si se pasa a escritorio con el menú abierto, cerrarlo
    function onBreakpointChange(e) {
        if (!e.matches) closeMenu(false);
    }
    if (mobileQuery.addEventListener) {
        mobileQuery.addEventListener("change", onBreakpointChange);
    } else if (mobileQuery.addListener) {
        mobileQuery.addListener(onBreakpointChange);
    }

    /* ---------- Header y botón de WhatsApp al hacer scroll ---------- */
    var ticking = false;

    function onScroll() {
        var y = window.scrollY || window.pageYOffset;
        header.classList.toggle("is-scrolled", y > 40);
        if (waFloat) waFloat.classList.toggle("is-visible", y > window.innerHeight * 0.5);
        ticking = false;
    }

    window.addEventListener("scroll", function () {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    /* ---------- Enlace activo según la sección visible ---------- */
    var linkMap = {};
    navLinks.forEach(function (link) {
        linkMap[link.getAttribute("href").slice(1)] = link;
    });

    var sections = Object.keys(linkMap)
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

    function setActive(id) {
        navLinks.forEach(function (link) {
            var isActive = link === linkMap[id];
            link.classList.toggle("is-active", isActive);
            if (isActive) {
                link.setAttribute("aria-current", "true");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    /* ---------- Animaciones y navegación con IntersectionObserver ---------- */
    var revealEls = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        // Pequeño escalonado para elementos hermanos (tarjetas, features)
        revealEls.forEach(function (el) {
            var siblings = el.parentElement.querySelectorAll(":scope > .reveal");
            var index = Array.prototype.indexOf.call(siblings, el);
            if (index > 0) el.style.setProperty("--reveal-delay", Math.min(index, 5) * 0.08 + "s");
        });

        var revealObserver = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

        revealEls.forEach(function (el) { revealObserver.observe(el); });

        var sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: "-45% 0px -50% 0px" });

        sections.forEach(function (section) { sectionObserver.observe(section); });
    } else {
        // Navegadores antiguos: mostrar todo directamente
        revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }

    /* ---------- Día actual en el horario ---------- */
    var today = new Date().getDay(); // 0 = domingo ... 6 = sábado
    var todayRow = document.querySelector('.schedule__row[data-day="' + today + '"]');
    if (todayRow) todayRow.classList.add("is-today");

    /* ---------- Año automático del footer ---------- */
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
