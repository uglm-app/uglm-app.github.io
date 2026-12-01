# Plataforma UGLM · versión web y app instalable

Versión de la **Plataforma UGLM** (Unidad de Gestión Ley Médica · Hospital San Juan de Dios de Curicó) publicada con **GitHub Pages**. Funciona como app en el celular y en el PC.

Las funciones, los módulos, los textos, los colores y los datos son **los mismos** de la aplicación de Google Apps Script. Lo único que cambia es la adaptación a pantallas pequeñas.

- **FRONTEND** (este repositorio): HTML, CSS y JS de las 19 vistas, generados desde los mismos archivos `.html` del proyecto Apps Script.
- **BACKEND**: el mismo proyecto Apps Script, que ahora también es una **API JSON** (`doPost`). Sigue leyendo y escribiendo en Google Sheets y Drive como hoy.

## Estructura del repositorio
```
/
├── index.html            ← las 19 vistas de la plataforma (Index + todos sus include, ya armados)
├── config.js             ← URL de la API de Apps Script (lo único que se edita a mano)
├── mobile.css            ← capa móvil: tipografía, zonas táctiles, formularios en 1 columna, zonas seguras
├── mobile.js             ← tablas anchas con desplazamiento propio y cuadrículas a 1 columna en celular
├── manifest.webmanifest  ← datos de la app instalable (nombre, colores, íconos)
├── sw.js                 ← service worker: abre rápido y avisa sin conexión (nunca guarda datos)
├── icons/                ← ícono «UG» en 64, 180, 192 y 512 px (normal y «maskable»)
├── .nojekyll             ← GitHub Pages publica los archivos tal cual
└── README.md
```

## Cómo se comunica con Apps Script (y por qué no hay problema de CORS)
- Antes, cada acción usaba `google.script.run.api(token, accion, args)`. Ahora `UGLM.api` hace `fetch(URL_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON })`. Muestra una barra de carga arriba y entrega mensajes de error claros: sin conexión, tiempo de espera, API no publicada o sesión vencida.
- **Por qué funciona con CORS:**
  - Un POST con `Content-Type: text/plain` es una «petición simple»: el navegador lo envía **sin la consulta previa OPTIONS (pre-vuelo)**, que Apps Script no sabe responder. Si se enviara `application/json`, el navegador pediría ese pre-vuelo y fallaría.
  - Apps Script responde con una redirección a `script.googleusercontent.com`, que entrega el JSON con `Access-Control-Allow-Origin: *`. Por eso la página en `github.io` puede leer la respuesta.
  - El cuerpo es JSON igual (solo se declara como texto). `doPost` lo lee con `JSON.parse(e.postData.contents)`.
- **Qué cambió por funcionar fuera de Apps Script:** la API se ejecuta con **la cuenta del dueño** («Ejecutar como: Yo») y acepta peticiones de **cualquier persona**. El navegador no puede enviar la cuenta Google de cada usuario a otra página.
  - El acceso lo controla el **login UGLM**: usuario y clave, token de sesión de 6 horas, bloqueo por intentos y módulos permitidos por usuario (columna G). Sin token válido, el servidor rechaza todo, igual que antes.
  - La aplicación de Apps Script de siempre (su URL actual) sigue funcionando sin cambios.

## Paso a paso (principiante)
### 1. Publicar la API en Apps Script (una vez)
1. En el proyecto de Apps Script, reemplace **Core.gs** e **Index.html** por los entregados (agregan `doPost` y la llamada por `fetch`).
2. **Implementar › Nueva implementación** › tipo **Aplicación web**:
   - Descripción: `API web`
   - **Ejecutar como: Yo**
   - **Quién tiene acceso: Cualquier persona**
   
   Presione **Implementar** y autorice si lo pide.
3. Copie la **URL de la aplicación web** (termina en `/exec`). La implementación actual no se toca.
4. Prueba: abra esa URL agregando `?api` al final. Debe mostrar `{"ok":true,...}`.

### 2. Pegar la URL en el frontend
- En este repositorio abra **config.js** › lápiz ✏️ › pegue la URL entre las comillas de `api: ''` › **Commit changes**.

### 3. Activar GitHub Pages
- **Settings › Pages** › *Source*: **Deploy from a branch** › *Branch*: `main` y `/ (root)` › **Save**.
- En 1 o 2 minutos la plataforma queda en `https://<usuario>.github.io/<repositorio>/`.

### 4. Instalar la app
| Equipo | Cómo |
|---|---|
| **Android (Chrome)** | Abra el enlace › menú ⋮ › **Instalar aplicación** (o «Agregar a pantalla principal»). |
| **iPhone / iPad (Safari)** | Abra el enlace en **Safari** › **Compartir ⬆︎** › **Agregar a inicio** › Agregar. |
| **PC (Chrome / Edge)** | Abra el enlace › ícono ⊕ de la barra de direcciones › **Instalar**. |

### 5. Cuando se cambie el código
- **Cambios del servidor (.gs):** se pegan en Apps Script y luego **Implementar › Gestionar implementaciones › API web › editar › Nueva versión**. Así la URL de la API no cambia.
- **Cambios de pantalla (.html):** se vuelve a generar `index.html` (lo entrega Claude junto con los archivos de Apps Script) y se sube a este repositorio.

## Lista de verificación (que todo funcione igual que antes)
- [ ] `URL_API?api` responde `{"ok":true,...}`.
- [ ] Login UGLM con un usuario real; un usuario con módulos limitados (columna G) solo ve sus módulos.
- [ ] Login de unidades (Departamento CR · Servicio · Unidad) y su portal de programación.
- [ ] Inicio: resumen del mes, cambio de mes y de ley, informe PDF y Excel.
- [ ] Control de Asistencia: elegir funcionario, revisar un día, **Guardar revisión**, reporte PDF, Informe Excel, columnas HONORARIOS y PENSIONADOS (validar ✔ / ✖).
- [ ] Una carga de archivo (por ejemplo, PreCarga Pensionado o Asignaciones) y una descarga de Excel.
- [ ] Manuales / Plantillas: subir y descargar un archivo.
- [ ] Generadores de documentos (Honorarios Sub21) y correos para Outlook clásico (.zip con .bat / .eml).
- [ ] Buzón: el contador de la campana se actualiza.
- [ ] Celular: sin desplazamiento horizontal de la página. Las tablas anchas se deslizan dentro de su recuadro. Los campos no hacen zoom al tocarlos y la barra respeta la muesca del iPhone.
- [ ] La app se instala y abre con el ícono «UG». Sin internet muestra la plataforma y avisa que no hay conexión al usar una acción.

## Notas
- El **formulario QR del buzón** sigue en su URL de Apps Script (`…/exec?buzon`).
- Los datos nunca se guardan en el celular: el service worker solo guarda la pantalla. La sesión dura hasta cerrar la pestaña o la app, igual que antes.
- Las tablas muy anchas (Control de Asistencia, Cubierta de turnos, etc.) se ven como tabla con desplazamiento horizontal propio. Así se conservan todas sus columnas y acciones.
