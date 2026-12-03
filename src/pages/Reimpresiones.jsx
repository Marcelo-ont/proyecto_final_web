import { Box, Stack, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";

function Reimpresiones({ etiquetas }) {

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
  ];

  return (
    <Stack spacing={2} sx={{ minWidth: 0 }}>
      <Typography variant="h5" component="h1">ETIQUETAS</Typography>
      <Typography variant="body2" color="text.secondary">
        Cada fila es una etiqueta de una caja. Un pedido puede tener varias cajas.
      </Typography>
      <Box sx={{ height: 430, width: "100%" }}>
        <DataGrid
          rows={etiquetas}
          columns={columnas}
          initialState={{
            pagination: { paginationModel: { pageSize: 5, page: 0 } },
            sorting: { sortModel: [{ field: "pedido", sort: "asc" }] },
          }}
          pageSizeOptions={[5, 10]}
          disableRowSelectionOnClick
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
