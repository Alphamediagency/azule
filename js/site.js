/* =========================================================
   Azulé · comportamiento del sitio
   ========================================================= */

/* Datos de contacto: llenar cuando estén listos.
   Mientras estén vacíos, los botones muestran un aviso. */
const AZULE = {
  whatsapp: "",            // solo números, con indicativo. Ej: "573001234567"
  correo: "",              // ej: "hola@azule.co"
  mensajeWhatsapp: "Hola, quiero recibir información sobre Azulé."
};

const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Header ----------
   Se oculta al bajar y vuelve a aparecer al subir */
(() => {
  const header = document.querySelector(".header");
  if (!header) return;
  let ultimo = window.scrollY, ancla = ultimo, pendiente = false;
  const actualizar = () => {
    pendiente = false;
    const y = Math.max(0, window.scrollY);
    header.classList.toggle("es-solido", y > 40);
    if (document.body.classList.contains("menu-abierto")) { ultimo = y; return; }
    if (y < 120) { header.classList.remove("esta-oculto"); ancla = y; }
    else if (y > ultimo) { if (y - ancla > 24) header.classList.add("esta-oculto"); }
    else if (y < ultimo) { ancla = y; if (ultimo - y > 0) header.classList.remove("esta-oculto"); }
    if (y > ultimo && header.classList.contains("esta-oculto")) ancla = y;
    if (y < ultimo) ancla = y;
    ultimo = y;
  };
  window.addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } }, { passive: true });
  header.addEventListener("focusin", () => header.classList.remove("esta-oculto"));
  actualizar();

  const boton = document.querySelector(".menu-boton");
  boton?.addEventListener("click", () => {
    const abierto = document.body.classList.toggle("menu-abierto");
    boton.setAttribute("aria-expanded", abierto);
    document.body.style.overflow = abierto ? "hidden" : "";
    header.classList.remove("esta-oculto");
  });
  document.querySelectorAll(".nav a").forEach(a => a.addEventListener("click", () => {
    document.body.classList.remove("menu-abierto");
    document.body.style.overflow = "";
  }));
})();

/* ---------- Contacto: WhatsApp y correo ---------- */
(() => {
  document.querySelectorAll("[data-whatsapp]").forEach(a => {
    if (AZULE.whatsapp) {
      a.href = `https://wa.me/${AZULE.whatsapp}?text=${encodeURIComponent(AZULE.mensajeWhatsapp)}`;
      a.target = "_blank"; a.rel = "noopener";
    } else {
      a.href = "contacto.html";
      a.title = "El número de WhatsApp aún no está configurado";
    }
  });
  document.querySelectorAll("[data-correo]").forEach(el => {
    if (AZULE.correo) { el.textContent = AZULE.correo; if (el.tagName === "A") el.href = `mailto:${AZULE.correo}`; }
  });
})();

/* ---------- Revelado de fotos grandes ---------- */
(() => {
  const els = document.querySelectorAll(".revela");
  if (!("IntersectionObserver" in window) || reducido) { els.forEach(e => e.classList.add("visible")); return; }
  const io = new IntersectionObserver(entradas => entradas.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
  }), { threshold: .15 });
  els.forEach(e => io.observe(e));
})();

/* ---------- Comparador antes / después ---------- */
document.querySelectorAll(".comparador").forEach(comp => {
  const mango = comp.querySelector(".comparador__mango");
  let arrastrando = false;
  const mover = x => {
    const r = comp.getBoundingClientRect();
    const p = Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100));
    comp.style.setProperty("--pos", p + "%");
    mango.setAttribute("aria-valuenow", Math.round(p));
  };
  comp.addEventListener("pointerdown", e => { arrastrando = true; comp.setPointerCapture(e.pointerId); mover(e.clientX); });
  comp.addEventListener("pointermove", e => arrastrando && mover(e.clientX));
  comp.addEventListener("pointerup", () => arrastrando = false);
  mango.addEventListener("keydown", e => {
    const actual = parseFloat(getComputedStyle(comp).getPropertyValue("--pos")) || 50;
    const paso = e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0;
    if (!paso) return;
    e.preventDefault();
    const p = Math.min(100, Math.max(0, actual + paso));
    comp.style.setProperty("--pos", p + "%");
    mango.setAttribute("aria-valuenow", p);
  });
});

/* ---------- Tira horizontal con flechas ---------- */
document.querySelectorAll("[data-tira]").forEach(ctrl => {
  const tira = document.getElementById(ctrl.dataset.tira);
  if (!tira) return;
  const paso = () => tira.querySelector(".tira__item")?.getBoundingClientRect().width + 24 || 400;
  ctrl.querySelector(".flecha--izq")?.addEventListener("click", () => tira.scrollBy({ left: -paso(), behavior: "smooth" }));
  ctrl.querySelector(".flecha--der")?.addEventListener("click", () => tira.scrollBy({ left: paso(), behavior: "smooth" }));
});

