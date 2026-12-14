// ===== DATOS: [id, nombre, categoría, precio, color, inicial, etiqueta] =====
var P = [
  [1, "Abrigo cruzado de lana", "Ropa", 289, "#d8cbb6", "A", "Nuevo"],
  [2, "Vestido de seda", "Ropa", 219, "#e3c7c9", "V", "Limitado"],
  [3, "Camisa de lino", "Ropa", 98, "#cdd6dc", "C", ""],
  [4, "Pantalón sastre", "Ropa", 139, "#c9c4b8", "P", ""],
  [5, "Jersey de cachemir", "Ropa", 189, "#dbd0d6", "J", "Nuevo"],
  [6, "Mocasines de piel", "Calzado", 199, "#cdb59a", "M", ""],
  [7, "Botines negros", "Calzado", 229, "#c2c0bc", "B", "Limitado"],
  [8, "Zapatillas blancas", "Calzado", 149, "#e6e2d8", "Z", ""],
  [9, "Bolso de cuero", "Complementos", 329, "#d6b99f", "B", ""],
  [10, "Gafas de sol", "Complementos", 159, "#cbd4c6", "G", "Nuevo"],
  [11, "Pañuelo de seda", "Complementos", 79, "#e0cfe0", "P", ""],
  [12, "Pulsera de plata", "Complementos", 69, "#d3d3dc", "P", ""],
].map(function (a, i) {
  return { id: a[0], n: a[1], c: a[2], p: a[3], bg: a[4], m: a[5], t: a[6], i: i };
});

// ===== ESTADO DE LA TIENDA =====
// cats: categorías | cur: filtro activo | cart: carrito | fav: favoritos | srt: orden | FREE: envío gratis desde
var cats = ["Todo", "Ropa", "Calzado", "Complementos"],
  cur = "Todo",
  cart = {},
  fav = {},
  srt = "0",
  FREE = 150;

// ===== UTILIDADES =====
function $(i) {
  return document.getElementById(i);
}
function eur(x) {
  return x.toLocaleString("es-ES") + " €";
}
function pad(n) {
  return n < 10 ? "0" + n : n;
}

// ===== PINTAR EN PANTALLA =====
function pintarFiltros() {
  $("fl").innerHTML = cats
    .map(function (c) {
      return (
        '<button class="' + (c === cur ? "on" : "") + '" data-c="' + c + '">' + c + "</button>"
      );
    })
    .join("");
}
function pintarProductos() {
  var l = P.filter(function (p) {
    return cur === "Todo" || p.c === cur;
  });
  if (srt === "1")
    l.sort(function (a, b) {
      return a.p - b.p;
    });
  if (srt === "2")
    l.sort(function (a, b) {
      return b.p - a.p;
    });
  $("grid").innerHTML = l
    .map(function (p) {
      return (
        '<article class="card"><div class="pic" style="background:linear-gradient(160deg,' +
        p.bg +
        ",color-mix(in srgb," +
        p.bg +
        ' 70%,#fff))"><span class="no">Nº ' +
        pad(p.id) +
        '</span><span class="mono">' +
        p.m +
        "</span><span></span>" +
        (p.t ? '<span class="tag">' + p.t + "</span>" : "") +
        '<button class="fav" data-f="' +
        p.id +
        '" aria-label="Favorito">' +
        (fav[p.id] ? "♥" : "♡") +
        '</button><button class="quick" data-id="' +
        p.id +
        '">Añadir a la bolsa</button></div><div class="meta"><div><h3>' +
        p.n +
        "</h3><small>" +
        p.c +
        '</small></div><span class="price">' +
        eur(p.p) +
        "</span></div></article>"
      );
    })
    .join("");
}
function pintarCarrito() {
  var t = 0,
    k = 0,
    h = "";
  P.forEach(function (p) {
    var q = cart[p.id] || 0;
    if (q) {
      t += q * p.p;
      k += q;
      h +=
        '<div class="it"><div class="sw" style="background:' +
        p.bg +
        '"></div><div><b>' +
        p.n +
        "</b>" +
        eur(p.p) +
        '</div><div class="qty"><button data-m="' +
        p.id +
        '">−</button> ' +
        q +
        ' <button data-a="' +
        p.id +
        '">+</button></div></div>';
    }
  });
  $("items").innerHTML = h || '<p style="color:var(--mut)">Tu bolsa está vacía.</p>';
  $("tot").textContent = eur(t);
  $("n").textContent = k;
  $("st").textContent =
    t >= FREE
      ? "Tienes envío gratuito."
      : "Te faltan " + eur(FREE - t) + " para el envío gratuito.";
  $("tk").style.width = Math.min(100, (t / FREE) * 100) + "%";
}

