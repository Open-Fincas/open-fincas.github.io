// Open Fincas · fotos de fondo al azar, sin repetir, y año del pie de página
(function () {
  var anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  // Fotos reales de las fincas (carpeta img/). Para agregar una, ponerla en img/ y sumar su nombre aquí.
  var FOTOS = [
    "finca-fogata", "finca-noche", "finca-piscina", "finca-colores",
    "finca-jacuzzi-noche", "finca-sala-pingpong", "finca-sala-vista", "finca-sala-alta",
    "finca-terraza-montanas", "finca-casa-vidrio", "finca-piscina-montanas",
    "finca-desde-arriba", "finca-sala-moderna"
  ];
  var DURACION = 5500;   // milisegundos que se ve cada foto
  var FUNDIDO = 1400;    // lo que tarda en pasar de una foto a otra

  var marco = document.querySelector(".fotos");
  var velo = document.querySelector(".velo");
  var barra = document.querySelector(".avance i");
  var visible = document.querySelector(".foto.activa");
  if (!marco || !velo || !visible) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var actual = "finca-fogata";
  var bolsa = [];

  // Mezcla al azar (Fisher-Yates)
  function mezclar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Saca la siguiente foto: todas salen una vez antes de volver a repetir,
  // y nunca sale la misma dos veces seguidas.
  var primeraVuelta = true;
  function siguienteNombre(ultima) {
    if (!bolsa.length) {
      if (primeraVuelta) {
        // la primera foto ya se está viendo: las demás, mezcladas
        bolsa = mezclar(FOTOS.filter(function (n) { return n !== ultima; }));
        primeraVuelta = false;
      } else {
        // vuelta nueva: todas mezcladas, y la primera distinta de la última que salió
        bolsa = mezclar(FOTOS);
        if (bolsa[0] === ultima && bolsa.length > 1) bolsa.push(bolsa.shift());
      }
    }
    return bolsa.shift();
  }

  var proxima = null;   // { nombre, img } ya cargándose
  function prepararProxima() {
    var nombre = siguienteNombre(proxima ? proxima.nombre : actual);
    var img = new Image();
    img.className = "foto";
    img.alt = "";
    img.decoding = "async";
    img.src = "img/" + nombre + ".webp";
    proxima = { nombre: nombre, img: img };
  }

  function arrancarBarra() {
    if (!barra) return;
    barra.style.setProperty("--duracion", DURACION + "ms");
    barra.classList.remove("corre");
    void barra.offsetWidth;          // reinicia la animación
    barra.classList.add("corre");
  }

  var reloj = null;
  function pasar() {
    var p = proxima;
    if (!p) return;
    function mostrar() {
      marco.insertBefore(p.img, velo);
      void p.img.offsetWidth;        // para que el fundido arranque
      p.img.classList.add("activa");
      var vieja = visible;
      vieja.classList.remove("activa");
      setTimeout(function () { if (vieja.parentNode) vieja.parentNode.removeChild(vieja); }, FUNDIDO + 100);
      visible = p.img;
      actual = p.nombre;
      prepararProxima();
      arrancarBarra();
      reloj = setTimeout(pasar, DURACION);
    }
    if (p.img.complete && p.img.naturalWidth) mostrar();
    else {
      p.img.onload = mostrar;
      p.img.onerror = function () { prepararProxima(); reloj = setTimeout(pasar, 500); };
    }
  }

  function iniciar() {
    if (reloj) return;
    arrancarBarra();
    reloj = setTimeout(pasar, DURACION);
  }
  function parar() {
    clearTimeout(reloj); reloj = null;
    if (barra) barra.classList.remove("corre");
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) parar(); else iniciar();
  });

  function empezar() { prepararProxima(); iniciar(); }
  if (document.readyState === "complete") empezar();
  else window.addEventListener("load", empezar);
})();