/* ---------- Agua viva (hero) ----------
   Shader WebGL: la textura de agua de la marca con
   ondulación, cáusticas y velo agua marina.
   La textura viene incrustada (js/agua-textura.js), así
   funciona también al abrir el archivo directo. */
(() => {
  const canvas = document.querySelector("canvas.agua-viva");
  if (!canvas) return;

  const vs = `attribute vec2 p; varying vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const fs = `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D tex; uniform float t; uniform vec2 res; uniform vec2 texRes; uniform vec2 mouse;
    vec2 cover(vec2 u){
      float rs = res.x/res.y, rt = texRes.x/texRes.y;
      vec2 s = rs > rt ? vec2(1., rt/rs) : vec2(rs/rt, 1.);
      return (u-.5)*s+.5;
    }
    float caustic(vec2 uv0, float time){
      vec2 p = mod(uv0 * 6.28318, 6.28318) - 250.;
      vec2 i = p; float c = 1.; float inten = .005;
      for (int n = 0; n < 5; n++) {
        float tt = time * (1. - (3.5 / float(n+1)));
        i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
        c += 1. / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
      }
      c /= 5.; c = 1.17 - pow(c, 1.4);
      return clamp(pow(abs(c), 8.), 0., 1.);
    }
    void main(){
      vec2 u = vec2(uv.x, 1.-uv.y);
      float time = t*.18;
      vec2 d = vec2(sin(u.y*9. + time*2.2), cos(u.x*7. - time*1.7)) * .006;
      float dm = distance(u, mouse);
      d += normalize(u-mouse+.0001) * .012 * exp(-dm*9.) * sin(dm*60. - t*3.);
      vec3 foto = texture2D(tex, cover(u + d)).rgb;
      vec3 agua = vec3(.184,.545,.557);
      vec3 profunda = vec3(.086,.282,.290);
      vec3 col = mix(foto, agua, .58);
      col = mix(col, profunda, smoothstep(.35, 1.1, u.y) * .55);
      float c = caustic(u * vec2(res.x/res.y, 1.) * .9 + d*4., time*2.2);
      col += vec3(.78,.96,.94) * c * .28;
      gl_FragColor = vec4(col, 1.);
    }`;

  let gl, prog, U = {}, img, raf = 0, visible = true, inicio = performance.now();
  let mouse = [.5, .5], objetivo = [.5, .5];

  function iniciar() {
    gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl || !img) return false;
    const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["t", "res", "texRes", "mouse"].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); }
    catch (e) { return false; }
    gl.uniform2f(U.texRes, img.width, img.height);
    redimensionar();
    canvas.classList.add("lista");
    return true;
  }
  function redimensionar() {
    if (!gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, canvas.clientWidth * dpr);
    canvas.height = Math.max(1, canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.res, canvas.width, canvas.height);
  }
  function dibujar(ahora) {
    raf = 0;
    if (!gl || gl.isContextLost()) return;
    mouse[0] += (objetivo[0] - mouse[0]) * .04;
    mouse[1] += (objetivo[1] - mouse[1]) * .04;
    gl.uniform1f(U.t, reducido ? 8 : (ahora - inicio) / 1000);
    gl.uniform2f(U.mouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (visible && !reducido && !document.hidden) raf = requestAnimationFrame(dibujar);
  }
  const arrancar = () => { if (!raf) raf = requestAnimationFrame(dibujar); };

  img = new Image();
  img.onload = () => { if (iniciar()) arrancar(); };
  img.src = window.AZULE_AGUA || canvas.dataset.textura;

  window.addEventListener("resize", redimensionar);
  canvas.parentElement.addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect();
    objetivo = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) arrancar(); });
  // Al volver con el botón atrás, el navegador puede restaurar la página congelada
  window.addEventListener("pageshow", () => { if (gl && gl.isContextLost()) iniciar(); arrancar(); });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
  canvas.addEventListener("webglcontextrestored", () => { if (iniciar()) arrancar(); });
})();

/* ---------- Olas con movimiento lento ---------- */
(() => {
  if (reducido) return;
  const olas = [...document.querySelectorAll(".ola[data-viva]")];
  if (!olas.length) return;
  const forma = (fase, alto, desfase) => {
    // Ola amplia: baja a la izquierda, alta (ancha) a la derecha
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const x = i / 24 * 1440;
      const base = 108 - (i / 24) * 70 - desfase;
      const y = base + Math.sin(i / 24 * Math.PI * 2.2 + fase) * alto;
      pts.push([x, y]);
    }
    let d = `M0 ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const cx = (x0 + x1) / 2;
      d += ` Q${x0.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`;
    }
    d += ` T1440 ${pts[pts.length - 1][1].toFixed(1)}`;
    return d;
  };
  const t0 = performance.now();
  const loop = now => {
    const t = (now - t0) / 1000;
    olas.forEach(svg => {
      const linea = svg.querySelector(".linea"), relleno = svg.querySelector(".relleno");
      const d = forma(t * .35, 7, 0);
      relleno.setAttribute("d", d + " L1440 141 L0 141 Z");
      if (linea) linea.setAttribute("d", forma(t * .35 + .6, 7, 16));
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();

/* ---------- Recorrido de cabaña ---------- */
document.querySelectorAll(".recorrido").forEach(rec => {
  const pestañas = rec.querySelectorAll("[data-espacio]");
  const vistas = rec.querySelectorAll(".recorrido__vista");
  const titulo = rec.querySelector(".recorrido__titulo");
  const texto = rec.querySelector(".recorrido__texto");
  const contador = rec.querySelector(".recorrido__contador");
  const mostrar = i => {
    pestañas.forEach((p, j) => p.setAttribute("aria-selected", i === j));
    vistas.forEach((v, j) => v.classList.toggle("activa", i === j));
    const p = pestañas[i];
    if (titulo) titulo.textContent = p.dataset.titulo;
    if (texto) texto.textContent = p.dataset.texto;
    if (contador) contador.textContent = `${i + 1} de ${pestañas.length}`;
    rec.querySelectorAll(".punto.abierto").forEach(x => x.classList.remove("abierto"));
  };
  pestañas.forEach((p, i) => p.addEventListener("click", () => mostrar(i)));
  rec.querySelector(".recorrido__ant")?.addEventListener("click", () => {
    const i = [...pestañas].findIndex(p => p.getAttribute("aria-selected") === "true");
    mostrar((i - 1 + pestañas.length) % pestañas.length);
  });
  rec.querySelector(".recorrido__sig")?.addEventListener("click", () => {
    const i = [...pestañas].findIndex(p => p.getAttribute("aria-selected") === "true");
    mostrar((i + 1) % pestañas.length);
  });
  rec.querySelectorAll(".punto").forEach(punto => {
    punto.querySelector("button").addEventListener("click", e => {
      e.stopPropagation();
      const abierto = punto.classList.contains("abierto");
      rec.querySelectorAll(".punto.abierto").forEach(x => x.classList.remove("abierto"));
      if (!abierto) punto.classList.add("abierto");
    });
  });
  rec.addEventListener("click", () => rec.querySelectorAll(".punto.abierto").forEach(x => x.classList.remove("abierto")));
  mostrar(0);
});

/* ---------- Del amanecer a la hora azulé ---------- */
document.querySelectorAll(".luz").forEach(luz => {
  const rango = luz.querySelector("input[type=range]");
  const capa = luz.querySelector(".luz__capa");
  const foto = luz.querySelector(".luz__foto img");
  const nombre = luz.querySelector(".luz__momento");
  const frase = luz.querySelector(".luz__frase");
  const marcas = luz.querySelectorAll(".luz__marcas button");
  // Momentos: hora, color de capa, opacidad, filtro de la foto
  const M = [
    { h: "6:00", n: "Amanecer", c: [250, 165, 105], o: .24, f: [1.03, .95, 1.02, 0] },
    { h: "12:00", n: "Mediodía", c: [255, 248, 230], o: 0, f: [1.08, 1.06, 1.05, 0] },
    { h: "17:30", n: "Atardecer", c: [222, 120, 58], o: .34, f: [.96, 1.1, 1.06, 0] },
    { h: "18:20", n: "Hora azulé", c: [38, 128, 150], o: .62, f: [.82, .85, 1.04, 0] }
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const aplicar = v => {
    const x = v / 100 * (M.length - 1);
    const i = Math.min(M.length - 2, Math.floor(x)), t = x - i;
    const a = M[i], b = M[i + 1];
    const c = a.c.map((k, j) => Math.round(lerp(k, b.c[j], t)));
    capa.style.background = `rgb(${c.join(",")})`;
    capa.style.opacity = lerp(a.o, b.o, t);
    const f = a.f.map((k, j) => lerp(k, b.f[j], t));
    foto.style.filter = `brightness(${f[0]}) saturate(${f[1]}) contrast(${f[2]}) hue-rotate(${f[3]}deg)`;
    const m = M[Math.round(x)];
    nombre.textContent = m.n;
    luz.querySelector(".luz__hora").textContent = m.h;
    frase.classList.toggle("visible", Math.round(x) === M.length - 1);
    luz.classList.toggle("es-azule", Math.round(x) === M.length - 1);
    marcas.forEach((b, j) => b.setAttribute("aria-pressed", j === Math.round(x)));
    luz.style.setProperty("--avance", v + "%");
  };
  rango.addEventListener("input", () => aplicar(+rango.value));
  marcas.forEach((b, j) => b.addEventListener("click", () => {
    const destino = j / (M.length - 1) * 100, inicio = +rango.value, t0 = performance.now();
    const paso = now => {
      const t = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - t, 3);
      rango.value = lerp(inicio, destino, reducido ? 1 : e);
      aplicar(+rango.value);
      if (t < 1 && !reducido) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }));
  aplicar(+rango.value);
});

/* ---------- Calculadora de la acción ---------- */
document.querySelectorAll(".simulador").forEach(sim => {
  const opciones = {
    plazos: { precio: "$70.000.000", detalle: "Acciones 1 a 25, a plazos", tir: "20,6 %", rec: "4,1 años" },
    contado: { precio: "$63.000.000", detalle: "Acciones 1 a 25, de contado (10 % menos)", tir: "20,8 %", rec: "3,7 años" },
    segunda: { precio: "$75.000.000", detalle: "Acciones 26 a 75, a plazos", tir: "18,9 %", rec: "4,4 años" }
  };
  const pintar = k => {
    const o = opciones[k];
    sim.querySelector("[data-s=precio]").textContent = o.precio;
    sim.querySelector("[data-s=detalle]").textContent = o.detalle;
    sim.querySelector("[data-s=tir]").textContent = o.tir;
    sim.querySelector("[data-s=rec]").textContent = o.rec;
    sim.querySelectorAll("[data-opcion]").forEach(b => b.setAttribute("aria-pressed", b.dataset.opcion === k));
  };
  sim.querySelectorAll("[data-opcion]").forEach(b => b.addEventListener("click", () => pintar(b.dataset.opcion)));
  pintar("plazos");
});

/* ---------- Formulario de contacto ---------- */
document.querySelectorAll("form.formulario").forEach(form => {
  const aviso = form.querySelector(".formulario__aviso");
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const texto = `Hola, soy ${d.get("nombre")}. Me interesa: ${d.get("interes")}.\nCorreo: ${d.get("correo")}\nTeléfono: ${d.get("telefono")}\n${d.get("mensaje") || ""}`;
    if (AZULE.whatsapp) {
      window.open(`https://wa.me/${AZULE.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
    } else if (AZULE.correo) {
      location.href = `mailto:${AZULE.correo}?subject=${encodeURIComponent("Información sobre Azulé")}&body=${encodeURIComponent(texto)}`;
    } else {
      aviso.hidden = false;
      aviso.textContent = "El formulario todavía no está conectado: falta configurar el correo o el WhatsApp de Azulé en js/site.js.";
    }
  });
});

/* ---------- Índice de zonas comunes ---------- */
(() => {
  const enlaces = [...document.querySelectorAll(".indice-zonas a")];
  if (!enlaces.length) return;
  const io = new IntersectionObserver(entradas => entradas.forEach(e => {
    if (e.isIntersecting) enlaces.forEach(a => a.classList.toggle("activo", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  enlaces.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) io.observe(s); });
})();

/* ---------- Índice flotante: aparece después del hero ---------- */
(() => {
  const indice = document.querySelector(".indice-zonas");
  const hero = document.querySelector(".hero");
  const footer = document.querySelector(".footer");
  if (!indice || !hero) return;
  let pasoHero = false, enFooter = false;
  const pintar = () => indice.classList.toggle("visible", pasoHero && !enFooter);
  new IntersectionObserver(([e]) => { pasoHero = !e.isIntersecting; pintar(); }, { rootMargin: "-30% 0px 0px 0px" }).observe(hero);
  if (footer) new IntersectionObserver(([e]) => { enFooter = e.isIntersecting; pintar(); }).observe(footer);
  // Mantener visible la zona activa dentro de la píldora
  const lista = indice.querySelector("ul");
  new MutationObserver(() => {
    const a = indice.querySelector("a.activo");
    if (a && lista.scrollWidth > lista.clientWidth) lista.scrollTo({ left: a.offsetLeft - lista.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
  }).observe(lista, { attributes: true, subtree: true, attributeFilter: ["class"] });
})();

/* Pausar la lancha de la ruta si la persona prefiere menos movimiento */
if (reducido) document.querySelectorAll(".ruta__linea").forEach(svg => svg.pauseAnimations && svg.pauseAnimations());

/* ---------- Video de recorrido: carga al acercarse y solo corre en pantalla ---------- */
document.querySelectorAll(".video-recorrido__video").forEach(v => {
  if (!("IntersectionObserver" in window)) { v.src = v.dataset.src; return; }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      if (!v.src) v.src = v.dataset.src;
      if (!reducido) v.play().catch(() => {});
    } else v.pause();
  }, { rootMargin: "200px 0px" }).observe(v);
});
