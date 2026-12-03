import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";

import VistaEtiqueta from "../components/VistaEtiqueta";
import { api } from "../api";
import { imprimirPDF } from "../utils/pdf";

function GenerarEtiqueta() {
  const [pedidos, setPedidos] = useState([]);
  const [cliente, setCliente] = useState("");
  const [numeroPedido, setNumeroPedido] = useState("");
  const [siguiente, setSiguiente] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargarPedidos = () =>
    api("/pedidos")
      .then((todos) => setPedidos(todos.filter((p) => p.estatus !== "terminado")))
      .catch((err) => setError(err.message));

  useEffect(() => {
    cargarPedidos();
  }, []);

  const clientes = [...new Set(pedidos.map((p) => p.cliente))];
  const pedidosDelCliente = pedidos.filter((p) => p.cliente === cliente);
  const pedido = pedidos.find((p) => p.numero === numeroPedido);

  const buscarSiguienteCaja = (pedidoElegido) =>
    api(`/pedidos/${pedidoElegido.id}/siguiente`)
      .then(setSiguiente)
      .catch((err) => {
        setSiguiente(null);
        setError(err.message);
      });

  const cambiarCliente = (e) => {
    setCliente(e.target.value);
    setNumeroPedido("");
    setSiguiente(null);
    setError("");
  };

  const cambiarPedido = (e) => {
    const numero = e.target.value;
    setNumeroPedido(numero);
    setError("");
    buscarSiguienteCaja(pedidos.find((p) => p.numero === numero));
  };

  const guardarEImprimir = async () => {
    setError("");
    setMensaje("");

    if (!pedido || !siguiente) {
      setError("Selecciona un cliente y un pedido.");
      return;
    }

    try {
      const nueva = await api("/etiquetas", { method: "POST", body: { pedido: pedido.numero } });
      imprimirPDF(nueva);
      setMensaje(`Etiqueta guardada: pedido ${nueva.pedido}, caja ${nueva.caja}.`);

      const actualizados = await api("/pedidos");
      const pendientes = actualizados.filter((p) => p.estatus !== "terminado");
      setPedidos(pendientes);

      const mismoPedido = pendientes.find((p) => p.numero === pedido.numero);
      if (mismoPedido) {
        buscarSiguienteCaja(mismoPedido);
      } else {
        setNumeroPedido("");
        setSiguiente(null);
        setMensaje(`Etiqueta guardada. El pedido ${pedido.numero} quedó terminado.`);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const vistaPrevia = {
    caja: siguiente?.caja ?? "",
    piezas: siguiente?.piezas ?? "",
    producto: pedido?.producto ?? "",
    cliente,
    pedido: pedido?.numero ?? "",
  };

  return (
    <Box>
      <Typography variant="overline" sx={{ fontSize: 16 }}>
        Generar etiquetas
      </Typography>

      <Box sx={{ maxWidth: 500, mx: "auto" }}>
        <Typography variant="h5">Genera etiqueta</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Llenar los datos de la etiqueta
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {mensaje && <Alert severity="success" sx={{ mb: 2 }}>{mensaje}</Alert>}
        {pedidos.length === 0 && !error && (
          <Alert severity="info">No hay pedidos pendientes. El administrador debe importarlos.</Alert>
        )}

        <TextField select fullWidth variant="standard" margin="normal"
          label="Cliente" value={cliente} onChange={cambiarCliente}>
          {clientes.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>

        <TextField select fullWidth variant="standard" margin="normal" disabled={!cliente}
          label="Pedido" value={numeroPedido} onChange={cambiarPedido}>
          {pedidosDelCliente.map((p) => (
            <MenuItem key={p.numero} value={p.numero}>
              Pedido {p.numero} ({p.cajasHechas}/{p.cajas} cajas)
            </MenuItem>
          ))}
        </TextField>

        <TextField select fullWidth variant="standard" margin="normal" disabled={!pedido}
          label="Producto" value={pedido?.producto ?? ""}>
          {pedido && <MenuItem value={pedido.producto}>{pedido.producto}</MenuItem>}
        </TextField>

        <TextField fullWidth variant="standard" margin="normal" label="Caja"
          value={siguiente?.caja ?? ""} slotProps={{ input: { readOnly: true } }}
          helperText="Se asigna automáticamente" />

        <TextField fullWidth variant="standard" margin="normal" label="Piezas"
          value={siguiente?.piezas ?? ""} slotProps={{ input: { readOnly: true } }}
          helperText="Se calcula según el pedido" />

        <Box sx={{ mt: 4 }}>
          <VistaEtiqueta etiqueta={vistaPrevia} />
        </Box>

        <Box sx={{ textAlign: "center", mt: 3 }}>
          <Button variant="contained" onClick={guardarEImprimir} disabled={!siguiente}>
            Guardar e imprimir
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default GenerarEtiqueta;
