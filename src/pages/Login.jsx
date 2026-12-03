import { useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import { api } from "../api";

function Login({ onLogin }) {
  const [numero, setNumero] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const entrar = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const { token, usuario } = await api("/auth/login", {
        method: "POST",
        body: { numero, password },
      });
      localStorage.setItem("token", token);
      localStorage.setItem("usuario", JSON.stringify(usuario));
      onLogin(usuario);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#f3f6fb" }}>
      <Paper component="form" onSubmit={entrar} sx={{ p: 4, width: 380 }}>
        <Typography variant="h5" sx={{ fontWeight: "bold", color: "primary.main" }}>
          Empresa BIC
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Control de etiquetas
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <TextField
          label="Número de empleado"
          type="number"
          fullWidth
          margin="normal"
          value={numero}
          onChange={(e) => setNumero(e.target.value)}
          required
        />
        <TextField
          label="Contraseña"
          type="password"
          fullWidth
          margin="normal"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
          Iniciar sesión
        </Button>
      </Paper>
    </Box>
  );
}

export default Login;
