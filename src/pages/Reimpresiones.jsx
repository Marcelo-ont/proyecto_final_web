import { useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import FilterListIcon from "@mui/icons-material/FilterList";
import { DataGrid, useGridApiRef, getGridStringOperators, getGridNumericOperators, gridFilteredSortedRowEntriesSelector } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";
import { clientes, pedidos, productos } from "../data/datos";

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

function Reimpresiones({ etiquetas, setEtiquetas }) {
  const tabla = useGridApiRef();
  const [botonFiltro, setBotonFiltro] = useState(null);
  const [formulario, setFormulario] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const [error, setError] = useState("");

  function abrirEdicion(etiqueta) {
    // Editamos una copia para que Cancelar conserve los datos originales.
    setFormulario({ ...etiqueta });
    setError("");
  }

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    const cambios = { [name]: value };
    setFormulario({ ...formulario, ...cambios });
    setError("");
  }

  function guardarCambios(evento) {
    evento.preventDefault();
    const caja = Number(formulario.caja);
    const piezas = Number(formulario.piezas);

    if (!clientes.includes(formulario.cliente) || !pedidos.includes(formulario.pedido) || !productos.includes(formulario.producto)) {
      setError("Selecciona cliente, pedido y producto.");
      return;
    }
    if (!Number.isSafeInteger(caja) || caja <= 0 || !Number.isSafeInteger(piezas) || piezas <= 0) {
      setError("Caja y piezas deben ser números enteros mayores que cero.");
      return;
    }
    const cajaRepetida = etiquetas.some((etiqueta) =>
      etiqueta.id !== formulario.id &&
      etiqueta.pedido === formulario.pedido &&
      Number(etiqueta.caja) === caja
    );
    if (cajaRepetida) {
      setError("Ese número de caja ya existe en el pedido seleccionado.");
      return;
    }

    const editada = { ...formulario, caja, piezas };
    // map conserva las otras etiquetas y reemplaza solo la que tiene el mismo id.
    setEtiquetas(etiquetas.map((etiqueta) =>
      etiqueta.id === editada.id ? editada : etiqueta
    ));
    setFormulario(null);
  }

  function eliminarEtiqueta() {
    // filter conserva todas las etiquetas excepto la seleccionada.
    setEtiquetas(etiquetas.filter((etiqueta) => etiqueta.id !== porEliminar.id));
    setPorEliminar(null);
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
    const filas = resultados.map(({ model }) =>
      campos.map((campo) => prepararCeldaCSV(model[campo])).join(",")
    );
    const csv = [campos.join(","), ...filas].join("\r\n");
    // La marca inicial ayuda a Excel a reconocer los acentos en UTF-8.
    const archivo = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "reporte_turno.csv";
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
    { field: "fecha", headerName: "Fecha", flex: 1, minWidth: 170 },
    {
      field: "accion", headerName: "Acciones", width: 120,
      sortable: false, filterable: false,
      renderCell: (params) => (
        <>
          <Tooltip title="Editar">
            <IconButton aria-label="Editar etiqueta" color="primary" onClick={() => abrirEdicion(params.row)}>
              <EditIcon />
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
      <Typography variant="body2" color="text.secondary">
        Cada fila es una etiqueta de una caja. Un pedido puede tener varias cajas.
      </Typography>
      <Box>
        <Button variant="contained" onClick={descargarReporte} disabled={etiquetas.length === 0}>
          Descargar reporte del turno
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
                <TextField required label="Caja" name="caja" type="number" value={formulario.caja} onChange={cambiarCampo} />
                <TextField required label="Piezas" name="piezas" type="number" value={formulario.piezas} onChange={cambiarCampo} />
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
