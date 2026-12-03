export async function api(ruta, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const respuesta = await fetch(`/api${ruta}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

  if (respuesta.status === 401 && ruta !== "/auth/login") {
    localStorage.clear();
    window.location.href = "/";
    return;
  }

  const datos = respuesta.status === 204 ? null : await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos?.error || "Error del servidor");
  }
  return datos;
}
