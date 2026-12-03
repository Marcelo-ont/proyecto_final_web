import { useState } from "react";
import { createPortal, flushSync } from "react-dom";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PrintIcon from "@mui/icons-material/Print";
import VistaEtiqueta from "../components/VistaEtiqueta";
import FilterListIcon from "@mui/icons-material/FilterList";
import { DataGrid, useGridApiRef, getGridStringOperators, getGridNumericOperators, gridFilteredSortedRowEntriesSelector } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";
import * as datos from "../data/datos";

// App entrega las etiquetas y su actualizador; VistaEtiqueta recibe una etiqueta.
// El empleado, turno y total de piezas requieren datos que aún no están disponibles.
const { clientes, pedidos, productos } = datos;

// Los tres desplegables comparten el mismo diseño.
const camposSeleccion = [
  { nombre: "cliente", titulo: "Cliente", opciones: clientes },
  { nombre: "pedido", titulo: "Pedido", opciones: pedidos },
  { nombre: "producto", titulo: "Producto", opciones: productos },
];

// Conservamos solo las condiciones básicas del filtro de Material UI.
const filtrosTexto = getGridStringOperators().filter((opcion) =>
  ["contains", "equals"].includes(opcion.value)
);
const filtrosNumero = getGridNumericOperators()
  .filter((opcion) => ["=", ">", "<"].includes(opcion.value))
  .map((opcion) => ({
    ...opcion,
    label: { "=": "Igual a", ">": "Mayor que", "<": "Menor que" }[opcion.value],
  }));

function compararFechas(fechaA, fechaB) {
  function convertir(fecha) {
    const partes = fecha.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}:\d{2})$/);
    if (partes) {
      const [, dia, mes, anio, hora] = partes;
      return new Date(`${anio}-${mes}-${dia}T${hora}:00`).getTime();
    }
    return Date.parse(fecha);
  }
  return convertir(fechaA) - convertir(fechaB);
}

