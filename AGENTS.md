- Avoid running in browser
- Use color #464E47 for text
- use color #4BB9EC, #FFA600, #8FC243 for details
- USe color #F0DAB6 for background
- navigation is just scrolling and the two arrows: no lateral menu. Every new
  section must be added to `SECCIONES` in `js/datos.js`, which sets the order
- Styles live in `css/`, logic in `js/`, markup in `index.html`: one file per
  section. A new file must be linked from the `<head>` by hand — there is no
  build step
- La paleta y la tipografía que manda es la del `:root` de `css/base.css`: ni un
  color ni una fuente escritos a mano fuera de ahí. Los colores de arriba no son
  los que usa la hoja hoy (la hoja va en piedra y ocre); están en el laboratorio
  como preset «AGENTS.md». Hay que decidir cuál de los dos es el bueno.
- Para probar colores y letras: `index.html?lab`. El panel vive en `lab/` y solo
  baja con ese parámetro. Está documentado en el README.
