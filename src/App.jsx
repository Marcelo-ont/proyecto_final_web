import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Box from "@mui/material/Box";

import BarraSuperior from "./components/BarraSuperior";
import MenuLateral from "./components/MenuLateral";
import Login from "./pages/Login";
import GenerarEtiqueta from "./pages/GenerarEtiqueta";
import Reimpresiones from "./pages/Reimpresiones";
import Pedidos from "./pages/Pedidos";
import Empleados from "./pages/Empleados";
import Etiquetas from "./pages/Etiquetas";

function leerUsuarioGuardado() {
  const guardado = localStorage.getItem("usuario");
  return guardado ? JSON.parse(guardado) : null;
}

function App() {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);
  const [menuAbierto, setMenuAbierto] = useState(true);

  const salir = () => {
    localStorage.clear();
    setUsuario(null);
  };

  if (!usuario) {
    return <Login onLogin={setUsuario} />;
  }

  const esAdmin = usuario.rol === "administrador";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <BarraSuperior onMenuClick={() => setMenuAbierto(!menuAbierto)} />

      <Box sx={{ display: "flex", flexGrow: 1 }}>
        {menuAbierto && <MenuLateral usuario={usuario} onSalir={salir} />}

        <Box component="main" sx={{ flexGrow: 1, p: 3, minWidth: 0 }}>
          {esAdmin ? (
            <Routes>
              <Route path="/pedidos" element={<Pedidos />} />
              <Route path="/empleados" element={<Empleados usuario={usuario} />} />
              <Route path="/etiquetas" element={<Etiquetas />} />
              <Route path="*" element={<Navigate to="/pedidos" />} />
            </Routes>
          ) : (
            <Routes>
              <Route path="/" element={<GenerarEtiqueta />} />
              <Route path="/reimpresiones" element={<Reimpresiones usuario={usuario} />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default App;
