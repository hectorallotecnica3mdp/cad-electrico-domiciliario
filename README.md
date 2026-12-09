# CAD elÈctrico domiciliario (AEA 90364)

Mini-CAD web para dibujar una vivienda y proyectar su instalaciÛn elÈctrica domiciliaria en Argentina, siguiendo la reglamentaciÛn **AEA 90364** (parte 7-770 / 7-771). Pensado para **aprender**: dibuj·s muros, la app reconoce los ambientes, ubic·s bocas y tomas, y "el maestro" revisa quÈ le falta al proyecto.

> ?? **Herramienta de aprendizaje.** No reemplaza el proyecto, el c·lculo ni la direcciÛn de un instalador/tÈcnico matriculado. Los valores de la norma se tomaron de fuentes secundarias (ver m·s abajo); verific· siempre contra la ediciÛn vigente de la AEA.

App est·tica: HTML + JavaScript vanilla (mÛdulos ES) + Canvas. **Sin build ni dependencias.** Funciona en celular (t·ctil) y PC.

## Uso

AbrÌ `index.html` servido por HTTP (los mÛdulos ES no cargan desde `file://`):

```bash
python -m http.server 8000   # o: npx serve .
# ? http://localhost:8000
```

Al abrir por primera vez se carga un **departamento de ejemplo** (54 m≤, conforme). El proyecto se guarda solo en `localStorage`.

### Herramientas (barra inferior)

| Herramienta | Atajo | QuÈ hace |
|---|---|---|
| Elegir | `V` | Seleccionar/editar; arrastrar puntos, aberturas y extremos de muro; arrastrar el fondo mueve la vista |
| Muro | `M` | Tocar para iniciar, tocar para terminar (encadena). EscribÌ la **medida exacta en cm** y elegÌ la direcciÛn con las flechas (o `Enter`) |
| Puerta / Ventana | `P` / `W` | Tocar un muro; el ancho se elige en el panel |
| ElÈctrico | `E` | Elegir tipo (luz, interruptor, toma simple/doble, aire acond., cocina/horno), circuito y tocar el plano |
| Borrar | `B` | Tocar el elemento |
| Maestro | | RevisiÛn seg˙n AEA; botÛn **Corregir** lleva al problema |

Otros: pellizco para zoom, rueda del mouse, `+`/`-`, `F` encuadrar, `Ctrl+Z`/`Ctrl+Y`, `Supr`, `Esc`, espacio o botÛn derecho/central para mover la vista.

Cuando un recinto se cierra aparece **"øQuÈ pieza es?"** y se rotulan m≤ y perÌmetro (medidos al eje de los muros).

### Men˙ ?
Cuadro de cargas ∑ Circuitos ∑ Ajustes (diferencial, puesta a tierra, paso de grilla) ∑ **Exportar PDF** ∑ **Exportar DXF** ∑ Exportar/Importar JSON ∑ Cargar ejemplo ∑ Proyecto nuevo.

- **PDF**: A4 a escala elegible (1:20 Ö 1:200) con rÛtulo (proyecto, fecha, superficie, escala) y segunda hoja con el cuadro de cargas. Usa el di·logo de impresiÛn del navegador ? "Guardar como PDF" (desactiv· encabezados y us· escala 100 %).
- **DXF**: formato R12 generado a mano, unidades en **cm**, capas `MUROS`, `PUERTAS`, `VENTANAS`, `ELECTRICO`, `COTAS`, `TEXTO`. Validado leyÈndolo con `ezdxf`.

## Reglas de la norma: `js/rules.js`
Todas las cifras (grados de electrificaciÛn, circuitos mÌnimos, puntos mÌnimos por ambiente, m·x. 15 bocas por circuito, protecciones y secciones, demanda por circuito, simultaneidad) est·n en `js/rules.js` con comentarios de referencia (artÌculo/tabla). Cada valor se marca `[fuente]` o `[aproximado]`. PodÈs editarlo para adaptarlo a otra ediciÛn de la norma; los tests de `cad/tests` te avisan si algo se rompe.

