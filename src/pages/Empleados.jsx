import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { DataGrid } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";

import { api } from "../api";

const turnos = ["Matutino", "Vespertino", "Nocturno"];
const empleadoVacio = { numero: "", nombre: "", apellido: "", turno: "Matutino", rol: "operador", password: "" };

function Empleados({ usuario }) {
  const [empleados, setEmpleados] = useState([]);
  const [formulario, setFormulario] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const [error, setError] = useState("");

  const cargar = () =>
    api("/empleados")
      .then(setEmpleados)
      .catch((err) => setError(err.message));

  useEffect(() => {
    cargar();
  }, []);

  const esNuevo = formulario && !formulario.id;

  const abrir = (empleado) => {
    setFormulario({ ...empleado, password: "" });
    setError("");
  };

  const cambiarCampo = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const guardar = async () => {
    const { numero, nombre, apellido, password } = formulario;
    if (!numero || !nombre || !apellido || (esNuevo && !password)) {
      setError("Llena todos los campos.");
      return;
    }

    try {
      if (esNuevo) {
        await api("/empleados", { method: "POST", body: formulario });
      } else {
        await api(`/empleados/${formulario.id}`, { method: "PUT", body: formulario });
      }
      setFormulario(null);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const eliminar = async () => {
    try {
      await api(`/empleados/${porEliminar.id}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError(err.message);
    }
    setPorEliminar(null);
  };

  const columnas = [
    { field: "numero", headerName: "Número", type: "number", width: 100 },
    { field: "nombre", headerName: "Nombre", flex: 1, minWidth: 130 },
    { field: "apellido", headerName: "Apellido", flex: 1, minWidth: 130 },
    { field: "turno", headerName: "Turno", width: 130 },
    { field: "rol", headerName: "Rol", width: 140 },
    {
      field: "accion", headerName: "Acción", width: 120, sortable: false, filterable: false,
      renderCell: (params) => (
        <>
          <Tooltip title="Editar">
            <IconButton color="primary" onClick={() => abrir(params.row)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          {params.row.id !== usuario.id && (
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
    <Box>
      <Typography variant="overline" sx={{ fontSize: 16 }}>Empleados</Typography>

      <Box sx={{ mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => abrir(empleadoVacio)}>
          Agregar empleado
        </Button>
      </Box>

      {error && !formulario && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box sx={{ height: 450, width: "100%" }}>
        <DataGrid
          rows={empleados}
          columns={columnas}
          showToolbar
          initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
          pageSizeOptions={[5, 10, 25]}
          disableRowSelectionOnClick
          localeText={esES.components.MuiDataGrid.defaultProps.localeText}
        />
      </Box>

      <Dialog open={formulario !== null} onClose={() => setFormulario(null)} fullWidth maxWidth="sm">
        <DialogTitle>{esNuevo ? "Agregar empleado" : "Editar empleado"}</DialogTitle>
        {formulario && (
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField label="Número de empleado" name="numero" type="number" value={formulario.numero} onChange={cambiarCampo} />
              <TextField label="Nombre" name="nombre" value={formulario.nombre} onChange={cambiarCampo} />
              <TextField label="Apellido" name="apellido" value={formulario.apellido} onChange={cambiarCampo} />
              <TextField select label="Turno" name="turno" value={formulario.turno} onChange={cambiarCampo}>
                {turnos.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
              <TextField select label="Rol" name="rol" value={formulario.rol} onChange={cambiarCampo}>
                <MenuItem value="operador">Operador</MenuItem>
                <MenuItem value="administrador">Administrador</MenuItem>
              </TextField>
              <TextField
                label="Contraseña" name="password" type="password"
                value={formulario.password} onChange={cambiarCampo}
                helperText={esNuevo ? "" : "Déjala vacía para no cambiarla"}
              />
            </Stack>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setFormulario(null)}>Cancelar</Button>
          <Button variant="contained" onClick={guardar}>Guardar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={porEliminar !== null} onClose={() => setPorEliminar(null)}>
        <DialogTitle>Eliminar empleado</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Seguro que quieres eliminar a {porEliminar?.nombre} {porEliminar?.apellido}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPorEliminar(null)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={eliminar}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Empleados;
