/* --- formularios plegables --- */

/* Cada sección que nos pide algo lleva su formulario dentro y su propio botón
   de enviar: se guardan por separado y ninguna espera a las demás. Guardado lo
   suyo, el cuerpo se pliega y queda la línea de resumen con su botón, que lo
   vuelve a abrir para cambiarlo y reenviarlo.

   `alto` es el tope de `max-height` del cuerpo (ver la hoja de estilos). Va
   holgado a propósito: quedarse corto recorta el contenido, y pasarse solo
   cuesta que el primer tramo de la animación no se vea, que es lo que tapa el
   desvanecido. En móvil estrecho estos bloques crecen bastante —los dos
   trayectos se apilan, y la playlist suma tres canciones y seis resultados—,
   así que conviene medirlos antes de bajar ninguno.
   `resumen` devuelve lo que se lee plegado, o cadena vacía si todavía no hay
   nada guardado, y es también lo que decide si el bloque se pliega. */
var BLOQUES = [
  { id: 'confirmar',  alto: '44rem', resumen: resumenConfirmar },
  { id: 'alergias',   alto: '44rem', resumen: resumenAlergias },
  { id: 'transporte', alto: '90rem', resumen: resumenTransporte },
  { id: 'playlist',   alto: '90rem', resumen: resumenPlaylist }
];

function altoDe(id) {
  for (var i = 0; i < BLOQUES.length; i++) {
    if (BLOQUES[i].id === id) return BLOQUES[i].alto;
  }
  return '90rem';
}

/* El `.estado` va fuera del cuerpo a propósito: dentro, el «Guardado» se
   plegaría con el formulario justo al aparecer y nadie llegaría a leerlo. */
function bloque(id, cuerpo) {
  return '<div class="bloque" id="bloque-' + id + '">' +
           '<p class="resumen" id="resumen-' + id + '" hidden>' +
             '<span class="resumen-texto" id="resumen-texto-' + id + '"></span>' +
             '<button type="button" class="cambiar" id="cambiar-' + id + '"' +
               ' aria-expanded="false" aria-controls="cuerpo-' + id + '">' +
               escapar(t('bloque_cambiar')) + '</button>' +
           '</p>' +
           '<div class="cuerpo" id="cuerpo-' + id + '" style="--alto:' + altoDe(id) + '">' +
             cuerpo +
           '</div>' +
           '<p class="estado" id="estado-' + id + '" aria-live="polite"></p>' +
         '</div>';
}

/* El botón dice lo que va a hacer, no en qué estado está. */
function plegarBloque(id, si) {
  var caja = document.getElementById('bloque-' + id);
  var boton = document.getElementById('cambiar-' + id);
  if (!caja || !boton) return;

  caja.className = si ? 'bloque plegado' : 'bloque';
  boton.setAttribute('aria-expanded', si ? 'false' : 'true');
  boton.textContent = si ? t('bloque_cambiar') : t('bloque_cerrar');
}

/* El único sitio que decide qué se pliega: si un bloque tiene resumen es que
   sus datos están en la hoja, así que se pliega. `abrir` es el id del bloque
   que hay que dejar abierto aunque tenga resumen, porque el invitado está en
   ello (las canciones se guardan una a una y no hay que cerrarle la sección en
   mitad de la faena). */
function repasarBloques(abrir) {
  for (var i = 0; i < BLOQUES.length; i++) {
    var b = BLOQUES[i];
    var linea = document.getElementById('resumen-' + b.id);
    if (!linea) continue;

    var texto = b.resumen();
    linea.hidden = !texto;

    if (texto) {
      document.getElementById('resumen-texto-' + b.id).innerHTML =
        '<span class="solo-voz">' + escapar(t('resumen_marca_voz')) + ': </span>' +
        '<span class="resumen-marca" aria-hidden="true">✓ </span>' + escapar(texto);
    }
    /* Cerrado el formulario no queda nada que cambiar: fuera el botón, y plegado
       aunque estuviera en ello. Las canciones aguantan mientras quede hueco. */
    var fijo = cerrado && !(b.id === 'playlist' && canciones.length < MAX_CANCIONES);
    document.getElementById('cambiar-' + b.id).hidden = fijo;
    plegarBloque(b.id, !!texto && (fijo || b.id !== abrir));
  }
  repasarCierre();
}

/* La línea que avisa de que lo enviado no se podrá cambiar y, una vez cerrado,
   dice que ya está todo. Va una en «Confirmar» y otra en «Más detalles»: la de
   «Confirmar», abierto el formulario, solo sale para quien no puede venir, que
   es el único que lo cierra desde ahí. */
function lineaCierre(id) {
  return '<p class="promesa cierre" id="cierre-' + id + '" hidden></p>';
}

function repasarCierre() {
  var deConfirmar = document.getElementById('cierre-confirmar');
  var deDetalles = document.getElementById('cierre-mas-detalles');
  if (!deConfirmar || !deDetalles) return;

  deConfirmar.hidden = !cerrado && elegido !== false;
  deConfirmar.textContent = cerrado ? t('cierre_hecho') : t('cierre_aviso_no');
  deDetalles.hidden = false;
  deDetalles.textContent = cerrado ? t('cierre_hecho') : t('cierre_aviso');
}

