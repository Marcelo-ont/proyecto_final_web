import { useEffect, useState } from "react";
import { Alert, Box, Button, Typography } from "@mui/material";

import TablaEtiquetas from "../components/TablaEtiquetas";
import { api } from "../api";
import { descargarExcel } from "../utils/excel";
import { esDeHoy, formatearFecha } from "../utils/fechas";

function Reimpresiones({ usuario }) {
  const [etiquetas, setEtiquetas] = useState([]);
  const [error, setError] = useState("");

  const cargar = () =>
    api("/etiquetas")
      .then(setEtiquetas)
      .catch((err) => setError(err.message));

  useEffect(() => {
    cargar();
  }, []);

  const descargarReporte = async () => {
    const delTurno = etiquetas.filter((e) => esDeHoy(e.fecha));
    const pedidos = await api("/pedidos");
    const trabajados = pedidos.filter((p) => delTurno.some((e) => e.pedido === p.numero));

    descargarExcel(`reporte_turno_${usuario.numero}.xlsx`, {
      Etiquetas: delTurno.map((e) => ({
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
      "Avance de pedidos": trabajados.map((p) => ({
        Pedido: p.numero,
        Cliente: p.cliente,
        Producto: p.producto,
        "Cajas hechas": p.cajasHechas,
        "Cajas totales": p.cajas,
        "Avance (%)": p.avance,
        Estatus: p.estatus,
      })),
    });
  };

  return (
    <Box>
      <Typography variant="overline" sx={{ fontSize: 16 }}>Etiquetas</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TablaEtiquetas etiquetas={etiquetas} onCambio={cargar} esAdmin={false} />

      <Box sx={{ textAlign: "right", mt: 2 }}>
        <Button variant="contained" onClick={descargarReporte}>
          Descargar reporte del turno
        </Button>
      </Box>
    </Box>
  );
}

export default Reimpresiones;
