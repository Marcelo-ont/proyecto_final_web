import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

function Fila({ titulo, valor }) {
  return (
    <Box sx={{ display: "flex", py: 1.5, borderBottom: "1px solid #ddd" }}>
      <Typography sx={{ width: 120, color: "grey.700", fontSize: 18 }}>{titulo}</Typography>
      <Typography sx={{ fontWeight: "bold", fontSize: 18 }}>{valor}</Typography>
    </Box>
  );
}

function VistaEtiqueta({ etiqueta }) {
  return (
    <Paper
      id="etiqueta-imprimir"
      elevation={0}
      sx={{ border: "3px solid #3a75d0", borderRadius: 2, p: 3, maxWidth: 450 }}
    >
      <Typography variant="h5" sx={{ fontWeight: "bold", color: "#0d1b4c" }}>
        Etiqueta de producción
      </Typography>
      <Typography sx={{ letterSpacing: 3, color: "grey.700", fontWeight: "bold" }}>
        LAPICERAS BIC
      </Typography>
      <Box sx={{ width: 60, height: 4, bgcolor: "#3a75d0", mt: 1, mb: 2 }} />

      <Fila titulo="Caja:" valor={etiqueta.caja} />
      <Fila titulo="Piezas:" valor={etiqueta.piezas} />
      <Fila titulo="Producto:" valor={etiqueta.producto} />
      <Fila titulo="Cliente:" valor={etiqueta.cliente} />
      <Fila titulo="Pedido:" valor={etiqueta.pedido} />
    </Paper>
  );
}

export default VistaEtiqueta;