// Abre o cierra la bolsa lateral
function show(on) {
  $("drawer").classList.toggle("open", on);
  $("veil").classList.toggle("on", on);
}

// ===== PAGOS =====
// MODO_DEMO = true  -> simula el pago (no cobra nada).
// Cuando conectes tu pasarela real, pon MODO_DEMO = false y completa cada función de PAGOS.
// IMPORTANTE: el precio final SIEMPRE debe calcularse en tu servidor; nunca confíes en el total
// que envía el navegador, y nunca guardes ni manejes números de tarjeta tú mismo.
var MODO_DEMO = true;
var ENVIO = 4.95; // gastos de envío si el subtotal es menor que FREE

function subtotal() {
  var t = 0;
  P.forEach(function (p) {
    t += (cart[p.id] || 0) * p.p;
  });
  return t;
}
function envio() {
  var s = subtotal();
  return s === 0 || s >= FREE ? 0 : ENVIO;
}

// Simula un pago correcto (solo para pruebas)
function simularPago() {
  return new Promise(function (resolver) {
    setTimeout(function () {
      resolver({ ok: true, ref: "DEMO-" + Date.now() });
    }, 1200);
  });
}

// Cada método recibe el "pedido" y debe devolver una Promise con { ok: true, ref: "..." }
var PAGOS = {
  // ---- TARJETA (ej.: Stripe o Redsys) ----
  tarjeta: function (pedido) {
    if (MODO_DEMO) return simularPago();
    // 1) Tu servidor crea el pago:  fetch("/api/crear-pago", { method: "POST", body: JSON.stringify(pedido) })
    // 2) Confirma con los campos seguros montados en #card-element, p. ej. con Stripe:
    //    stripe.confirmCardPayment(clientSecret, { payment_method: { card: cardElement } })
    return Promise.reject(new Error("Pasarela de tarjeta sin configurar."));
  },

  // ---- PAYPAL ----
  paypal: function (pedido) {
    if (MODO_DEMO) return simularPago();
    // Con el SDK oficial de PayPal se pinta su botón en #paypal-button:
    //    paypal.Buttons({ createOrder: ..., onApprove: ... }).render("#paypal-button")
    // Normalmente el botón de PayPal sustituye al botón "Pagar" de este formulario.
    return Promise.reject(new Error("PayPal sin configurar."));
  },

  // ---- BIZUM (a través de una pasarela que lo ofrezca, ej.: Redsys o Monei) ----
  bizum: function (pedido) {
    if (MODO_DEMO) return simularPago();
    // Lo habitual: tu servidor inicia el pago y devuelve una URL; rediriges al cliente:
    //    fetch("/api/bizum/iniciar", ...).then(r => r.json()).then(d => (window.location = d.url))
    return Promise.reject(new Error("Bizum sin configurar."));
  },
};

// ===== AVISO DE PEDIDO PARA TI =====
// Pega aquí la URL de un servicio de formularios (Formspree, Web3Forms...) y te llegará
// un email con cada pedido: qué comprar, a quién y a dónde enviarlo. Vacío = desactivado.
var PEDIDOS_URL = "https://api.web3forms.com/submit";
var PEDIDOS_EXTRA = { access_key: "558ee174-29ef-4387-8ad3-a7a8138e447f" }; // datos fijos que pida tu servicio, p. ej. { access_key: "TU_CLAVE" }

