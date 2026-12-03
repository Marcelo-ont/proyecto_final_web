import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";

import VistaEtiqueta from "../components/VistaEtiqueta";
import { clientes, pedidos, productos } from "../data/datos";

const formVacio = { cliente: "", pedido: "", producto: "", caja: "", piezas: "" };

function GenerarEtiqueta({ etiquetas, setEtiquetas }) {
  const [form, setForm] = useState(formVacio);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const guardarEImprimir = () => {
    if (!form.cliente || !form.pedido || !form.producto || !form.caja || !form.piezas) {
      setError("Llena todos los campos.");
      return;
    }

    const nueva = {
      ...form,
      id: Date.now(),
      caja: Number(form.caja),
      piezas: Number(form.piezas),
      fecha: new Date().toLocaleString(),
    };

    setEtiquetas([...etiquetas, nueva]);
    window.print();
    setForm(formVacio);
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

        <TextField select fullWidth variant="standard" margin="normal"
          label="Cliente" name="cliente" value={form.cliente} onChange={handleChange}>
          {clientes.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>

        <TextField select fullWidth variant="standard" margin="normal"
          label="Pedido" name="pedido" value={form.pedido} onChange={handleChange}>
          {pedidos.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
        </TextField>

        <TextField select fullWidth variant="standard" margin="normal"
          label="Producto" name="producto" value={form.producto} onChange={handleChange}>
          {productos.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
        </TextField>

        <TextField fullWidth variant="standard" margin="normal" type="number"
          label="Caja" name="caja" value={form.caja} onChange={handleChange} />

        <TextField fullWidth variant="standard" margin="normal" type="number"
          label="Piezas" name="piezas" value={form.piezas} onChange={handleChange} />

        <Box sx={{ mt: 4 }}>
          <VistaEtiqueta etiqueta={form} />
        </Box>

        <Box sx={{ textAlign: "center", mt: 3 }}>
          <Button variant="contained" onClick={guardarEImprimir}>
            Guardar e imprimir
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default GenerarEtiqueta;
