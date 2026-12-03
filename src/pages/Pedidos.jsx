import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, LinearProgress, Link, Stack, Tooltip, Typography,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DeleteIcon from "@mui/icons-material/Delete";
import { DataGrid } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";

import { api } from "../api";
import { leerArchivo } from "../utils/excel";

const columnasDelArchivo = {
  numero: ["pedido", "numero", "numeropedido", "numerodepedido", "nopedido", "nodepedido", "idpedido", "iddepedido", "id"],
  cliente: ["cliente"],
  producto: ["producto", "color"],
  cantidad: ["cantidad", "piezas", "total"],
  piezasPorCaja: ["piezasporcaja", "piezascaja", "porcaja"],
  fecha: ["fecha"],
};

function limpiarTexto(texto) {
  return String(texto)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z]/g, "");
}

function convertirFila(fila) {
  const pedido = {};

  Object.entries(fila).forEach(([columna, valor]) => {
    const nombre = limpiarTexto(columna);
    for (const [campo, nombres] of Object.entries(columnasDelArchivo)) {
      if (nombres.includes(nombre)) pedido[campo] = valor;
    }
  });

  if (pedido.numero) pedido.numero = String(pedido.numero).replace(/\D/g, "");
  return pedido;
}

const colorEstatus = { "no iniciado": "default", progreso: "warning", terminado: "success" };

function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState("");
  const [porEliminar, setPorEliminar] = useState(null);

  const cargar = () =>
    api("/pedidos")
      .then(setPedidos)
      .catch((err) => setError(err.message));

  useEffect(() => {
    cargar();
  }, []);

  const importar = async (e) => {
    const archivo = e.target.files[0];
    e.target.value = "";
    if (!archivo) return;

    setError("");
    setResultado(null);

    try {
      const filas = await leerArchivo(archivo);
      const respuesta = await api("/pedidos/importar", {
        method: "POST",
        body: { pedidos: filas.map(convertirFila) },
      });
      setResultado(respuesta);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const eliminar = async () => {
    try {
      await api(`/pedidos/${porEliminar.id}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError(err.message);
    }
    setPorEliminar(null);
  };

  const columnas = [
    { field: "numero", headerName: "Pedido", type: "number", width: 90 },
    { field: "cliente", headerName: "Cliente", flex: 1, minWidth: 130 },
    { field: "producto", headerName: "Producto", width: 110 },
    { field: "cantidad", headerName: "Cantidad", type: "number", width: 100 },
    { field: "cajas", headerName: "Cajas", type: "number", width: 80 },
    {
      field: "fecha", headerName: "Fecha", type: "date", width: 120,
      valueGetter: (valor) => valor && new Date(valor),
    },
    {
      field: "estatus", headerName: "Estatus", width: 130,
      renderCell: (params) => <Chip size="small" label={params.value} color={colorEstatus[params.value]} />,
    },
    {
      field: "avance", headerName: "Avance", type: "number", width: 160,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, height: "100%" }}>
          <LinearProgress variant="determinate" value={params.value} sx={{ flexGrow: 1 }} />
          <Typography variant="body2">{params.value}%</Typography>
        </Box>
      ),
    },
    {
      field: "accion", headerName: "Acción", width: 80, sortable: false, filterable: false,
      renderCell: (params) =>
        params.row.estatus === "no iniciado" && (
          <Tooltip title="Eliminar">
            <IconButton color="error" onClick={() => setPorEliminar(params.row)}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        ),
    },
  ];

  return (
    <Box>
      <Typography variant="overline" sx={{ fontSize: 16 }}>Pedidos</Typography>

      <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 2 }}>
        <Button variant="contained" component="label" startIcon={<UploadFileIcon />}>
          Importar pedidos
          <input type="file" hidden accept=".csv,.xlsx,.xls" onChange={importar} />
        </Button>
        <Link href="/ejemplo_pedidos.csv" download>Descargar archivo de ejemplo</Link>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {resultado && (
        <Alert severity={resultado.errores.length ? "warning" : "success"} sx={{ mb: 2 }} onClose={() => setResultado(null)}>
          Se importaron {resultado.importados} pedidos.
          {resultado.errores.map((mensaje) => <div key={mensaje}>{mensaje}</div>)}
        </Alert>
      )}

      <Box sx={{ height: 450, width: "100%" }}>
        <DataGrid
          rows={pedidos}
          columns={columnas}
          showToolbar
          initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
          pageSizeOptions={[5, 10, 25]}
          disableRowSelectionOnClick
          localeText={esES.components.MuiDataGrid.defaultProps.localeText}
        />
      </Box>

      <Dialog open={porEliminar !== null} onClose={() => setPorEliminar(null)}>
        <DialogTitle>Eliminar pedido</DialogTitle>
        <DialogContent>
          <Typography>¿Seguro que quieres eliminar el pedido {porEliminar?.numero}?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPorEliminar(null)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={eliminar}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Pedidos;
