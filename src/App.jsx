import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Box from "@mui/material/Box";

import BarraSuperior from "./components/BarraSuperior";
import MenuLateral from "./components/MenuLateral";
import GenerarEtiqueta from "./pages/GenerarEtiqueta";
import Reimpresiones from "./pages/Reimpresiones";
import { etiquetasIniciales } from "./data/datos";

function App() {
  const [etiquetas, setEtiquetas] = useState(etiquetasIniciales);

  const [menuAbierto, setMenuAbierto] = useState(true);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <BarraSuperior onMenuClick={() => setMenuAbierto(!menuAbierto)} />

      <Box sx={{ display: "flex", flexGrow: 1 }}>
        {menuAbierto && <MenuLateral />}

        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
          <Routes>
            <Route
              path="/"
              element={<GenerarEtiqueta etiquetas={etiquetas} setEtiquetas={setEtiquetas} />}
            />
            <Route
              path="/reimpresiones"
              element={<Reimpresiones etiquetas={etiquetas} setEtiquetas={setEtiquetas} />}
            />
          </Routes>
        </Box>
      </Box>
    </Box>
  );
}

export default App;
