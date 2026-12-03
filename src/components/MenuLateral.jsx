import { Link, useLocation } from "react-router-dom";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import LogoutIcon from "@mui/icons-material/Logout";

const ANCHO_MENU = 260;

const linksPorRol = {
  operador: [
    { ruta: "/", texto: "Generar etiqueta" },
    { ruta: "/reimpresiones", texto: "Reimpresiones" },
  ],
  administrador: [
    { ruta: "/pedidos", texto: "Pedidos" },
    { ruta: "/empleados", texto: "Empleados" },
    { ruta: "/etiquetas", texto: "Etiquetas" },
  ],
};

function MenuLateral({ usuario, onSalir }) {
  const location = useLocation();
  const links = linksPorRol[usuario.rol];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: ANCHO_MENU,
        flexShrink: 0,
        "& .MuiDrawer-paper": { width: ANCHO_MENU, position: "relative" },
      }}
    >
      <Box sx={{ display: "flex", gap: 2, p: 2 }}>
        <AccountBoxIcon sx={{ fontSize: 48, color: "grey.700" }} />
        <Box>
          <Typography variant="h6">
            {usuario.nombre} {usuario.apellido}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Usuario {usuario.rol === "administrador" ? "Administrador" : "Operador"}
          </Typography>
        </Box>
      </Box>

      <Divider />

      <List disablePadding>
        {links.map((link) => (
          <ListItemButton
            key={link.ruta}
            component={Link}
            to={link.ruta}
            selected={location.pathname === link.ruta}
            divider
          >
            <ListItemText primary={link.texto} />
          </ListItemButton>
        ))}

        <ListItemButton onClick={onSalir}>
          <LogoutIcon sx={{ mr: 1, color: "grey.700" }} />
          <ListItemText primary="Cerrar sesión" />
        </ListItemButton>
      </List>
    </Drawer>
  );
}

export default MenuLateral;
