/* Brecha Verde — comportamiento del blog (sin dependencias) */
(function () {
  "use strict";

  /* ---------- Menú lateral en móvil ---------- */
  var sidebar = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");
  var menuBtn = document.getElementById("menu-btn");
  function setMenu(open) {
    if (!sidebar) return;
    sidebar.classList.toggle("open", open);
    if (scrim) scrim.classList.toggle("open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!sidebar.classList.contains("open")); });
  if (scrim) scrim.addEventListener("click", function () { setMenu(false); });
  if (sidebar) sidebar.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- Resaltar sección activa en el índice ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove("active"); });
          map[en.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- Gráfica: aparece al entrar en pantalla ---------- */
  var picto = document.querySelector(".picto");
  if (picto) {
    // 100 cuadros = 100 toneladas generadas. 7,48 llenos: 7 enteros + 0,48 del octavo.
    for (var i = 0; i < 100; i++) {
      var c = document.createElement("i");
      c.style.setProperty("--i", i);
      if (i < 7) c.className = "on";
      else if (i === 7) c.className = "part";
      picto.appendChild(c);
    }
  }
  var viz = document.querySelector(".viz");
  if (viz) {
    if ("IntersectionObserver" in window) {
      var vo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { viz.classList.add("in-view"); vo.disconnect(); } });
      }, { threshold: 0.25 });
      vo.observe(viz);
    } else { viz.classList.add("in-view"); }
  }

  /* ---------- Contador del dato principal ---------- */
  var counter = document.querySelector("[data-count]");
  if (counter) {
    var target = parseFloat(counter.getAttribute("data-count"));
    var fmt = function (v) { return v.toFixed(2).replace(".", ","); };
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { counter.textContent = fmt(target); }
    else {
      var t0 = null;
      var step = function (t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / 1400, 1);
        counter.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  /* ---------- Lightbox de la galería ---------- */
  var thumbs = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  var lb = document.getElementById("lightbox");
  if (thumbs.length && lb) {
    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector("p");
    var idx = 0;
    var show = function (n) {
      idx = (n + thumbs.length) % thumbs.length;
      var b = thumbs[idx];
      lbImg.src = b.getAttribute("data-src");
      lbImg.alt = b.getAttribute("data-alt") || "";
      lbCap.textContent = b.getAttribute("data-alt") || "";
    };
    var open = function (n) { show(n); lb.classList.add("open"); lb.focus(); };
    var close = function () { lb.classList.remove("open"); thumbs[idx].focus(); };
    thumbs.forEach(function (b, n) { b.addEventListener("click", function () { open(n); }); });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ---------- Comentarios (se guardan solo en este navegador) ---------- */
  var box = document.querySelector(".comments[data-key]");
  if (box) {
    var key = "brecha-verde:comentarios:" + box.getAttribute("data-key");
    var form = box.querySelector("form");
    var list = box.querySelector(".c-list");
    var clear = box.querySelector(".clear-comments");

    var load = function () {
      try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
    };
    var save = function (arr) {
      try { localStorage.setItem(key, JSON.stringify(arr)); return true; } catch (e) { return false; }
    };
    var render = function () {
      var arr = load();
      list.textContent = "";
      if (!arr.length) {
        var li = document.createElement("li");
        li.className = "c-empty";
        li.textContent = "Aún no hay comentarios. ¡Sé la primera persona en opinar!";
        list.appendChild(li);
      }
      arr.slice().reverse().forEach(function (c) {
        var li = document.createElement("li");
        li.className = "c-item";
        var h = document.createElement("header");
        var b = document.createElement("b"); b.textContent = c.name;
        var d = document.createElement("span");
        d.textContent = new Date(c.date).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
        h.appendChild(b); h.appendChild(d);
        var p = document.createElement("p"); p.textContent = c.text;
        li.appendChild(h); li.appendChild(p);
        list.appendChild(li);
      });
      if (clear) clear.hidden = !arr.length;
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var text = form.elements.text.value.trim();
      if (!name || !text) return;
      var arr = load();
      arr.push({ name: name.slice(0, 60), text: text.slice(0, 800), date: new Date().toISOString() });
      if (!save(arr)) alert("Tu navegador no permite guardar comentarios en este momento.");
      form.reset();
      render();
    });
    if (clear) clear.addEventListener("click", function () {
      if (confirm("¿Borrar los comentarios guardados en este navegador?")) { save([]); render(); }
    });
    render();
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
