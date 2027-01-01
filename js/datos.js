/* ====== EDITA ESTO ======
   Son los valores de respaldo. Lo que está en la pestaña «Configuracion» de la
   hoja tiene prioridad (ver js/configuracion.js y leerConfiguracion_() en
   clasp/Código.js): cambiar algo ahí no necesita redesplegar nada. Si la hoja no
   responde, se ve esto. */
const API = 'https://script.google.com/macros/s/AKfycbylVOv614p1kH3pHOuUPaca0xuOKaK7o1miE0DUJaWQ3oLV4mHdkAEZVwf2fTtDPLPKpA/exec';

var BODA = {
  novios: 'Irene Alcalde Méndez e Ignacio Arenas Guerra',

  // Los nombres de pila, para la primera pantalla: van uno debajo del otro con
  // el «&» en medio, como en una invitación impresa. 'novios' sigue siendo el
  // nombre completo que firma la portada. Si esta lista se queda vacía, la
  // presentación tira de 'novios'.
  nombres: ['Irene', 'Ignacio'],

  fecha:  '17 de Julio de 2027',
  lugar:  'Convento de Mave, Palencia',
  // Los dos sitios del día: la ceremonia y la recepción.
  lugares: [
    { etiqueta: 'Ceremonia', nombre: 'Iglesia de Santa María de Mave' },
    { etiqueta: 'Recepción', nombre: 'Hotel El Convento' }
  ],
  hora:   '12:30',
  // El único enlace al mapa de «¿Dónde?»: lleva a la recepción, en el hotel.
  mapa:   'https://www.google.com/maps/search/?api=1&query=Hotel%20El%20Convento%20Mave%20Palencia',
  // La misma fecha y hora de arriba, en formato máquina y con el desfase de
  // España en julio (+02:00), para que la cuenta atrás salga bien también si
  // alguien abre la invitación desde otro huso. Si cambias 'fecha' u 'hora',
  // cambia esto también.
  iso:    '2027-07-17T12:30:00+02:00',

  // Cómo entra el evento en el calendario del invitado cuando pulsa «Añadir a
  // mi calendario»: el nombre que verá en su agenda (corto, que en la vista de
  // mes se lee a medias) y las horas que le reservamos a partir de 'hora'.
  evento:   'Boda de Irene e Ignacio',
  duracion: 8,

  // La dirección completa, la que el calendario del invitado le convierte en un
  // mapa: 'lugar' es el nombre corto de la página y no le sirve para llegar.
  direccion: 'Hotel El Convento, Monasterio s/n, C. Mayor Smmv, 31, ' +
             '34492 Santa María de Mave, Palencia, España'
};

/* El autobús: los dos trayectos, con sus horas de salida y sus paradas en
   orden. El `id` de cada trayecto sirve para enlazarlo directo
   (…/?i=TOKEN#transporte-ida); el índice lateral entra por la sección entera.

   `salidas` admite varias horas (la vuelta hace el mismo camino dos veces) y
   cada parada lleva un `detalle` opcional con el punto exacto de recogida.
   Si `trayectos` se queda vacío, la sección no se pinta y el índice descarta
   sus entradas él solo, igual que con las fotos.

   Cada trayecto se elige en su propia tabla: sus horas son botones, y una X
   para no coger ese autobús. Ida y vuelta se guardan por separado. */
var TRANSPORTE = {
  trayectos: [
    { id: 'transporte-ida', titulo: 'Ida',
      salidas: ['10:00'],
      paradas: [
        { lugar: 'Venta de Baños', detalle: 'Ayuntamiento' },
        { lugar: 'Palencia',       detalle: 'San Lázaro' },
        { lugar: 'Mave' }
      ] },

    { id: 'transporte-vuelta', titulo: 'Vuelta',
      salidas: ['21:30', '23:30'],
      paradas: [
        { lugar: 'Mave' },
        { lugar: 'Palencia',       detalle: 'San Lázaro' },
        { lugar: 'Venta de Baños', detalle: 'Ayuntamiento' }
      ] }
  ]
};

