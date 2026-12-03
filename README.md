# Empresa BIC: control de etiquetas

Aplicación web para que los operadores de la línea de producción de lapiceras BIC **generen, impriman y administren las etiquetas de las cajas** de cada pedido.

- **Aplicación publicada:** _(pegar aquí el link de Vercel)_
- **Repositorio:** https://github.com/Marcelo-ont/proyecto_final_web
- **Prototipo en Figma:** [Ver prototipo](https://www.figma.com/proto/aQGfqZPukda5DioTNiyejh/BIC?node-id=649-1512&p=f&t=H8Xz4DDGW7hLhznc-1&scaling=min-zoom&content-scaling=fixed&page-id=630%3A877&starting-point-node-id=630%3A4525&show-proto-sidebar=1)

---

## Funcionalidades

### Generar etiqueta (`/`)
- Formulario para elegir **cliente**, **pedido** y **producto** (azul, negra o roja) e indicar el **número de caja** y las **piezas**.
- **Vista previa en vivo** de la etiqueta mientras se llena el formulario.
- Revisa que todos los campos estén llenos antes de guardar.
- Botón **Guardar e imprimir**: guarda la etiqueta con la fecha y hora actuales y abre la ventana de impresión.

### Reimpresiones (`/reimpresiones`)
- Tabla con todas las etiquetas generadas, con **orden por columna**, **filtros** y **paginación**.
- Acciones por cada etiqueta:
  - **Imprimir:** vuelve a imprimir la etiqueta.
  - **Editar:** cambia los datos de la etiqueta.
  - **Ver:** muestra la etiqueta en una ventana.
  - **Eliminar:** borra la etiqueta, pidiendo confirmación.
- **Descargar CSV de etiquetas:** exporta a un archivo `.csv` las etiquetas de la tabla, respetando los filtros y el orden aplicados.

### Impresión
Al imprimir **solo sale la etiqueta**: la barra, el menú y el formulario se ocultan con estilos `@media print`.

> **Nota:** el proyecto no tiene backend. Los datos viven en memoria (en `src/data/datos.js`), así que al recargar la página se regresa a los datos de ejemplo.

---

## Tecnologías

| Tecnología | Para qué se usó |
|---|---|
| [React](https://react.dev) | Interfaz por componentes y manejo de estado con `useState` |
| [Vite](https://vite.dev) | Servidor de desarrollo y compilación |
| [Material UI](https://mui.com) | Componentes visuales (barra, menú, formularios, diálogos, íconos) |
| [MUI X Data Grid](https://mui.com/x/react-data-grid/) | Tabla de reimpresiones con orden, filtros y paginación |
| [React Router](https://reactrouter.com) | Navegación entre las dos páginas |
| [Vercel](https://vercel.com) | Hosting de la aplicación |

---

## Cómo correrlo en tu computadora

Requisitos: [Node.js](https://nodejs.org) (versión LTS) y [Git](https://git-scm.com).

```bash
git clone https://github.com/Marcelo-ont/proyecto_final_web.git
cd proyecto_final_web
npm install
npm run dev
```

Abrir http://localhost:5173 en el navegador.

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la versión final en la carpeta `dist/` |
| `npm run preview` | Abre la versión compilada para probarla |
| `npm run lint` | Revisa el código con ESLint |

---

## Estructura del proyecto

```
src/
├── main.jsx                  # Punto de entrada: Router y estilos base de MUI
├── App.jsx                   # Layout general, rutas y lista de etiquetas compartida
├── index.css                 # Estilos para imprimir solo la etiqueta
├── data/
│   └── datos.js              # Clientes, pedidos, productos y etiquetas de ejemplo
├── components/
│   ├── BarraSuperior.jsx     # Barra azul con el título y el botón de menú
│   ├── MenuLateral.jsx       # Datos del usuario y links a las páginas
│   └── VistaEtiqueta.jsx     # Tarjeta de la etiqueta (se usa en las dos páginas)
└── pages/
    ├── GenerarEtiqueta.jsx   # Formulario + vista previa + guardar e imprimir
    └── Reimpresiones.jsx     # Tabla con acciones y descarga del CSV
```

### Cómo se comparten los datos
`App.jsx` guarda la lista de etiquetas en un `useState` y se la pasa a las dos páginas como props (`etiquetas` y `setEtiquetas`). Por eso, una etiqueta creada en **Generar etiqueta** aparece de inmediato en **Reimpresiones**.

Cada etiqueta tiene esta forma:

```js
{ id, pedido, cliente, producto, caja, piezas, fecha }
```

---

## Despliegue en Vercel

1. Entrar a [vercel.com](https://vercel.com) con la cuenta de GitHub.
2. **Add New → Project** y elegir el repositorio `proyecto_final_web`.
3. Vercel detecta Vite solo. Dejar la configuración como viene y dar **Deploy**.

El archivo `vercel.json` hace que rutas como `/reimpresiones` funcionen al recargar la página. Cada `git push` a `main` vuelve a publicar la aplicación automáticamente.

---

## Equipo y organización

| Integrante | Responsabilidad |
|---|---|
| **Marcelo** | Base del proyecto: estructura, datos de ejemplo, rutas, barra superior y menú lateral. Revisión y unión de los Pull Requests. |
| **Massimo** | Página *Generar etiqueta*, tarjeta de la etiqueta (`VistaEtiqueta`) y estilos de impresión. |
| **Wyatt** | Página *Reimpresiones*: tabla, filtros, acciones (ver, imprimir, editar, eliminar) y descarga del CSV. |

Cada integrante trabajó en su propia rama (`massimo-generar`, `wyatt-reimpresiones`) y los cambios se unieron a `main` con Pull Requests en GitHub.
