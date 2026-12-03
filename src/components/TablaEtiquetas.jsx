import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PrintIcon from "@mui/icons-material/Print";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { DataGrid } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";

import VistaEtiqueta from "./VistaEtiqueta";
import { api } from "../api";
import { imprimirPDF, verPDF } from "../utils/pdf";
import { esDeHoy } from "../utils/fechas";

function TablaEtiquetas({ etiquetas, onCambio, esAdmin }) {
  const [pedidos, setPedidos] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [formulario, setFormulario] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    api("/pedidos").then(setPedidos).catch(() => setPedidos([]));
  }, [etiquetas]);

  const clientes = [...new Set(pedidos.map((p) => p.cliente))];
  const productos = [...new Set(pedidos.map((p) => p.producto))];

  const reimprimir = async (etiqueta) => {
    imprimirPDF(etiqueta);
    await api(`/etiquetas/${etiqueta.id}/reimpresion`, { method: "POST" });
  };

  const abrirEdicion = (etiqueta) => {
    setFormulario({ ...etiqueta });
    setError("");
  };

  const cambiarCampo = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const guardarCambios = async () => {
    try {
      await api(`/etiquetas/${formulario.id}`, {
        method: "PUT",
        body: { pedido: formulario.pedido, cliente: formulario.cliente, producto: formulario.producto },
      });
      setFormulario(null);
      setAviso("Etiqueta actualizada.");
      onCambio();
    } catch (err) {
      setError(err.message);
    }
  };

  const eliminar = async () => {
    try {
      await api(`/etiquetas/${porEliminar.id}`, { method: "DELETE" });
      setAviso("Etiqueta eliminada.");
      onCambio();
    } catch (err) {
      setAviso(err.message);
    }
    setPorEliminar(null);
  };

  const columnas = [
    { field: "folio", headerName: "ID", type: "number", width: 80 },
    { field: "pedido", headerName: "Pedido", type: "number", width: 100 },
    { field: "cliente", headerName: "Cliente", flex: 1, minWidth: 130 },
    { field: "producto", headerName: "Producto", flex: 1, minWidth: 110 },
    { field: "caja", headerName: "Caja", type: "number", width: 80 },
    { field: "piezas", headerName: "Piezas", type: "number", width: 90 },
    {
      field: "fecha", headerName: "Fecha", type: "dateTime", flex: 1, minWidth: 170,
      valueGetter: (valor) => valor && new Date(valor),
    },
    ...(esAdmin ? [{ field: "empleadoNombre", headerName: "Empleado", flex: 1, minWidth: 150 }] : []),
    {
      field: "accion", headerName: "Acción", width: esAdmin ? 160 : 200,
      sortable: false, filterable: false,
      renderCell: (params) => (
        <>
          <Tooltip title="Imprimir">
            <IconButton onClick={() => reimprimir(params.row)}>
              <PrintIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar">
            <IconButton color="primary" onClick={() => abrirEdicion(params.row)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Ver">
            <IconButton onClick={() => setSeleccionada(params.row)}>
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          {!esAdmin && esDeHoy(params.row.fecha) && (
            <Tooltip title="Eliminar">
              <IconButton color="error" onClick={() => setPorEliminar(params.row)}>
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          )}
        </>
      ),
    },
  ];

  return (
    <>
      {aviso && <Alert severity="info" onClose={() => setAviso("")} sx={{ mb: 2 }}>{aviso}</Alert>}

      <Box sx={{ height: 450, width: "100%" }}>
        <DataGrid
          rows={etiquetas}
          columns={columnas}
          showToolbar
          initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
          pageSizeOptions={[5, 10, 25]}
          disableRowSelectionOnClick
          localeText={esES.components.MuiDataGrid.defaultProps.localeText}
        />
      </Box>

      <Dialog open={seleccionada !== null} onClose={() => setSeleccionada(null)} fullWidth maxWidth="sm">
        <DialogTitle>Vista de la etiqueta</DialogTitle>
        <DialogContent>
          {seleccionada && <VistaEtiqueta etiqueta={seleccionada} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSeleccionada(null)}>Cerrar</Button>
          <Button startIcon={<PictureAsPdfIcon />} onClick={() => verPDF(seleccionada)}>Ver PDF</Button>
          <Button variant="contained" startIcon={<PrintIcon />} onClick={() => reimprimir(seleccionada)}>
            Imprimir
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={formulario !== null} onClose={() => setFormulario(null)} fullWidth maxWidth="sm">
        <DialogTitle>Editar etiqueta</DialogTitle>
        {formulario && (
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField select label="Pedido" name="pedido" value={formulario.pedido} onChange={cambiarCampo}>
                {pedidos.map((p) => <MenuItem key={p.numero} value={p.numero}>Pedido {p.numero}</MenuItem>)}
              </TextField>
              <TextField select label="Cliente" name="cliente" value={formulario.cliente} onChange={cambiarCampo}>
                {clientes.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
              <TextField select label="Producto" name="producto" value={formulario.producto} onChange={cambiarCampo}>
                {productos.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </TextField>
              <Typography variant="body2" color="text.secondary">
                Caja ({formulario.caja}) y piezas ({formulario.piezas}) no se pueden editar.
              </Typography>
            </Stack>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setFormulario(null)}>Cancelar</Button>
          <Button variant="contained" onClick={guardarCambios}>Guardar cambios</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={porEliminar !== null} onClose={() => setPorEliminar(null)}>
        <DialogTitle>Eliminar etiqueta</DialogTitle>
        <DialogContent>
          <Typography>¿Seguro que quieres eliminar esta etiqueta?</Typography>
          {porEliminar && (
            <Typography color="text.secondary">
              Pedido {porEliminar.pedido} · Caja {porEliminar.caja} · {porEliminar.cliente}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPorEliminar(null)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={eliminar}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default TablaEtiquetas;