/* Lo que se cuenta cuando un envío no ha salido. */
function textoError(d, porDefecto) {
  return d && d.error === 'cerrado' ? t('error_cerrado') : porDefecto;
}

/* Los botones de las líneas de resumen. Abren el bloque para reenviar, y lo
   vuelven a plegar sin tocar nada si se abrió por error. */
function cablearCambiar(id) {
  var boton = document.getElementById('cambiar-' + id);
  if (!boton) return;

  boton.onclick = function () {
    plegarBloque(id, boton.getAttribute('aria-expanded') === 'true');
    // El «Guardado» de antes no dice nada del formulario que se acaba de abrir.
    estadoBloque(id, '');
  };
}

/* --- resúmenes --- */

function resumenConfirmar() {
  if (!guardado.asiste) return '';
  var nota = document.getElementById('nota');
  return (elegido ? t('resumen_si') : t('resumen_no')) +
         (nota && nota.value.replace(/^\s+|\s+$/g, '') ? ' · ' + t('resumen_con_mensaje') : '');
}

function resumenAlergias() {
  return guardado.alergenos ? (alergenosTexto() || SIN_ALERGIAS) : '';
}

/* Sale solo cuando están guardadas todas las elecciones: ida y vuelta. */
function resumenTransporte() {
  var tramos = tramosPedidos();
  var partes = [];
  for (var i = 0; i < tramos.length; i++) {
    if (!guardado[tramos[i]]) return '';
    partes.push(textoTramo(tramos[i], tramos[i] === 'ida' ? ida : vuelta));
  }
  return partes.join(' · ');
}

function textoTramo(tramo, valor) {
  if (valor === SIN_TRAMO) {
    return t(tramo === 'ida' ? 'resumen_sin_ida' : 'resumen_sin_vuelta');
  }
  return t(tramo === 'ida' ? 'resumen_ida' : 'resumen_vuelta', { hora: valor });
}

/* Este no mira `guardado`: cada canción se guarda al añadirla, así que tenerlas
   ya es tenerlas mandadas. */
function resumenPlaylist() {
  if (!canciones.length) return '';
  return canciones.length === 1
    ? t('resumen_playlist_uno')
    : t('resumen_playlist', { n: canciones.length });
}

/* --- envíos --- */

function estadoBloque(id, texto, mal) {
  var e = document.getElementById('estado-' + id);
  if (!e) return;
  e.className = mal ? 'estado mal' : 'estado';
  e.textContent = texto;
}

/* Lo que es igual en los tres envíos: bloquear el botón, contar lo que pasa y,
   si sale bien, dar el campo por guardado, plegar el bloque y repasar el índice
   —que es donde se ve la lista de recados—. */
function enviarBloque(id, cuerpo, campos, bien) {
  var boton = document.getElementById('enviar-' + id);
  boton.disabled = true;
  estadoBloque(id, t('guardando'));

  pedir('POST', API, JSON.stringify(cuerpo), function (d) {
    boton.disabled = false;
    if (!d || !d.ok) {
      estadoBloque(id, textoError(d, t('error_guardar')), true);
      return;
    }

    /* Que conteste `ok` no basta: hay que saber que al otro lado está el
       backend que escribe solo los campos que le mandamos. El de antes
       escribía las cinco celdas de una vez, así que con un cuerpo de un solo
       formulario vaciaba los demás y dejaba `asiste` en NO. Solo el nuevo dice
       qué ha escrito, y si no lo dice más vale avisar que dar por guardado algo
       que se ha llevado por delante lo de al lado. */
    for (var i = 0; i < campos.length; i++) {
      if (!campoEscrito(d, campos[i])) {
        estadoBloque(id, t('error_servidor'), true);
        return;
      }
    }

    for (var j = 0; j < campos.length; j++) { guardado[campos[j]] = true; }
    cerrado = !!d.cerrado;
    if (cerrado) { pintarMisCanciones(); }
    estadoBloque(id, bien);
    repasarBloques();
    montarIndice();
  });
}

/* El backend devuelve en `guardado` la lista de campos que ha escrito. */
function campoEscrito(d, campo) {
  var lista = d.guardado;
  if (!lista || !lista.length) return false;
  for (var i = 0; i < lista.length; i++) {
    if (lista[i] === campo) return true;
  }
  return false;
}

function enviarConfirmacion() {
  if (elegido === null) return;
  enviarBloque('confirmar', {
    token: token,
    asiste: elegido,
    nota: document.getElementById('nota').value
  }, ['asiste'], elegido ? t('confirmar_guardado_si') : t('confirmar_guardado_no'));
}

function enviarAlergias() {
  var texto = alergenosTexto();
  if (!texto) return;
  enviarBloque('alergias', { token: token, alergenos: texto },
               ['alergenos'], t('alergias_guardado'));
}

/* El botón de alergias no se enciende hasta que haya algo que mandar: la celda
   vacía de la hoja significa «todavía no ha contestado», y mandarla vacía
   dejaría el formulario como sin hacer. */
function repasarEnvioAlergias() {
  var boton = document.getElementById('enviar-alergias');
  if (boton) { boton.disabled = !alergenosTexto(); }
}