// Devuelve una línea de texto por cada producto del carrito
function listaProductos() {
  return P.filter(function (p) {
    return cart[p.id];
  }).map(function (p) {
    return cart[p.id] + " x " + p.n + " (Nº " + pad(p.id) + ") - " + eur(p.p);
  });
}

function avisarPedido(pedido, ref) {
  if (!PEDIDOS_URL) return;
  var lineas = listaProductos();
  var c = pedido.cliente;
  var datos = Object.assign({}, PEDIDOS_EXTRA, {
    subject: "Nuevo pedido " + ref,
    from_name: "Maison Varano",
    referencia: ref,
    metodo_de_pago: pedido.metodo,
    productos: lineas.join("\n"),
    subtotal: eur(pedido.subtotal),
    envio: eur(pedido.envio),
    total: eur(pedido.total),
    name: c.nombre,
    email: c.email,
    telefono: c.tel,
    direccion: c.direccion + ", " + c.cp + " " + c.ciudad,
  });
  fetch(PEDIDOS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(datos),
  }).catch(function (err) {
    console.error("No se pudo enviar el aviso del pedido:", err);
  });
}

// ===== CONFIRMACIÓN POR EMAIL PARA EL CLIENTE (EmailJS) =====
// Rellena los tres datos de tu cuenta de EmailJS. Si alguno está vacío, no se envía nada.
var EMAILJS_SERVICE = ""; // Service ID
var EMAILJS_TEMPLATE = ""; // Template ID
var EMAILJS_KEY = ""; // Public Key

function avisarCliente(pedido, ref) {
  if (!EMAILJS_SERVICE || !EMAILJS_TEMPLATE || !EMAILJS_KEY) return;
  var c = pedido.cliente;
  fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE,
      template_id: EMAILJS_TEMPLATE,
      user_id: EMAILJS_KEY,
      template_params: {
        to_email: c.email,
        to_name: c.nombre,
        referencia: ref,
        productos: listaProductos().join("\n"),
        total: eur(pedido.total),
        metodo_de_pago: pedido.metodo,
        direccion: c.direccion + ", " + c.cp + " " + c.ciudad,
      },
    }),
  }).catch(function (err) {
    console.error("No se pudo enviar la confirmación al cliente:", err);
  });
}

// ===== CHECKOUT =====
var NOMBRES_METODO = { tarjeta: "tarjeta", paypal: "PayPal", bizum: "Bizum" };

function metodoActual() {
  return document.querySelector('input[name="metodo"]:checked').value;
}

// Muestra el panel del método elegido y actualiza el texto del botón
function elegirMetodo() {
  var m = metodoActual();
  ["tarjeta", "paypal", "bizum"].forEach(function (k) {
    $("panel-" + k).classList.toggle("on", k === m);
  });
  $("coPay").textContent = "Pagar " + eur(subtotal() + envio()) + " con " + NOMBRES_METODO[m];
}

function abrirCheckout() {
  if (!Object.keys(cart).length) {
    $("msg").textContent = "Añade alguna pieza primero.";
    return;
  }
  var s = subtotal(),
    e = envio();
  $("coBox").classList.remove("done");
  $("coMsg").textContent = "";
  $("coSub").textContent = eur(s);
  $("coEnv").textContent = e ? eur(e) : "Gratis";
  $("coTot").textContent = eur(s + e);
  elegirMetodo();
  $("checkout").classList.add("on");
}
function cerrarCheckout() {
  $("checkout").classList.remove("on");
}

