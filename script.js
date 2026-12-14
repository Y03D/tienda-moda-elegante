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
$("pay").onclick = function () {
  if (!Object.keys(cart).length) {
    $("msg").textContent = "Añade alguna pieza primero.";
    return;
  }
  cart = {};
  pintarCarrito();
  $("msg").textContent = "Gracias por tu pedido (demostración: no se ha cobrado nada).";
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
