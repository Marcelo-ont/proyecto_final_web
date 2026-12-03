# Empresa BIC: control de etiquetas (frontend)

Aplicación web para generar, imprimir y administrar las **etiquetas de producción** de las cajas de cada pedido. Tiene dos roles:

| Rol | Pantallas | Qué hace |
|---|---|---|
| **Operador** | Generar etiqueta, Reimpresiones | Genera e imprime la etiqueta de cada caja, la reimprime y descarga el reporte de su turno |
| **Administrador** | Pedidos, Empleados, Etiquetas | Importa y da seguimiento a pedidos, administra empleados y consulta o exporta todas las etiquetas |

- **Backend:** https://github.com/Marcelo-ont/back_web
- **Aplicación desplegada:** https://pajedon.jorgeup.fun
- **Prototipo en Figma:** [Ver prototipo](https://www.figma.com/proto/aQGfqZPukda5DioTNiyejh/BIC?node-id=649-1512&p=f&t=H8Xz4DDGW7hLhznc-1&scaling=min-zoom&content-scaling=fixed&page-id=630%3A877&starting-point-node-id=630%3A4525&show-proto-sidebar=1)

---

## Pantallas

### Inicio de sesión
Número de empleado y contraseña. Según el rol se muestra un menú distinto, con el nombre y el rol del usuario arriba.

### Generar etiqueta (operador)
- Se elige el **cliente**; la lista de **pedidos** muestra solo los de ese cliente que no están terminados, y el **producto** sale del pedido.
- La **caja** y las **piezas** se calculan solas: siguiente caja libre del pedido y piezas por caja (la última lleva las que sobran).
- **Vista previa** de la etiqueta en vivo.
- **Guardar e imprimir** guarda la etiqueta y abre la impresión del **PDF**.
- No deja generar más etiquetas de las que necesita el pedido.

### Reimpresiones (operador)
- Tabla con las etiquetas que generó el operador: filtros por columna, operador y valor, orden y paginación.
- **Imprimir** (PDF), **Editar** (pedido, cliente y producto), **Ver** (vista y PDF) y **Eliminar** (solo las de su turno).
- **Descargar reporte del turno** en Excel: hoja con las etiquetas del día y hoja con el **avance (%)** de los pedidos trabajados.

### Pedidos (administrador)
- **Importar pedidos** desde un archivo **Excel (.xlsx) o CSV**. Hay un archivo de ejemplo en [`public/ejemplo_pedidos.csv`](public/ejemplo_pedidos.csv).
- Lista con cantidad, producto, cliente, fecha, cajas, **estatus** (no iniciado, progreso, terminado) y **porcentaje de avance**.
- Eliminar solo pedidos **no iniciados**.

### Empleados (administrador)
Agregar, editar y eliminar empleados con número, nombre, apellido (opcional), turno, rol y contraseña.

### Etiquetas (administrador)
Todas las etiquetas con su id, quién la generó, imprimir, editar y ver en PDF, y **Descargar Excel**.

### Formato del archivo de pedidos

La primera fila debe tener los nombres de las columnas. Se aceptan mayúsculas, acentos y espacios:

| Columna | También se reconoce como | Obligatoria |
|---|---|---|
| `pedido` | número, número de pedido, id_pedido, id | Sí |
| `cliente` | | Sí |
| `producto` | color | Sí |
| `cantidad` | piezas, total | Sí |
| `piezas_por_caja` | piezas por caja, por caja | No (50 si no viene) |
| `fecha` | | No (hoy si no viene) |

```csv
pedido,cliente,producto,cantidad,piezas_por_caja,fecha
1,Cliente 1,roja,1000,50,12/05/2025
```

---

## Tecnologías

| Tecnología | Para qué se usó |
|---|---|
| [React](https://react.dev) + [Vite](https://vite.dev) | Interfaz por componentes |
| [Material UI](https://mui.com) | Componentes visuales (barra, menú, formularios, diálogos, íconos) |
| [MUI X Data Grid](https://mui.com/x/react-data-grid/) | Tablas con filtros, orden y paginación |
| [React Router](https://reactrouter.com) | Navegación entre pantallas |
| [jsPDF](https://github.com/parallax/jsPDF) | Etiqueta en PDF |
| [SheetJS (xlsx)](https://sheetjs.com) | Leer Excel/CSV y descargar Excel |
| nginx + Docker | Servir la app en producción |

## Estructura

```
src/
├── main.jsx                  # Router y tema de MUI
├── App.jsx                   # Sesión, layout y rutas según el rol
├── api.js                    # fetch al backend con el token
├── components/
│   ├── BarraSuperior.jsx     # Barra azul con el título
│   ├── MenuLateral.jsx       # Usuario, links según el rol y cerrar sesión
│   ├── VistaEtiqueta.jsx     # Vista previa de la etiqueta
│   └── TablaEtiquetas.jsx    # Tabla con imprimir, editar, ver y eliminar (la usan Reimpresiones y Etiquetas)
├── pages/
│   ├── Login.jsx
│   ├── GenerarEtiqueta.jsx
│   ├── Reimpresiones.jsx
│   ├── Pedidos.jsx
│   ├── Empleados.jsx
│   └── Etiquetas.jsx
└── utils/
    ├── pdf.js                # Crea, muestra e imprime la etiqueta en PDF
    ├── excel.js              # Lee archivos Excel/CSV y descarga Excel
    └── fechas.js             # Formato de fechas
```

---

## Tutorial: correrlo en tu computadora

Requisitos: [Node.js](https://nodejs.org) (LTS) y el [backend](https://github.com/Marcelo-ont/back_web) corriendo en el puerto 8000 (ver su README).

```bash
git clone https://github.com/Marcelo-ont/proyecto_final_web.git proyecto_final
cd proyecto_final
npm install
npm run dev
```

Abre http://localhost:5173. Vite manda las llamadas a `/api` al backend en `localhost:8000`.

Usuarios de prueba (se crean solos la primera vez):

| Número | Nombre | Contraseña | Rol |
|---|---|---|---|
| 1 | Marcelo | `admin123` | Administrador |
| 2 | Massimo | `operador123` | Operador |
| 3 | Wyatt | `operador123` | Operador |

Para probar: entra como administrador, importa `public/ejemplo_pedidos.csv` en **Pedidos**, cierra sesión y entra como operador para generar etiquetas.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Versión final en `dist/` |
| `npm run lint` | Revisa el código con ESLint |

## Docker y despliegue

Este repo trae su `Dockerfile`: compila la app y la sirve con **nginx** (`nginx.conf`).

La app corre con **4 contenedores** definidos en el `docker-compose.yml` del backend:

| Contenedor | Qué hace |
|---|---|
| `proxy` | nginx: recibe las visitas, manda `/api` al back y lo demás al front |
| `front` | Este repo: la app de React ya compilada |
| `back` | API de Express |
| `respaldo` | Respaldo diario de la base de datos |

La base de datos es **MongoDB Atlas**, un servicio externo fuera de la máquina virtual de AWS. La app está desplegada en **AWS EC2** con el dominio **https://pajedon.jorgeup.fun** (Cloudflare + nginx-proxy). El tutorial paso a paso está en el [README del backend](https://github.com/Marcelo-ont/back_web#readme).

---

## Equipo

| Integrante | Responsabilidad |
|---|---|
| **Marcelo** | Estructura del proyecto, layout y rutas, backend, Docker y despliegue. Revisión de Pull Requests. |
| **Massimo** | Pantalla *Generar etiqueta* y vista de la etiqueta. |
| **Wyatt** | Pantalla *Reimpresiones*: tabla, filtros y acciones. |

Cada integrante trabajó en su propia rama y los cambios se unieron a `main` con Pull Requests.