/* Índice lateral: el orden manda, y es también el orden en que se pintan las
   secciones. Cada `id` tiene que existir en la página o la entrada se descarta
   sola. Para añadir una sección, crea el <section class="seccion" id="...">
   dentro de pintar() (o mete una entrada en EN_OBRAS) y añádela aquí.

   Es el orden de partida, no el de siempre: en cuanto el invitado guarda un
   formulario, su sección se va al final de la página y al apartado «Hecho» del
   índice (ordenarSecciones(), en js/indice.js). Dentro de cada montón —lo que
   queda y lo hecho— siguen mandando estas líneas. */
var SECCIONES = [
  { id: 'presentacion',  titulo: 'Presentación' },
  { id: 'inicio',        titulo: 'Inicio' },
  { id: 'cuenta-atras',  titulo: 'Cuenta atrás' },
  { id: 'el-dia',        titulo: 'El gran día' },
  { id: 'confirmar',     titulo: 'Confirmar' },
  { id: 'mas-detalles',  titulo: 'Más detalles' },
  { id: 'dedicatoria',   titulo: 'Dedicatoria' },
  { id: 'alojamiento',   titulo: 'Alojamiento' },
  { id: 'sitio-web',     titulo: 'Sitio web' }
];

/* Secciones todavía en obras: **no se pintan**. Aparecen al final del índice,
   como botones apagados bajo el aviso de que se habilitarán pronto, y en la
   página no ocupan nada: hasta que tengan algo que enseñar, una pantalla con
   una promesa dentro es una pantalla de más entre medias.

   El `id` tiene que coincidir con el de SECCIONES —ahí es donde está apuntado
   el sitio que le toca cuando se estrene— y el orden de aquí es el que llevan
   en el menú. Para estrenar una: bórrala de esta lista y escribe su <section>
   a mano en pintar(), en el sitio que dice SECCIONES. */
var EN_OBRAS = [
  { id: 'dedicatoria', titulo: 'Dedicatoria' },
  { id: 'alojamiento', titulo: 'Alojamiento' },
  { id: 'sitio-web',   titulo: 'Sitio web' }
];

/* El subtítulo que aparece bajo los botones nada más elegir. */
var RESPUESTAS = {
  si: '¡Nos alegramos mucho de oírlo!',
  no: 'No te preocupes, lo entendemos perfectamente'
};

var ALERGENOS = [
  'Gluten', 'Lactosa', 'Frutos secos', 'Marisco',
  'Pescado', 'Huevo', 'Soja', 'Vegetariano', 'Vegano'
];

/* Canciones que puede proponer cada invitado. El backend (MAX_CANCIONES en
   clasp/Código.js) manda: al añadir una de más, sustituye a la más antigua en vez de
   rechazarla. ITUNES_PAIS es el catálogo de iTunes en el que se busca. */
var MAX_CANCIONES = 3;
var ITUNES_PAIS = 'ES';

/* Fotos del lugar para el carrusel de «El gran día»: todas las de img/place/.
   Una página estática no puede listar una carpeta, así que la lista va a mano:
   al añadir o quitar una foto en img/place/, se toca aquí también. Los nombres
   con espacios o paréntesis van codificados en la ruta (%20, %28, %29). */
var LUGAR_FOTOS = [
  { src: 'img/place/2Exterior%20en%20piedra.jpg', ancho: 640, alto: 351, alt: 'Exterior del convento de Mave en piedra' },
  { src: 'img/place/81446263.jpg', ancho: 1024, alto: 683, alt: 'El convento de Mave' },
  { src: 'img/place/BJSSBMYIU7WS5XCR2R6ZVXAKK4.avif', ancho: 1960, alto: 1470, alt: 'El convento de Mave' },
  { src: 'img/place/claustro-mave.webp', ancho: 1360, alto: 1020, alt: 'El claustro del convento de Mave' },
  { src: 'img/place/CONVENTO_DE_MAVE_01.jpg', ancho: 1024, alto: 683, alt: 'El convento de Mave' },
  { src: 'img/place/images%20%281%29.jpg', ancho: 547, alto: 365, alt: 'El convento de Mave' },
  { src: 'img/place/images.jpg', ancho: 547, alto: 365, alt: 'El convento de Mave' }
];

/* Fotos del álbum que se mueve detrás del sobre mientras carga la invitación
   (js/galeria.js): las nuestras. Son copias pequeñas —300 px de alto, unos
   15 KB cada una— para que no le quiten red al sobre: van detrás de un velo de
   papel y no hace falta más. Los originales están en originales/galeria/ (rama
   feature/nacho). Sin `alt`: es decoración. Se sacan así (ImageMagick), con
   el giro del móvil aplicado y sin los datos de la foto (fecha, GPS):
     magick foto.jpg -auto-orient -resize x300 -strip -quality 60 img/galeria/foto.webp
   El orden da igual: js/galeria.js las baraja en cada visita y las reparte
   entre las tiras. */
