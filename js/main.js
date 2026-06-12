/* ============================================================
   CREANDO · main.js
   Interactividad: menú móvil, carrito (drawer), suscripción, scroll suave
   ============================================================ */
(function () {
  "use strict";

  /* -------- 1. Menú hamburguesa (móvil) -------- */
  const hamburger = document.getElementById("hamburger");
  const navList = document.getElementById("navList");

  if (hamburger && navList) {
    hamburger.addEventListener("click", function () {
      const isOpen = navList.classList.toggle("is-open");
      hamburger.setAttribute("aria-expanded", String(isOpen));
    });

    // Cerrar el menú al pulsar un enlace (en móvil)
    navList.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navList.classList.remove("is-open");
        hamburger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ============================================================
     2. CARRITO (estado en memoria, sin backend ni localStorage)
     ============================================================ */
  // Cada ítem: { nombre, precio, cantidad }
  const cart = [];

  // Referencias del DOM
  const cartToggle = document.getElementById("cartToggle");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartClose = document.getElementById("cartClose");
  const cartClear = document.getElementById("cartClear");
  const cartItemsEl = document.getElementById("cartItems");
  const cartEmptyEl = document.getElementById("cartEmpty");
  const cartTotalEl = document.getElementById("cartTotal");
  const cartCount = document.getElementById("cartCount");

  // Formatea un número como soles peruanos
  function soles(n) {
    return "S/ " + n.toFixed(2);
  }

  // Añade (o incrementa) un producto en el carrito
  function addToCart(nombre, precio) {
    const found = cart.find(function (item) { return item.nombre === nombre; });
    if (found) {
      found.cantidad += 1;
    } else {
      cart.push({ nombre: nombre, precio: precio, cantidad: 1 });
    }
    renderCart();
  }

  // Cambia la cantidad de un producto; si llega a 0, lo elimina
  function changeQty(nombre, delta) {
    const item = cart.find(function (i) { return i.nombre === nombre; });
    if (!item) return;
    item.cantidad += delta;
    if (item.cantidad <= 0) {
      removeItem(nombre);
      return;
    }
    renderCart();
  }

  // Elimina un producto del carrito
  function removeItem(nombre) {
    const idx = cart.findIndex(function (i) { return i.nombre === nombre; });
    if (idx > -1) cart.splice(idx, 1);
    renderCart();
  }

  // Vacía el carrito por completo
  function clearCart() {
    cart.length = 0;
    renderCart();
  }

  // Pinta el estado actual del carrito en el DOM
  function renderCart() {
    // Contador del header = suma de cantidades
    const totalCount = cart.reduce(function (acc, i) { return acc + i.cantidad; }, 0);
    if (cartCount) cartCount.textContent = String(totalCount);

    // Total en soles
    const total = cart.reduce(function (acc, i) { return acc + i.precio * i.cantidad; }, 0);
    if (cartTotalEl) cartTotalEl.textContent = soles(total);

    // Estado vacío
    const isEmpty = cart.length === 0;
    if (cartEmptyEl) cartEmptyEl.hidden = !isEmpty;
    if (cartItemsEl) cartItemsEl.hidden = isEmpty;

    if (!cartItemsEl) return;
    cartItemsEl.innerHTML = "";

    cart.forEach(function (item) {
      const li = document.createElement("li");
      li.className = "cart__item";

      li.innerHTML =
        '<span class="cart__item-name">' + item.nombre + "</span>" +
        '<div class="cart__qty">' +
          '<button class="cart__qty-btn" data-action="dec" aria-label="Quitar una unidad">−</button>' +
          '<span class="cart__qty-num">' + item.cantidad + "</span>" +
          '<button class="cart__qty-btn" data-action="inc" aria-label="Agregar una unidad">+</button>' +
        "</div>" +
        '<span class="cart__item-subtotal">' + soles(item.precio * item.cantidad) + "</span>" +
        '<button class="cart__remove" data-action="remove" aria-label="Eliminar ' + item.nombre + '">' +
          '<i class="fa-solid fa-trash-can" aria-hidden="true"></i>' +
        "</button>";

      // Delegación de eventos por ítem
      li.querySelector('[data-action="dec"]').addEventListener("click", function () {
        changeQty(item.nombre, -1);
      });
      li.querySelector('[data-action="inc"]').addEventListener("click", function () {
        changeQty(item.nombre, 1);
      });
      li.querySelector('[data-action="remove"]').addEventListener("click", function () {
        removeItem(item.nombre);
      });

      cartItemsEl.appendChild(li);
    });
  }

  // -------- Abrir / cerrar el drawer --------
  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    if (cartOverlay) {
      cartOverlay.hidden = false;
      // Forzar reflow para que la transición de opacidad se anime
      void cartOverlay.offsetWidth;
      cartOverlay.classList.add("is-open");
    }
    if (cartToggle) cartToggle.setAttribute("aria-expanded", "true");
  }

  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    if (cartOverlay) {
      cartOverlay.classList.remove("is-open");
      // Ocultar tras la transición
      setTimeout(function () { cartOverlay.hidden = true; }, 300);
    }
    if (cartToggle) cartToggle.setAttribute("aria-expanded", "false");
  }

  // Botones "Añadir al carrito" del catálogo
  document.querySelectorAll(".add-to-cart").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const nombre = btn.getAttribute("data-nombre");
      const precio = parseFloat(btn.getAttribute("data-precio"));
      if (!nombre || isNaN(precio)) return;

      addToCart(nombre, precio);
      openCart();

      // Micro-feedback visual en el botón
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Añadido';
      setTimeout(function () { btn.innerHTML = original; }, 1000);
    });
  });

  // Listeners de apertura / cierre
  if (cartToggle) cartToggle.addEventListener("click", openCart);
  if (cartClose) cartClose.addEventListener("click", closeCart);
  if (cartOverlay) cartOverlay.addEventListener("click", closeCart);
  if (cartClear) cartClear.addEventListener("click", clearCart);

  // Cerrar con la tecla Esc
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && cartDrawer && cartDrawer.classList.contains("is-open")) {
      closeCart();
    }
  });

  // Render inicial (carrito vacío)
  renderCart();

  /* -------- 3. Scroll suave (refuerzo para enlaces internos) --------
     CSS ya aplica scroll-behavior: smooth; este bloque garantiza el
     comportamiento aunque el navegador no lo soporte. */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      const id = link.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* -------- 4. Validación del formulario de suscripción -------- */
  const form = document.getElementById("subscribeForm");
  const emailInput = document.getElementById("emailInput");
  const msg = document.getElementById("subscribeMsg");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (form && emailInput && msg) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const value = emailInput.value.trim();

      if (value === "") {
        showMsg("Por favor, ingresa tu correo electrónico.", "error");
        return;
      }
      if (!emailRegex.test(value)) {
        showMsg("El correo no tiene un formato válido.", "error");
        return;
      }

      showMsg("¡Gracias por suscribirte! 🌱", "ok");
      form.reset();
    });

    function showMsg(text, type) {
      msg.textContent = text;
      msg.className = "subscribe__msg " + type;
    }
  }

  /* ============================================================
     5. BÚSQUEDA (filtra el catálogo en vivo)
     ============================================================ */
  const searchToggle = document.getElementById("searchToggle");
  const searchBar = document.getElementById("searchBar");
  const searchInput = document.getElementById("searchInput");
  const searchClose = document.getElementById("searchClose");
  const catalogEmpty = document.getElementById("catalogEmpty");
  const catalogSection = document.getElementById("maceteros");
  const productCards = Array.from(document.querySelectorAll(".catalog .card"));

  // Normaliza texto: minúsculas y sin tildes/diacríticos.
  // Descompone (NFD) y descarta los signos combinantes (U+0300–U+036F)
  // filtrando por código de carácter, sin depender de regex Unicode.
  function normalize(str) {
    return str
      .toLowerCase()
      .normalize("NFD")
      .split("")
      .filter(function (ch) {
        const code = ch.charCodeAt(0);
        return code < 0x300 || code > 0x36f;
      })
      .join("");
  }

  function openSearch() {
    if (!searchBar) return;
    searchBar.hidden = false;
    if (searchToggle) searchToggle.setAttribute("aria-expanded", "true");
    if (searchInput) searchInput.focus();
  }

  function closeSearch() {
    if (!searchBar) return;
    searchBar.hidden = true;
    if (searchToggle) searchToggle.setAttribute("aria-expanded", "false");
    if (searchInput) searchInput.value = "";
    filterCatalog(""); // restaura todas las tarjetas
  }

  // Muestra/oculta tarjetas según el término
  function filterCatalog(term) {
    const q = normalize(term.trim());
    let visibles = 0;

    productCards.forEach(function (card) {
      const titleEl = card.querySelector(".card__title");
      const name = titleEl ? normalize(titleEl.textContent) : "";
      const match = q === "" || name.indexOf(q) > -1;
      card.classList.toggle("is-hidden", !match);
      if (match) visibles += 1;
    });

    // Mensaje de "sin resultados"
    if (catalogEmpty) catalogEmpty.hidden = !(q !== "" && visibles === 0);
  }

  if (searchToggle) {
    searchToggle.addEventListener("click", function () {
      // Si ya está abierta, la alterna; si no, abre y hace scroll al catálogo
      if (searchBar && !searchBar.hidden) {
        closeSearch();
      } else {
        openSearch();
        if (catalogSection) {
          catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  }
  if (searchClose) searchClose.addEventListener("click", closeSearch);
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      filterCatalog(searchInput.value);
    });
  }

  /* ============================================================
     6. MODAL DE CUENTA (demo: login / registro, sin backend)
     ============================================================ */
  const accountToggle = document.getElementById("accountToggle");
  const accountModal = document.getElementById("accountModal");
  const accountOverlay = document.getElementById("accountOverlay");
  const accountClose = document.getElementById("accountClose");
  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function openAccount() {
    if (accountModal) accountModal.hidden = false;
  }
  function closeAccount() {
    if (accountModal) accountModal.hidden = true;
  }

  // Cambia de pestaña (login / registro)
  function switchTab(tab) {
    const isLogin = tab === "login";
    if (tabLogin) {
      tabLogin.classList.toggle("is-active", isLogin);
      tabLogin.setAttribute("aria-selected", String(isLogin));
    }
    if (tabRegister) {
      tabRegister.classList.toggle("is-active", !isLogin);
      tabRegister.setAttribute("aria-selected", String(!isLogin));
    }
    if (loginForm) loginForm.hidden = !isLogin;
    if (registerForm) registerForm.hidden = isLogin;
  }

  function setFormMsg(id, text, type) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = text;
      el.className = "account-form__msg " + type;
    }
  }

  if (accountToggle) accountToggle.addEventListener("click", openAccount);
  if (accountClose) accountClose.addEventListener("click", closeAccount);
  if (accountOverlay) accountOverlay.addEventListener("click", closeAccount);
  if (tabLogin) tabLogin.addEventListener("click", function () { switchTab("login"); });
  if (tabRegister) tabRegister.addEventListener("click", function () { switchTab("register"); });

  // Validación: iniciar sesión
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const pass = document.getElementById("loginPass").value;

      if (!emailRe.test(email)) {
        setFormMsg("loginMsg", "Ingresa un correo válido.", "error");
        return;
      }
      if (pass.length < 6) {
        setFormMsg("loginMsg", "La contraseña debe tener al menos 6 caracteres.", "error");
        return;
      }
      setFormMsg("loginMsg", "¡Bienvenido! 🌱", "ok");
      loginForm.reset();
      setTimeout(closeAccount, 1000);
    });
  }

  // Validación: registrarse
  if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const pass = document.getElementById("regPass").value;
      const pass2 = document.getElementById("regPass2").value;

      if (name === "") {
        setFormMsg("registerMsg", "Ingresa tu nombre.", "error");
        return;
      }
      if (!emailRe.test(email)) {
        setFormMsg("registerMsg", "Ingresa un correo válido.", "error");
        return;
      }
      if (pass.length < 6) {
        setFormMsg("registerMsg", "La contraseña debe tener al menos 6 caracteres.", "error");
        return;
      }
      if (pass !== pass2) {
        setFormMsg("registerMsg", "Las contraseñas no coinciden.", "error");
        return;
      }
      setFormMsg("registerMsg", "¡Cuenta creada con éxito! 🌱", "ok");
      registerForm.reset();
      setTimeout(closeAccount, 1000);
    });
  }

  /* ============================================================
     7. DOCUMENTOS LEGALES (modales con contenido generado)
     ============================================================ */
  const legalModal = document.getElementById("legalModal");
  const legalOverlay = document.getElementById("legalOverlay");
  const legalClose = document.getElementById("legalClose");
  const legalTitle = document.getElementById("legalTitle");
  const legalBody = document.getElementById("legalBody");
  const legalDialog = legalModal ? legalModal.querySelector(".modal__dialog") : null;

  // Nota de demostración común a todos los documentos
  /*const demoNote =
    '<p class="legal-note">Nota: este es un texto referencial de demostración para un ' +
    "proyecto y debe ser revisado por un profesional antes de cualquier uso real.</p>";*/

  // Contenido de cada documento (título + HTML)
  const legalDocs = {
    privacidad: {
      title: "Política de Privacidad",
      html:
        "<p>En CREANDO valoramos y respetamos tu privacidad. Esta política explica qué datos " +
        "recogemos y cómo los tratamos.</p>" +
        "<h3>¿Qué datos recogemos?</h3>" +
        "<ul>" +
        "<li>Correo electrónico, cuando te suscribes a nuestras novedades.</li>" +
        "<li>Datos de contacto del pedido (nombre, dirección y teléfono) para coordinar la entrega.</li>" +
        "</ul>" +
        "<h3>¿Para qué los usamos?</h3>" +
        "<p>Únicamente para gestionar tus pedidos, responder tus consultas y enviarte información " +
        "sobre nuestros maceteros si así lo autorizas.</p>" +
        "<h3>Confidencialidad</h3>" +
        "<p>No compartimos tus datos con terceros sin tu consentimiento, salvo lo necesario para " +
        "concretar el envío (empresa de mensajería) o cuando la ley lo exija.</p>" +
        "<h3>Tus derechos</h3>" +
        "<p>Conforme a la Ley N° 29733 de Protección de Datos Personales del Perú, puedes ejercer " +
        "tus derechos de acceso, rectificación y cancelación de tus datos escribiéndonos a " +
        '<a href="mailto:Creando@gmail.com">Creando@gmail.com</a>.</p>' // +
        //demoNote,
    },
    ventas: {
      title: "Condiciones de Ventas",
      html:
        "<p>Estas condiciones regulan la compra de maceteros artesanales de cáscara de tamarindo " +
        "en CREANDO.</p>" +
        "<h3>Precios</h3>" +
        "<p>Todos los precios se muestran en soles peruanos (S/) e incluyen los impuestos de ley. " +
        "Los precios pueden variar sin previo aviso, pero nunca afectarán a pedidos ya confirmados.</p>" +
        "<h3>Medios de pago</h3>" +
        "<ul>" +
        "<li>Yape y Plin.</li>" +
        "<li>Transferencia bancaria.</li>" +
        "<li>Tarjetas de débito y crédito.</li>" +
        "</ul>" +
        "<h3>Confirmación del pedido</h3>" +
        "<p>Una vez recibido el pago, te enviaremos la confirmación de tu pedido al correo " +
        "registrado, junto con el detalle de los productos y el plazo de entrega estimado.</p>" +
        "<h3>Envíos y cobertura</h3>" +
        "<p>Realizamos envíos a nivel nacional. El plazo estimado es de 2 a 5 días hábiles en Lima " +
        "y de 4 a 8 días hábiles en provincias, según la zona de destino.</p>" +
        "<h3>Disponibilidad de stock</h3>" +
        "<p>Al ser productos artesanales, el stock es limitado. Si un producto no estuviera " +
        "disponible tras tu compra, te contactaremos para coordinar un cambio o la devolución total.</p>"// +
        //demoNote,
    },
    cambios: {
      title: "Cambios y Devoluciones",
      html:
        "<p>Queremos que disfrutes de tus maceteros. Si algo no salió como esperabas, puedes " +
        "solicitar un cambio o devolución.</p>" +
        "<h3>Plazo</h3>" +
        "<p>Tienes hasta <strong>7 días calendario</strong> desde la recepción del producto para " +
        "solicitar el cambio o la devolución.</p>" +
        "<h3>Estado del producto</h3>" +
        "<p>El producto debe estar sin uso, en buen estado y, de ser posible, con su empaque " +
        "original.</p>" +
        "<h3>¿Cómo solicitarlo?</h3>" +
        "<ul>" +
        '<li>Escríbenos a <a href="mailto:Creando@gmail.com">Creando@gmail.com</a> o al ' +
        "+51 986 564 823 indicando tu número de pedido.</li>" +
        "<li>Cuéntanos el motivo y adjunta una foto del producto.</li>" +
        "<li>Coordinaremos contigo el cambio o la devolución del importe.</li>" +
        "</ul>" +
        "<h3>Costos de envío</h3>" +
        "<p>Si el cambio se debe a un defecto de fábrica o a un error nuestro, CREANDO asume los " +
        "costos de envío. En los demás casos, el costo corre por cuenta del cliente.</p>" // +
        //demoNote,
    },
    cookies: {
      title: "Política de Cookies",
      html:
        "<h3>¿Qué son las cookies?</h3>" +
        "<p>Las cookies son pequeños archivos que se guardan en tu dispositivo cuando visitas un " +
        "sitio web y permiten recordar información sobre tu navegación.</p>" +
        "<h3>¿Qué cookies usamos?</h3>" +
        "<ul>" +
        "<li><strong>Esenciales:</strong> necesarias para el funcionamiento básico del sitio.</li>" +
        "<li><strong>De analítica (si aplica):</strong> nos ayudan a entender de forma anónima " +
        "cómo se usa la página para mejorarla.</li>" +
        "</ul>" +
        "<h3>¿Cómo desactivarlas?</h3>" +
        "<p>Puedes bloquear o eliminar las cookies desde la configuración de tu navegador " +
        "(Chrome, Firefox, Edge o Safari). Ten en cuenta que desactivar algunas cookies puede " +
        "afectar el funcionamiento del sitio.</p>",// +
        //demoNote,
    },
  };

  let lastFocused = null; // elemento que abrió el modal (para devolver el foco)

  // Construye el formulario del Libro de Reclamaciones
  function reclamacionesHTML() {
    return (
      "<p>En cumplimiento del Código de Protección y Defensa del Consumidor, ponemos a tu " +
      "disposición este Libro de Reclamaciones.</p>" +
      '<form class="account-form" id="reclamoForm" novalidate>' +
      '<label class="account-form__label" for="recNombre">Nombre completo</label>' +
      '<input type="text" id="recNombre" class="account-form__input" placeholder="Tu nombre" required />' +
      '<label class="account-form__label" for="recDoc">DNI o correo electrónico</label>' +
      '<input type="text" id="recDoc" class="account-form__input" placeholder="DNI o correo" required />' +
      '<label class="account-form__label" for="recTipo">Tipo</label>' +
      '<select id="recTipo" class="account-form__input">' +
      '<option value="Queja">Queja</option>' +
      '<option value="Reclamo">Reclamo</option>' +
      "</select>" +
      '<label class="account-form__label" for="recDetalle">Detalle del reclamo</label>' +
      '<textarea id="recDetalle" class="account-form__input" placeholder="Describe tu queja o reclamo" required></textarea>' +
      '<button type="submit" class="btn btn--primary account-form__submit">Enviar</button>' +
      '<p class="account-form__msg" id="recMsg" role="status" aria-live="polite"></p>' +
      "</form>" // +
        //demoNote,
    );
  }

  // Valida y "envía" (demo) el Libro de Reclamaciones
  function bindReclamoForm() {
    const recForm = document.getElementById("reclamoForm");
    if (!recForm) return;
    recForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const nombre = document.getElementById("recNombre").value.trim();
      const doc = document.getElementById("recDoc").value.trim();
      const detalle = document.getElementById("recDetalle").value.trim();

      if (nombre === "" || doc === "" || detalle === "") {
        setFormMsg("recMsg", "Por favor, completa todos los campos.", "error");
        return;
      }
      setFormMsg(
        "recMsg",
        "¡Reclamo registrado! Te responderemos a la brevedad. 🌱",
        "ok"
      );
      recForm.reset();
    });
  }

  // Abre el modal legal con el documento solicitado
  function openLegal(key, trigger) {
    const doc = legalDocs[key];
    lastFocused = trigger || null;

    if (key === "reclamaciones") {
      legalTitle.textContent = "Libro de Reclamaciones";
      legalBody.innerHTML = reclamacionesHTML();
      bindReclamoForm();
    } else if (doc) {
      legalTitle.textContent = doc.title;
      legalBody.innerHTML = doc.html;
    } else {
      return;
    }

    legalModal.hidden = false;
    legalBody.scrollTop = 0;
    if (legalClose) legalClose.focus(); // foco al entrar
  }

  function closeLegal() {
    if (!legalModal) return;
    legalModal.hidden = true;
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus(); // devuelve el foco al disparador
    }
  }

  // Enlaces del footer
  document.querySelectorAll(".footer-doc").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      openLegal(link.getAttribute("data-doc"), link);
    });
  });

  if (legalClose) legalClose.addEventListener("click", closeLegal);
  if (legalOverlay) legalOverlay.addEventListener("click", closeLegal);

  // Atrapa el foco dentro del diálogo legal (Tab / Shift+Tab)
  function trapFocus(e, container) {
    if (e.key !== "Tab" || !container) return;
    const focusables = container.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* -------- Cerrar con la tecla Esc y atrapar foco -------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (searchBar && !searchBar.hidden) closeSearch();
      if (accountModal && !accountModal.hidden) closeAccount();
      if (legalModal && !legalModal.hidden) closeLegal();
    }
    // Trampa de foco solo cuando el modal legal está abierto
    if (legalModal && !legalModal.hidden) trapFocus(e, legalDialog);
  });
})();
