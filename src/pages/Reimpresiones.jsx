import { useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import { DataGrid, useGridApiRef, getGridStringOperators, getGridNumericOperators } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";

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

function Reimpresiones({ etiquetas }) {
  const tabla = useGridApiRef();
  const [botonFiltro, setBotonFiltro] = useState(null);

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
    </Stack>
  );
}

export default Reimpresiones;