var GALERIA_FOTOS = [
  { src: 'img/galeria/20220414_144458.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/20220414_144536.webp', ancho: 400, alto: 300 },
  { src: 'img/galeria/20220415_100533.webp', ancho: 400, alto: 300 },
  { src: 'img/galeria/20220501_132154.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/20230606_115152.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/20230607_135023.webp', ancho: 400, alto: 300 },
  { src: 'img/galeria/20230608_203901.webp', ancho: 533, alto: 300 },
  { src: 'img/galeria/20230609_174145.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/20230610_195200.webp', ancho: 169, alto: 300 },
  { src: 'img/galeria/20230610_195239.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/img-20200826-wa0050.webp', ancho: 404, alto: 300 },
  { src: 'img/galeria/img-20201102-wa0064.webp', ancho: 404, alto: 300 },
  { src: 'img/galeria/img-20210307-wa0080.webp', ancho: 400, alto: 300 },
  { src: 'img/galeria/img-20210327-wa0041.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/img-20210917-wa0041.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/img-20220418-wa0009.webp', ancho: 200, alto: 300 },
  { src: 'img/galeria/img-20221224-wa0046.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/img-20231203-wa0001.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/img-20250327-wa0000.webp', ancho: 169, alto: 300 },
  { src: 'img/galeria/img-20250814-wa0010.webp', ancho: 169, alto: 300 },
  { src: 'img/galeria/img-20250814-wa0032.webp', ancho: 400, alto: 300 },
  { src: 'img/galeria/img-20260303-wa0005.webp', ancho: 400, alto: 300 },
  { src: 'img/galeria/img-20260410-wa0020.webp', ancho: 533, alto: 300 },
  { src: 'img/galeria/img-20260413-wa0008.webp', ancho: 534, alto: 300 },
  { src: 'img/galeria/img-20260720-wa0021.webp', ancho: 400, alto: 300 },
  { src: 'img/galeria/pxl_20231224_124424259.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/pxl_20260207_092037975.webp', ancho: 169, alto: 300 },
  { src: 'img/galeria/pxl_20260412_101947782.webp', ancho: 533, alto: 300 },
  { src: 'img/galeria/pxl_20260623_220303539.webp', ancho: 533, alto: 300 },
  { src: 'img/galeria/pxl_20260708_183846978.webp', ancho: 533, alto: 300 },
  { src: 'img/galeria/pxl_20260709_121231578.webp', ancho: 533, alto: 300 },
  { src: 'img/galeria/pxl_20260812_184826554.webp', ancho: 169, alto: 300 },
  { src: 'img/galeria/beso-hiedra.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/claustro-palmeras.webp', ancho: 169, alto: 300 },
  { src: 'img/galeria/mirador-atardecer.webp', ancho: 533, alto: 300 },
  { src: 'img/galeria/playa-atardecer.webp', ancho: 533, alto: 300 },
  { src: 'img/galeria/puerto-colores.webp', ancho: 400, alto: 300 },
  { src: 'img/galeria/rio-entre-montes.webp', ancho: 225, alto: 300 },
  { src: 'img/galeria/selfie-en-casa.webp', ancho: 225, alto: 300 }
];

/* Las tiras del álbum, de arriba abajo. `peso` es la parte del alto de la
   pantalla que se lleva cada una —las alturas distintas son el efecto—,
   `vel` los píxeles por segundo y `dir` el sentido: 1 hacia la izquierda,
   -1 hacia la derecha. En el móvil se usan solo las tres primeras. */
var GALERIA_FILAS = [
  { peso: 3, vel: 24, dir:  1 },
  { peso: 5, vel: 16, dir: -1 },
  { peso: 2, vel: 32, dir:  1 },
  { peso: 4, vel: 20, dir: -1 },
  { peso: 3, vel: 28, dir:  1 }
];


/* Los textos de la página. Cada clave se usa con t('clave') (js/configuracion.js).
   Los que llevan {algo} se rellenan al pintar. Las frases de *Inicio* van partidas
   en tres para que no haya HTML dentro: el <strong> lo pone el código. */