function Reimpresiones({ etiquetas, setEtiquetas }) {
  const tabla = useGridApiRef();
  const [botonFiltro, setBotonFiltro] = useState(null);
  const [formulario, setFormulario] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const [seleccionada, setSeleccionada] = useState(null);
  const [paraImprimir, setParaImprimir] = useState(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  function imprimirEtiqueta(etiqueta) {
    // Preparamos la tarjeta oculta antes de abrir la impresión del navegador.
    flushSync(() => setParaImprimir(etiqueta));
    try {
      window.print();
    } finally {
      setParaImprimir(null);
    }
  }

  function abrirEdicion(etiqueta) {
    // Editamos una copia para que Cancelar conserve los datos originales.
    setFormulario({ ...etiqueta });
    setError("");
  }

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario({ ...formulario, [name]: value });
    setError("");
  }

  function guardarCambios(evento) {
    evento.preventDefault();
    const original = etiquetas.find((etiqueta) => etiqueta.id === formulario.id);
    if (!original) {
      setError("La etiqueta ya no existe. Cierra el formulario y revisa la tabla.");
      return;
    }
    if (!clientes.includes(formulario.cliente) || !pedidos.includes(formulario.pedido) || !productos.includes(formulario.producto)) {
      setError("Selecciona cliente, pedido y producto.");
      return;
    }
    const cajaRepetida = etiquetas.some((etiqueta) =>
      etiqueta.id !== formulario.id &&
      etiqueta.pedido === formulario.pedido &&
      Number(etiqueta.caja) === Number(original.caja)
    );
    if (cajaRepetida) {
      setError("Ese número de caja ya existe en el pedido seleccionado.");
      return;
    }

    // El requisito permite cambiar pedido, cliente y producto; conserva los demás datos.
    const editada = {
      ...original,
      pedido: formulario.pedido,
      cliente: formulario.cliente,
      producto: formulario.producto,
    };
    // map conserva las otras etiquetas y reemplaza solo la que tiene el mismo id.
    setEtiquetas((actuales) => actuales.map((etiqueta) =>
      etiqueta.id === editada.id ? editada : etiqueta
    ));
    setFormulario(null);
    setAviso("Etiqueta actualizada.");
  }

  function eliminarEtiqueta() {
    // filter conserva todas las etiquetas excepto la seleccionada.
    setEtiquetas((actuales) => actuales.filter((etiqueta) => etiqueta.id !== porEliminar.id));
    setPorEliminar(null);
    setAviso("Etiqueta eliminada.");
  }

  function prepararCeldaCSV(valor) {
    let texto = String(valor ?? "");
    // Evita que una hoja de cálculo interprete el contenido como una fórmula.
    if (/^\s*[=+@-]/.test(texto)) texto = "'" + texto;
    return '"' + texto.replaceAll('"', '""') + '"';
  }

  function descargarReporte() {
    const campos = ["pedido", "cliente", "producto", "caja", "piezas", "fecha"];
    // La tabla entrega los resultados filtrados y ordenados de todas las páginas.
    const resultados = gridFilteredSortedRowEntriesSelector(tabla);
    if (resultados.length === 0) {
      setAviso("No hay etiquetas que coincidan con el filtro para descargar.");
      return;
    }
    const filas = resultados.map(({ model }) =>
      campos.map((campo) => prepararCeldaCSV(model[campo])).join(",")
    );
    const csv = [campos.join(","), ...filas].join("\r\n");
    // La marca inicial ayuda a Excel a reconocer los acentos en UTF-8.
    const archivo = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "etiquetas_filtradas.csv";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const columnas = [
    {
      field: "pedido", headerName: "Pedido", flex: 1, minWidth: 120,
      sortComparator: (a, b) => a.localeCompare(b, "es", { numeric: true }),
    },
    { field: "cliente", headerName: "Cliente", flex: 1, minWidth: 140 },
    { field: "producto", headerName: "Producto", flex: 1, minWidth: 120 },
    { field: "caja", headerName: "Caja", type: "number", width: 90 },
    { field: "piezas", headerName: "Piezas", type: "number", width: 90 },
    {
      field: "fecha", headerName: "Fecha", flex: 1, minWidth: 170,
      sortComparator: compararFechas,
    },
    {
      field: "accion", headerName: "Acciones", width: 200,
      sortable: false, filterable: false,
      renderCell: (params) => (
        <>
          <Tooltip title="Imprimir">
            <IconButton aria-label="Imprimir etiqueta" onClick={() => imprimirEtiqueta(params.row)}>
              <PrintIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar">
            <IconButton aria-label="Editar etiqueta" color="primary" onClick={() => abrirEdicion(params.row)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Ver">
            <IconButton aria-label="Ver etiqueta" onClick={() => setSeleccionada(params.row)}>
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton aria-label="Eliminar etiqueta" color="error" onClick={() => setPorEliminar(params.row)}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ].map((columna) => ({
    ...columna,
    filterOperators: columna.type === "number" ? filtrosNumero : filtrosTexto,
  }));

  return (
    <Stack spacing={2} sx={{ minWidth: 0 }}>
      <Typography variant="h5" component="h1">ETIQUETAS</Typography>
      {aviso && <Alert severity="info" onClose={() => setAviso("")}>{aviso}</Alert>}
      <Typography variant="body2" color="text.secondary">
        Cada fila es una etiqueta de una caja. Un pedido puede tener varias cajas.
      </Typography>
      <Box>
        <Button variant="contained" onClick={descargarReporte} disabled={etiquetas.length === 0}>
          Descargar CSV de etiquetas
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          El CSV respeta los filtros y el orden de la tabla e incluye todas las páginas.
          Por ahora no distingue empleados ni turnos.
        </Typography>
      </Box>
      <Stack direction="row" spacing={1}>
        <Button ref={setBotonFiltro} variant="outlined" startIcon={<FilterListIcon />} onClick={() => tabla.current.showFilterPanel()}>
          Filtrar
        </Button>
        <Button onClick={() => tabla.current.setFilterModel({ items: [] })}>
          Limpiar filtro
        </Button>
      </Stack>
      <Box sx={{ height: 430, width: "100%" }}>
        <DataGrid
          apiRef={tabla}
          rows={etiquetas}
          columns={columnas}
          initialState={{
            pagination: { paginationModel: { pageSize: 5, page: 0 } },
            sorting: { sortModel: [{ field: "pedido", sort: "asc" }] },
          }}
          pageSizeOptions={[5, 10]}
          disableRowSelectionOnClick
          disableColumnMenu
          slotProps={{
            panel: { target: botonFiltro, flip: false },
            basePopper: { placement: "bottom-start" },
          }}
          localeText={{
            ...esES.components.MuiDataGrid.defaultProps.localeText,
            filterPanelColumn: "Buscar en",
            filterPanelOperator: "Condición",
            filterPanelInputLabel: "Valor",
            filterPanelInputPlaceholder: "Escribe un valor",
          }}
        />
      </Box>

      {paraImprimir && createPortal(
        <div className="bic-impresion-directa" aria-hidden="true">
          <VistaEtiqueta etiqueta={paraImprimir} />
        </div>,
        document.body
      )}

      <Dialog
        className="bic-dialogo-etiqueta" open={seleccionada !== null}
        onClose={() => setSeleccionada(null)} fullWidth maxWidth="sm" aria-labelledby="titulo-vista"
      >
        <DialogTitle id="titulo-vista">Vista previa de la etiqueta</DialogTitle>
        <DialogContent>
          {seleccionada && <VistaEtiqueta etiqueta={seleccionada} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSeleccionada(null)}>Cerrar</Button>
          <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>Imprimir</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={formulario !== null} onClose={() => setFormulario(null)} fullWidth maxWidth="sm" aria-labelledby="titulo-editar">
        <DialogTitle id="titulo-editar">Editar etiqueta</DialogTitle>
        {formulario && (
          <Box component="form" onSubmit={guardarCambios} noValidate>
            <DialogContent>
              <Stack spacing={2} sx={{ pt: 1 }}>
                {error && <Alert severity="error">{error}</Alert>}
                {camposSeleccion.map((campo) => (
                  <TextField
                    key={campo.nombre} select required label={campo.titulo}
                    name={campo.nombre} value={formulario[campo.nombre]} onChange={cambiarCampo}
                  >
                    {campo.opciones.map((opcion) => <MenuItem key={opcion} value={opcion}>{opcion}</MenuItem>)}
                  </TextField>
                ))}
                <TextField label="Caja" value={formulario.caja} slotProps={{ input: { readOnly: true } }} />
                <TextField label="Piezas" value={formulario.piezas} slotProps={{ input: { readOnly: true } }} />
                <Typography variant="body2" color="text.secondary">Caja y piezas se conservan como fueron generadas.</Typography>
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setFormulario(null)}>Cancelar</Button>
              <Button type="submit" variant="contained">Guardar cambios</Button>
            </DialogActions>
          </Box>
        )}
      </Dialog>

      <Dialog open={porEliminar !== null} onClose={() => setPorEliminar(null)} aria-labelledby="titulo-eliminar">
        <DialogTitle id="titulo-eliminar">Eliminar etiqueta</DialogTitle>
        <DialogContent>
          <Typography>¿Seguro que quieres eliminar esta etiqueta?</Typography>
          {porEliminar && <Typography color="text.secondary">{porEliminar.pedido} · Caja {porEliminar.caja} · {porEliminar.cliente}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPorEliminar(null)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={eliminarEtiqueta}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

export default Reimpresiones;