// Lee los datos del formulario
function leerDatos() {
  return {
    nombre: $("coNombre").value.trim(),
    email: $("coEmail").value.trim(),
    tel: $("coTel").value.replace(/\s/g, ""),
    direccion: $("coDir").value.trim(),
    ciudad: $("coCiudad").value.trim(),
    cp: $("coCP").value.trim(),
  };
}

// Devuelve un texto de error, o "" si todo está bien
function validar(d) {
  if (d.nombre.length < 3) return "Escribe tu nombre completo.";
  if (!/^\S+@\S+\.\S+$/.test(d.email)) return "Revisa tu correo electrónico.";
  if (!/^[67]\d{8}$/.test(d.tel)) return "Introduce un móvil español válido (9 dígitos).";
  if (d.direccion.length < 5) return "Escribe tu dirección de envío.";
  if (d.ciudad.length < 2) return "Escribe tu ciudad.";
  if (!/^\d{5}$/.test(d.cp)) return "El código postal debe tener 5 dígitos.";
  if (!$("coLegal").checked) return "Debes aceptar los términos de compra.";
  return "";
}

// ===== EVENTOS =====
$("fl").onclick = function (e) {
  var c = e.target.getAttribute("data-c");
  if (c) {
    cur = c;
    pintarFiltros();
    pintarProductos();
  }
};
$("sort").onchange = function () {
  srt = this.value;
  pintarProductos();
};
$("grid").onclick = function (e) {
  var i = e.target.getAttribute("data-id"),
    f = e.target.getAttribute("data-f");
  if (i) {
    cart[i] = (cart[i] || 0) + 1;
    pintarCarrito();
    $("msg").textContent = "";
    show(true);
  }
  if (f) {
    fav[f] = !fav[f];
    pintarProductos();
  }
};
$("items").onclick = function (e) {
  var a = e.target.getAttribute("data-a"),
    m = e.target.getAttribute("data-m");
  if (a) cart[a]++;
  if (m) {
    cart[m]--;
    if (cart[m] <= 0) delete cart[m];
  }
  pintarCarrito();
};
$("open").onclick = function () {
  show(true);
};
$("close").onclick = function () {
  show(false);
};
$("veil").onclick = function () {
  show(false);
};
$("pay").onclick = abrirCheckout;
$("coClose").onclick = cerrarCheckout;
$("coDone").onclick = cerrarCheckout;
$("checkout").onclick = function (e) {
  if (e.target === this) cerrarCheckout();
};
document.onkeydown = function (e) {
  if (e.key === "Escape") {
    cerrarCheckout();
    show(false);
  }
};
document.querySelectorAll('input[name="metodo"]').forEach(function (r) {
  r.onchange = elegirMetodo;
});

// Envío del formulario: valida, paga con el método elegido y confirma
$("coBox").onsubmit = function (e) {
  e.preventDefault();
  var datos = leerDatos();
  var error = validar(datos);
  if (error) {
    $("coMsg").textContent = error;
    return;
  }
  var pedido = {
    cliente: datos,
    items: cart,
    subtotal: subtotal(),
    envio: envio(),
    total: subtotal() + envio(),
    metodo: metodoActual(),
  };
  $("coPay").disabled = true;
  $("coMsg").textContent = "Procesando el pago…";
  PAGOS[pedido.metodo](pedido)
    .then(function (r) {
      avisarPedido(pedido, r.ref); // te llega el pedido por email
      avisarCliente(pedido, r.ref); // confirmación al cliente
      $("coRef").textContent = r.ref;
      $("coBox").classList.add("done");
      cart = {};
      pintarCarrito();
      show(false);
    })
    .catch(function (err) {
      $("coMsg").textContent = "No se pudo completar el pago: " + err.message;
    })
    .then(function () {
      $("coPay").disabled = false;
    });
};
$("nf").onsubmit = function (e) {
  e.preventDefault();
  $("nm").textContent = "Bienvenido a la maison. Te escribiremos pronto.";
  e.target.reset();
};

// ===== INICIO =====
pintarFiltros();
pintarProductos();
pintarCarrito();