var TEXTOS = {
  presenta_rotulo: 'Nos casamos',
  presenta_enlace: 'Confirma tu asistencia',

  inicio_saludo: 'Hola',
  inicio_cita_1: 'Como ya sabes',
  inicio_cita_destacado: '¡Nos casamos!',
  inicio_cita_2: 'y nos encantaría que nos acompañases en este día tan especial.',
  inicio_cita_3: 'Aquí te dejamos algunos detalles y toda la información que necesitas.',


  titulo_dia: 'El gran día',
  lugar_intro: 'Queríamos un sitio con naturaleza, con iglesia y que pillase muuuy cerquita. Nada se nos resiste.',
  dia_fecha: 'Fecha',
  dia_hora: 'Hora',
  dia_lugar: 'Lugar',
  dia_mapa: 'Ver cómo llegar',

  titulo_confirmar: '¿Nos acompañas?',
  confirmar_si: 'Sí, allí estaré',
  confirmar_no: 'No podré ir',
  confirmar_mensaje: 'Un mensaje para nosotros',
  confirmar_mensaje_pista: 'Opcional',
  confirmar_enviar: 'Enviar confirmación',
  confirmar_guardado_si: 'Guardado. Nos vemos allí.',
  confirmar_guardado_no: 'Guardado. Te echaremos de menos.',
  resumen_si: 'Sí, allí estarás',
  resumen_no: 'No podrás venir',
  resumen_con_mensaje: 'con mensaje',
  bloque_cambiar: 'Cambiar',
  bloque_cerrar: 'Cerrar',

  titulo_alergias: 'Alergias e intolerancias',
  alergias_ayuda: 'Marca lo que necesites. Se lo pasamos tal cual a la cocina.',
  alergias_otros: 'Otra cosa que debamos saber',
  alergias_otros_pista: 'Otra alergia, medicación, lo que sea',
  alergias_enviar: 'Guardar alergias',
  alergias_guardado: 'Guardado. Se lo pasamos a la cocina.',

  titulo_cuenta: 'No puedo esperar, ¿Cuándo?',
  cuenta_intro_1: 'Todo lo bueno se hace esperar... pero no mucho. Hemos cogido una fecha en la que no haga fresquito para que todos esos outfits puedan relucir.',
  cuenta_intro_2: 'Abajo te dejamos un recordatorio para bloquear la agenda en el calendario porque olvidarlo no creemos que podáis.',
  cuenta_hoy: 'Hoy nos casamos',
  cuenta_dia: 'día',
  cuenta_dias: 'días',
  cuenta_hora: 'hora',
  cuenta_horas: 'horas',
  cuenta_min: 'min',
  cuenta_seg: 'seg',
  cuenta_menos_de_un_dia: 'Falta menos de un día para la boda.',
  cuenta_faltan: 'Faltan {n} {dias} para la boda.',
  calendario_rotulo: 'Save the date',
  calendario_texto: 'Guarda el {fecha} en tu calendario y deja que te avise él.',
  calendario_boton: 'Añadir a mi calendario',
  calendario_google: 'Abrir en Google Calendar',
  calendario_listo: 'Listo: abre el archivo y tu calendario hace el resto.',
  calendario_error: 'Este navegador no nos deja preparar el archivo. Abre el enlace de Google Calendar.',
  evento_descripcion: 'Nos casamos en {lugar}. La ceremonia es a las {hora}.',

  titulo_playlist: 'Pon tú la música',
  playlist_ayuda: 'Busca hasta {max} canciones y te las apuntamos. Si añades una más, sustituye a la más antigua.',
  playlist_tus_canciones: 'Tus canciones',
  playlist_buscar: 'Busca una canción',
  playlist_buscar_pista: 'Título o artista',
  playlist_vacia: 'Todavía no has propuesto ninguna.',
  playlist_sin_artista: 'Sin artista',
  playlist_anadir: 'Añadir',
  playlist_quitar: 'Quitar',
  playlist_sin_resultados: 'No encontramos nada con eso.',
  playlist_manual: 'Añadirla tal cual',
  playlist_repetida: 'Esa ya la tenías apuntada.',
  playlist_apuntada: 'Apuntada.',
  playlist_apuntada_quitada: 'Apuntada. Hemos quitado «{cancion}» para hacerle sitio.',
  playlist_quitada: 'Quitada.',
  playlist_guardando: 'Guardando…',
  playlist_quitando: 'Quitando…',
  playlist_error_buscar: 'No hemos podido buscar. Prueba otra vez en un momento.',
  playlist_error_quitar: 'No se ha podido quitar. Inténtalo otra vez.',
  resumen_playlist_uno: '1 canción propuesta',
  resumen_playlist: '{n} canciones propuestas',

  titulo_transporte: 'Transporte',
  transporte_nota: 'Al confirmar tu asistencia nos dices en cuál de los dos autobuses de vuelta te guardamos sitio.',
  transporte_salida: 'Salida',
  transporte_salidas: 'Salidas',
  transporte_vuelta: 'Autobús de vuelta',
  transporte_vuelta_ayuda: 'Sale del convento hacia Palencia y Venta de Baños. Dinos con cuál contamos.',
  transporte_sin_vuelta: 'No lo necesito',
  transporte_guardar: 'Guardar mi autobús',
  transporte_guardado: 'Guardado. Te guardamos sitio.',
  resumen_vuelta: 'Vuelta a las {hora}',
  resumen_sin_vuelta: 'Sin autobús de vuelta',
  resumen_ida: 'Ida a las {hora}',
  resumen_sin_ida: 'Sin autobús de ida',
  transporte_no_viaje: 'No cojo este autobús',
  cierre_aviso_no: 'Una vez enviado, ya no podrás cambiarlo desde aquí.',
  cierre_aviso: 'Cuando nos hayas enviado la asistencia, las alergias y el autobús, ya no podrás cambiarlos desde aquí.',
  cierre_hecho: 'Ya lo tenemos todo. Si necesitas cambiar algo, avísanos directamente.',
  error_cerrado: 'Ya nos habías enviado el formulario completo, así que no hemos cambiado nada. Si necesitas corregir algo, avísanos.',
  titulo_mas_detalles: 'Unos detalles más',
  mas_detalles_intro: 'Con esto nos facilitas tener toda la información juntita. Si necesitas cambiar algo, preferimos que nos avises directamente a nosotros.',

  indice_hecho: 'Hecho',
  indice_proximamente: 'Próximamente',
  indice_obras_nota: 'Estas secciones se habilitarán pronto.',
  indice_hecho_voz: '(hecho)',

  guardando: 'Guardando…',
  error_guardar: 'No se ha podido guardar. Inténtalo otra vez.',
  error_servidor: 'No se ha podido guardar: el servidor necesita una actualización. Escríbenos y lo arreglamos.',
  resumen_marca_voz: 'Hecho',

  aviso_incompleto: 'Este enlace está incompleto. Escríbenos y te mandamos el tuyo.',
  aviso_no_encontrado: 'No encontramos este enlace. Escríbenos y lo revisamos.',
  aviso_sin_conexion: 'No hemos podido conectar. Prueba otra vez en un momento.'
};

