/* ==========================================================================
   POLLERÍA ARANDA · Interacciones
   - Menú móvil (abrir / cerrar / teclado)
   - Header al hacer scroll
   - Enlace activo según sección
   - Animaciones de aparición (IntersectionObserver)
   - Botón flotante de WhatsApp (aparece al hacer scroll)
   - Horario: día actual y estado "Abierto ahora / Cerrado"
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

    /* ---------- Horario: día actual y estado "Abierto ahora" ----------
       Usa la hora de Zaragoza (Europe/Madrid) aunque el visitante esté en otra zona.
       Los horarios se leen de los atributos data-open / data-close del HTML. */
    var dayNames = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    var statusEl = document.getElementById("scheduleStatus");
    var rows = document.querySelectorAll(".schedule__row");

    function toMinutes(hhmm) {
        var parts = hhmm.split(":");
        return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    }

    function madridNow() {
        try {
            var parts = new Intl.DateTimeFormat("en-GB", {
                timeZone: "Europe/Madrid",
                weekday: "short",
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23"
            }).formatToParts(new Date());
            var map = {};
            parts.forEach(function (p) { map[p.type] = p.value; });
            var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
            return { day: days[map.weekday], minutes: parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10) };
        } catch (e) {
            var d = new Date();
            return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
        }
    }

    function getHours(day) {
        var row = document.querySelector('.schedule__row[data-day="' + day + '"]');
        if (!row || !row.dataset.open || !row.dataset.close) return null;
        return { open: row.dataset.open, close: row.dataset.close };
    }

    function updateSchedule() {
        var now = madridNow();

        rows.forEach(function (row) {
            row.classList.toggle("is-today", row.dataset.day === String(now.day));
        });

        if (!statusEl) return;
        var today = getHours(now.day);
        var text;
        var isOpen = false;

        if (today && now.minutes >= toMinutes(today.open) && now.minutes < toMinutes(today.close)) {
            isOpen = true;
            text = "Abierto ahora · cierra a las " + today.close;
        } else if (today && now.minutes < toMinutes(today.open)) {
            text = "Cerrado ahora · abre hoy a las " + today.open;
        } else {
            text = "Cerrado ahora";
            for (var i = 1; i <= 7; i++) {
                var day = (now.day + i) % 7;
                var next = getHours(day);
                if (next) {
                    text += " · abre " + (i === 1 ? "mañana" : "el " + dayNames[day]) + " a las " + next.open;
                    break;
                }
            }
        }

        statusEl.textContent = text;
        statusEl.classList.toggle("is-open", isOpen);
        statusEl.hidden = false;
    }

    updateSchedule();
    setInterval(updateSchedule, 60000);

    /* ---------- Año automático del footer ---------- */
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
