import { useEffect, useState } from "react";
import { Alert, Box, Button, Typography } from "@mui/material";

import TablaEtiquetas from "../components/TablaEtiquetas";
import { api } from "../api";
import { descargarExcel } from "../utils/excel";
import { formatearFecha } from "../utils/fechas";

function Etiquetas() {
  const [etiquetas, setEtiquetas] = useState([]);
  const [error, setError] = useState("");

  const cargar = () =>
    api("/etiquetas")
      .then(setEtiquetas)
      .catch((err) => setError(err.message));

  useEffect(() => {
    cargar();
  }, []);

  const descargar = () => {
    descargarExcel("etiquetas.xlsx", {
      Etiquetas: etiquetas.map((e) => ({
        ID: e.folio,
        Pedido: e.pedido,
        Cliente: e.cliente,
        Producto: e.producto,
        Caja: e.caja,
        Piezas: e.piezas,
        Fecha: formatearFecha(e.fecha),
        Empleado: e.empleadoNombre,
        Turno: e.turno,
      })),
    });
  };

  return (
    <Box>
      <Typography variant="overline" sx={{ fontSize: 16 }}>Etiquetas</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TablaEtiquetas etiquetas={etiquetas} onCambio={cargar} esAdmin={true} />

      <Box sx={{ textAlign: "right", mt: 2 }}>
        <Button variant="contained" onClick={descargar} disabled={etiquetas.length === 0}>
          Descargar Excel
        </Button>
      </Box>
    </Box>
  );
}

export default Etiquetas;