/* --- lo que el navegador guarda mientras pinta: no se toca a mano --- */

var app = document.getElementById('app');
var token = (function () {
  var m = location.search.match(/[?&]i=([^&]+)/);
  return m ? decodeURIComponent(m[1]) : '';
})();

var elegido = null;          // true | false | null
var marcados = {};           // alérgenos seleccionados
var ida = null;              // hora del autobús de ida, SIN_TRAMO, o null
var vuelta = null;           // hora del autobús de vuelta, SIN_TRAMO, o null

/* Lo que ya está en la hoja, campo a campo. Es lo que da un formulario por
   hecho —y por tanto lo que se pliega—, y no lo que haya en los campos: un chip
   marcado sin enviar no cuenta. Se llena al cargar con lo que devuelve el
   backend y en cada envío que sale bien. */
var guardado = { asiste: false, alergenos: false, ida: false, vuelta: false };

/* true cuando ya nos lo ha enviado todo y no admite más cambios. Lo decide el
   backend (formularioCerrado_() en clasp/Código.js), que es quien los rechaza. */
var cerrado = false;

var canciones = [];          // las que ya ha mandado este invitado
var hallazgos = [];          // lo último que devolvió iTunes
var buscador = null;         // temporizador del debounce del buscador
var buscadaN = 0;            // descarta lo que llegue de búsquedas ya pasadas