**Fuentes y lÌmites:** no se pudo acceder al texto oficial pago de la AEA; las cifras provienen de material tÈcnico secundario que cita AEA 90364-7-770 (ed. 2017) y 7-771. Los valores marcados `[aproximado]` (p. ej. factores de simultaneidad, potencia tÌpica de tomas especiales, lÌmite de 7 kVA monof·sico) deben confirmarse. No se modelan vol˙menes de baÒo, secciones por longitud/caÌda de tensiÛn ni c·lculo de cortocircuito.

## Tests
LÛgica pura (geometrÌa, cuadro de cargas, validador, DXF, PDF), con Node = 18, desde la raÌz del repo:

```bash
node --test tests/
```

## Estructura
```
  index.html  css/style.css
  js/  app.js (UI)  model.js  geometry.js  rules.js  loads.js  validator.js
       plano.js  render.js  dxf.js  print.js
  tests/logica.test.js
```

## Publicar en GitHub Pages
En *Settings -> Pages* elegi la rama `main` y la carpeta raiz (`/`); la app queda en `https://<usuario>.github.io/<repo>/`. Todas las rutas son relativas.


## SÌmbolo O, tablero y caÒos

- Los tomacorrientes se dibujan con el sÌmbolo O (doble O para tomas dobles).
- Herramienta **Tablero**: ubica el tablero principal (TP); se puede arrastrar.
- Los caÒos de cada circuito se trazan autom·ticamente (lÌneas punteadas del color del circuito, curvas desde el tablero, cada circuito en su propio carril para no superponerse). Son esquem·ticos: no esquivan muros. Salen tambiÈn en PDF y DXF (capa ELECTRICO).


- **Llave de combinaciÛn** (dos palancas): comanda una misma luz desde dos puntos. En los circuitos IUG los caÒos unen primero los centros (bocas de luz) entre sÌ y desde cada centro se baja a las llaves.

- **Cables y caÒo por circuito**: en ?? Circuitos cada circuito tiene los campos *Cables* (ej. `2 x 2,5 + PE`) y *CaÒo* (ej. `RS16`, `RP16`, `RSP16`; se puede escribir cualquiera). Se rotulan sobre el caÒo (cables arriba, tipo de caÒo abajo) en pantalla, PDF y DXF. Los valores por defecto est·n en `rules.js` y son aproximados.
- **Tomas por las paredes**: los circuitos TUG/TUE se trazan siguiendo los muros desde el tablero (no por el centro del ambiente); los IUG unen los centros y bajan a las llaves.


## Tableros y ca√±er√≠as manuales

- **Tablero principal**: va generalmente afuera de la casa (medidor). **Tablero seccional**: va adentro y es de donde salen los ca√±os de todos los circuitos. Entre ambos se dibuja la alimentaci√≥n.
- Los ca√±os de TUG/TUE siguen el contorno de las paredes (cara del muro), no pasan por dentro.
- Herramienta **Ca√±o** (El√©ctrico > Ca√±o): eleg√≠ el circuito, toc√° los v√©rtices y **Terminar ca√±o** (Enter). Se selecciona y borra como cualquier elemento.
- El maestro verifica que cada boca est√© conectada al seccional por un ca√±o; si no, avisa y **Corregir** lleva a la herramienta Ca√±o.

### Cables por ca√±o y paleta compacta
- Con **Elegir**, toc√° cualquier ca√±o (incluso los retornos a l√°mparas) y en el panel cambi√° *Cables* y *Ca√±o* solo para ese tramo; vac√≠o = valor del circuito.
- En PC la paleta el√©ctrica es compacta a la izquierda; volv√© a hacer clic en **El√©ctrico** para ocultarla/mostrarla.

## Ver el proyecto en el tablero (SED)

El bot√≥n **Ver en tablero (SED)** (men√∫ Exportar) abre el simulador https://tecnica3mardel.github.io/SED/ con los circuitos del plano: un t√©rmico por circuito, bocas con sus llaves (simples/combinaci√≥n/cruz), tomas con tierra y cargas especiales. Limitaciones: simplificado (una llave de mando por grupo de luces cercano); el proyecto viaja en la URL (#cad=...).
