import { Link, useLocation } from "react-router-dom";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import AccountBoxIcon from "@mui/icons-material/AccountBox";

const ANCHO_MENU = 260;

function MenuLateral() {
  const location = useLocation();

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
          <Typography variant="h6">Imprenta</Typography>
          <Typography variant="body2" color="text.secondary">
            Usuario Operador
          </Typography>
        </Box>
      </Box>

      <Divider />

      <List disablePadding>
        <ListItemButton component={Link} to="/" selected={location.pathname === "/"} divider>
          <ListItemText primary="Generar etiqueta" />
        </ListItemButton>

        <ListItemButton
          component={Link}
          to="/reimpresiones"
          selected={location.pathname === "/reimpresiones"}
          divider
        >
          <ListItemText primary="Reimpresiones" />
        </ListItemButton>
      </List>
    </Drawer>
  );
}

export default MenuLateral;
