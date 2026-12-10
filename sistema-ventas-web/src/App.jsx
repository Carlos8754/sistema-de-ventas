import { useState, useEffect } from "react";
import api from "./services/api";
import {
  obtenerProductos,
  obtenerCategorias,
  crearProducto,
  actualizarProducto,
} from "./services/productosService";
import {
  obtenerCarrito,
  agregarAlCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
} from "./services/carritoService";
import GestionImagenes from "./components/GestionImagenes";
import "./App.css";

const emptyForm = {
  codigo: "",
  nombre: "",
  id_categoria: "",
  precio: "",
  stock: "",
  imagen_url: "",
};

function App() {
  // AUTENTICACIÓN
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [modoAuth, setModoAuth] = useState("login"); // login | registro
  const [regNombre, setRegNombre] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regMensaje, setRegMensaje] = useState("");

  // PRODUCTOS
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loadingProductos, setLoadingProductos] = useState(false);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todos");

  // CARRITO (cliente)
  const [carrito, setCarrito] = useState(null);
  const [loadingCarrito, setLoadingCarrito] = useState(false);
  const [panelAbierto, setPanelAbierto] = useState(false);

  // ADMIN
  const [vistaAdmin, setVistaAdmin] = useState("productos"); // productos | imagenes
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [guardandoProducto, setGuardandoProducto] = useState(false);

  const [mensaje, setMensaje] = useState("");

  const esAdmin = !!user?.roles?.includes("admin");

  // ==================================
  // SESIÓN PERSISTIDA
  // ==================================
  useEffect(() => {
    const token = sessionStorage.getItem("access_token");
    if (!token) return;
    (async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data.data);
      } catch {
        sessionStorage.removeItem("access_token");
      }
    })();
  }, []);

  // ==================================
  // INICIAR SESIÓN
  // ==================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await api.post("/auth/login", { email, password });
      const { access_token, user: loggedUser } = response.data.data;
      sessionStorage.setItem("access_token", access_token);
      setUser(loggedUser);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "No se pudo iniciar sesión. Verificá tus datos."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================
  // REGISTRO (siempre rol customer)
  // ==================================
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setRegMensaje("");

    const nombre = regNombre.trim();
    const correo = regEmail.trim();
    const pass = regPassword;
    const confirm = regConfirmPassword;

    if (!nombre) {
      setError("El nombre es obligatorio.");
      return;
    }
    if (pass.length < 12) {
      setError("La contraseña debe tener al menos 12 caracteres.");
      return;
    }
    if (pass !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    const partes = nombre.split(/\s+/).filter(Boolean);
    const first_name = partes[0] || nombre;
    const last_name = partes.slice(1).join(" ") || partes[0] || nombre;

    setLoading(true);
    try {
      await api.post("/auth/register", {
        first_name,
        last_name,
        email: correo,
        password: pass,
      });
      setRegMensaje("Cuenta creada correctamente. Ya podés iniciar sesión.");
      setModoAuth("login");
      setEmail(correo);
      setPassword("");
      setRegNombre("");
      setRegEmail("");
      setRegPassword("");
      setRegConfirmPassword("");
    } catch (err) {
      const msg = err.response?.data?.error?.message;
      const detalles = err.response?.data?.error?.details;
      if (Array.isArray(detalles) && detalles.length > 0) {
        setError(detalles.map((d) => d.message).join(". "));
      } else {
        setError(msg || "No se pudo crear la cuenta. Intentá de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  // ==================================
  // CARGAR DATOS
  // ==================================
  const cargarProductos = async () => {
    setLoadingProductos(true);
    try {
      const response = await obtenerProductos();
      setProductos(response.data || []);
    } catch {
      setError("No se pudieron cargar los productos.");
    } finally {
      setLoadingProductos(false);
    }
  };

  const cargarCategorias = async () => {
    try {
      const response = await obtenerCategorias();
      setCategorias(response.data || []);
    } catch {
      // no bloqueante
    }
  };

  const cargarCarrito = async () => {
    setLoadingCarrito(true);
    try {
      const response = await obtenerCarrito();
      setCarrito(response.data || null);
    } catch (err) {
      setError(
        err.response?.data?.error?.message || "No se pudo cargar el carrito."
      );
    } finally {
      setLoadingCarrito(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    cargarProductos();
    cargarCategorias();
    if (!user.roles?.includes("admin")) {
      cargarCarrito();
    }
  }, [user]);

  // ==================================
  // CARRITO (CLIENTE)
  // ==================================
  const handleAgregarCarrito = async (idProducto) => {
    setError("");
    setMensaje("");
    try {
      await agregarAlCarrito(idProducto, 1);
      await cargarCarrito();
      setMensaje("Producto agregado al carrito.");
      setPanelAbierto(true);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "No se pudo agregar el producto."
      );
    }
  };

  const handleActualizarCantidad = async (idProducto, cantidad) => {
    if (cantidad < 1) return;
    setError("");
    setMensaje("");
    try {
      await actualizarCantidad(idProducto, cantidad);
      await cargarCarrito();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "No se pudo actualizar la cantidad."
      );
    }
  };

  const handleEliminar = async (idProducto) => {
    setError("");
    setMensaje("");
    try {
      await eliminarDelCarrito(idProducto);
      await cargarCarrito();
      setMensaje("Producto eliminado del carrito.");
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "No se pudo eliminar el producto."
      );
    }
  };

  // ==================================
  // ADMIN: CREAR / EDITAR PRODUCTO
  // ==================================
  const abrirNuevoProducto = () => {
    setEditandoId(null);
    setForm(emptyForm);
    setMostrarForm(true);
    setMensaje("");
    setError("");
  };

  const abrirEditarProducto = (producto) => {
    setEditandoId(producto.id_producto);
    setForm({
      codigo: producto.codigo || "",
      nombre: producto.nombre || "",
      id_categoria: producto.id_categoria ?? "",
      precio: producto.precio ?? "",
      stock: producto.stock ?? "",
      imagen_url: producto.imagen_url || "",
    });
    setMostrarForm(true);
    setMensaje("");
    setError("");
  };

  const cerrarForm = () => {
    setMostrarForm(false);
    setEditandoId(null);
    setForm(emptyForm);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGuardarProducto = async (e) => {
    e.preventDefault();
    setGuardandoProducto(true);
    setError("");
    setMensaje("");
    const payload = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      id_categoria: Number(form.id_categoria),
      precio: Number(form.precio),
      stock: Number(form.stock),
      imagen_url: form.imagen_url.trim() || null,
    };
    try {
      if (editandoId) {
        await actualizarProducto(editandoId, payload);
        setMensaje("Producto actualizado correctamente.");
      } else {
        await crearProducto(payload);
        setMensaje("Producto creado correctamente.");
      }
      await cargarProductos();
      cerrarForm();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "No se pudo guardar el producto."
      );
    } finally {
      setGuardandoProducto(false);
    }
  };

  // ==================================
  // CERRAR SESIÓN
  // ==================================
  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    setUser(null);
    setProductos([]);
    setCarrito(null);
    setPanelAbierto(false);
    setEmail("");
    setPassword("");
    setError("");
    setMensaje("");
    setMostrarForm(false);
    setEditandoId(null);
    setVistaAdmin("productos");
  };

  // ==================================
  // DERIVADOS
  // ==================================
  const categoriasFiltro = [
    "Todos",
    ...new Set(
      productos.map((p) => p.categorias?.nombre).filter(Boolean)
    ),
  ];

  const productosFiltrados =
    categoriaSeleccionada === "Todos"
      ? productos
      : productos.filter(
          (p) => p.categorias?.nombre === categoriaSeleccionada
        );

  const detalles = carrito?.detalle_carrito || [];
  const cantidadTotal = detalles.reduce((t, item) => t + item.cantidad, 0);
  const totalCompra = detalles.reduce(
    (t, item) => t + Number(item.productos.precio) * item.cantidad,
    0
  );

  const nombreMostrar = user?.first_name || user?.email || "Usuario";

  // ==================================
  // LOGIN / REGISTRO
  // ==================================
  if (!user) {
    const cambiarModo = (modo) => {
      setModoAuth(modo);
      setError("");
      setRegMensaje("");
    };

    return (
      <main className="login-container">
        <div className="login-card">
          <h1>Tienda</h1>
          <p>{modoAuth === "login" ? "Ingresá a tu cuenta" : "Creá tu cuenta"}</p>

          {modoAuth === "login" ? (
            <form onSubmit={handleLogin}>
              <label>Correo electrónico</label>
              <input
                type="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Contraseña</label>
              <input
                type="password"
                placeholder="Tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && <p className="error-message">{error}</p>}
              {regMensaje && <p style={{ color: "#218838", fontSize: "14px", marginTop: "5px" }}>{regMensaje}</p>}

              <button type="submit" disabled={loading}>
                {loading ? "Ingresando..." : "Iniciar sesión"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <label>Nombre completo</label>
              <input
                type="text"
                placeholder="Tu nombre"
                value={regNombre}
                onChange={(e) => setRegNombre(e.target.value)}
                required
              />

              <label>Correo electrónico</label>
              <input
                type="email"
                placeholder="correo@ejemplo.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />

              <label>Contraseña</label>
              <input
                type="password"
                placeholder="Mínimo 12 caracteres"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
                minLength={12}
              />

              <label>Confirmar contraseña</label>
              <input
                type="password"
                placeholder="Repetí tu contraseña"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                required
                minLength={12}
              />

              {error && <p className="error-message">{error}</p>}

              <button type="submit" disabled={loading}>
                {loading ? "Creando cuenta..." : "Crear cuenta"}
              </button>
            </form>
          )}

          <p style={{ marginTop: "16px", fontSize: "14px", color: "#555", textAlign: "center" }}>
            {modoAuth === "login" ? (
              <>
                ¿No tenés cuenta?{" "}
                <button
                  type="button"
                  onClick={() => cambiarModo("registro")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#4f46e5",
                    fontWeight: "bold",
                    cursor: "pointer",
                    padding: 0,
                    textDecoration: "underline",
                    width: "auto",
                    marginTop: 0,
                  }}
                >
                  Crear cuenta
                </button>
              </>
            ) : (
              <>
                ¿Ya tenés cuenta?{" "}
                <button
                  type="button"
                  onClick={() => cambiarModo("login")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#4f46e5",
                    fontWeight: "bold",
                    cursor: "pointer",
                    padding: 0,
                    textDecoration: "underline",
                    width: "auto",
                    marginTop: 0,
                  }}
                >
                  Iniciar sesión
                </button>
              </>
            )}
          </p>
        </div>
      </main>
    );
  }

  // ==================================
  // PANTALLA PRINCIPAL
  // ==================================
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f6fa",
        fontFamily: "Arial, sans-serif",
        color: "#222",
      }}
    >
      {/* ENCABEZADO */}
      <header
        style={{
          background: "#ffffff",
          padding: "18px 30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          position: "sticky",
          top: 0,
          zIndex: 10,
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "25px" }}>Tienda</h1>
          <span style={{ fontSize: "12px", color: "#666" }}>
            {esAdmin ? "Panel de administración" : "Catálogo"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "15px", flexWrap: "wrap" }}>
          <span>
            Hola, {nombreMostrar}
            {esAdmin && (
              <span
                style={{
                  marginLeft: "8px",
                  background: "#eef",
                  color: "#292d50",
                  padding: "3px 8px",
                  borderRadius: "10px",
                  fontSize: "12px",
                  fontWeight: "bold",
                }}
              >
                Admin
              </span>
            )}
          </span>

          {!esAdmin && (
            <button
              onClick={() => setPanelAbierto(!panelAbierto)}
              style={btnPrimario}
            >
              Carrito ({cantidadTotal})
            </button>
          )}

          <button onClick={handleLogout} style={btnPeligro}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <main
        style={{
          padding: "30px",
          paddingRight: !esAdmin && panelAbierto ? "410px" : "30px",
          transition: "padding 0.25s",
        }}
      >
        {error && <p style={{ color: "#c0392b" }}>{error}</p>}
        {mensaje && <p style={{ color: "#218838" }}>{mensaje}</p>}

        {/* ================= ADMIN ================= */}
        {esAdmin ? (
          <>
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
              <button
                onClick={() => setVistaAdmin("productos")}
                style={vistaAdmin === "productos" ? btnPrimario : btnSecundario}
              >
                Productos
              </button>
              <button
                onClick={() => setVistaAdmin("imagenes")}
                style={vistaAdmin === "imagenes" ? btnPrimario : btnSecundario}
              >
                Imágenes pendientes
              </button>
            </div>

            {vistaAdmin === "imagenes" ? (
              <GestionImagenes onImagenGuardada={cargarProductos} />
            ) : (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <h2 style={{ margin: 0 }}>Gestión de productos</h2>
                  <button onClick={abrirNuevoProducto} style={btnPrimario}>
                    + Agregar producto
                  </button>
                </div>

                {/* FORMULARIO AGREGAR/EDITAR */}
                {mostrarForm && (
                  <section
                    style={{
                      background: "#fff",
                      border: "1px solid #e5e5e5",
                      borderRadius: "12px",
                      padding: "20px",
                      marginBottom: "24px",
                      maxWidth: "720px",
                    }}
                  >
                    <h3 style={{ marginTop: 0 }}>
                      {editandoId ? "Editar producto" : "Nuevo producto"}
                    </h3>
                    <form onSubmit={handleGuardarProducto}>
                      <div style={gridForm}>
                        <label style={labelForm}>
                          Código
                          <input
                            name="codigo"
                            value={form.codigo}
                            onChange={handleFormChange}
                            required
                            style={inputForm}
                            placeholder="Ej. P001"
                          />
                        </label>
                        <label style={labelForm}>
                          Nombre
                          <input
                            name="nombre"
                            value={form.nombre}
                            onChange={handleFormChange}
                            required
                            style={inputForm}
                            placeholder="Nombre del producto"
                          />
                        </label>
                        <label style={labelForm}>
                          Categoría
                          <select
                            name="id_categoria"
                            value={form.id_categoria}
                            onChange={handleFormChange}
                            required
                            style={inputForm}
                          >
                            <option value="">Selecciona una categoría</option>
                            {categorias.map((c) => (
                              <option key={c.id_categoria} value={c.id_categoria}>
                                {c.nombre}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label style={labelForm}>
                          Precio (L.)
                          <input
                            name="precio"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.precio}
                            onChange={handleFormChange}
                            required
                            style={inputForm}
                          />
                        </label>
                        <label style={labelForm}>
                          Stock
                          <input
                            name="stock"
                            type="number"
                            min="0"
                            step="1"
                            value={form.stock}
                            onChange={handleFormChange}
                            required
                            style={inputForm}
                          />
                        </label>
                        <label style={{ ...labelForm, gridColumn: "1 / -1" }}>
                          URL de imagen (https://...)
                          <input
                            name="imagen_url"
                            type="url"
                            value={form.imagen_url}
                            onChange={handleFormChange}
                            style={inputForm}
                            placeholder="https://ejemplo.com/imagen.jpg"
                          />
                        </label>
                      </div>

                      {form.imagen_url && (
                        <div style={{ marginBottom: "14px" }}>
                          <p style={{ margin: "0 0 6px", fontSize: "13px", color: "#555" }}>
                            Vista previa:
                          </p>
                          <img
                            src={form.imagen_url}
                            alt="Vista previa"
                            style={{
                              width: "140px",
                              height: "140px",
                              objectFit: "contain",
                              background: "#f7f7f7",
                              borderRadius: "8px",
                              border: "1px solid #eee",
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      )}

                      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        <button type="submit" disabled={guardandoProducto} style={btnPrimario}>
                          {guardandoProducto
                            ? "Guardando..."
                            : editandoId
                            ? "Guardar cambios"
                            : "Crear producto"}
                        </button>
                        <button type="button" onClick={cerrarForm} style={btnSecundario}>
                          Cancelar
                        </button>
                      </div>
                    </form>
                  </section>
                )}

                {loadingProductos ? (
                  <p>Cargando productos...</p>
                ) : productos.length === 0 ? (
                  <p>No hay productos registrados.</p>
                ) : (
                  <div style={{ overflowX: "auto", background: "#fff", borderRadius: "12px", border: "1px solid #e5e5e5" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "760px" }}>
                      <thead>
                        <tr style={{ background: "#fafafa", textAlign: "left" }}>
                          <th style={th}>Imagen</th>
                          <th style={th}>Código</th>
                          <th style={th}>Nombre</th>
                          <th style={th}>Categoría</th>
                          <th style={th}>Precio</th>
                          <th style={th}>Stock</th>
                          <th style={th}>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {productos.map((p) => (
                          <tr key={p.id_producto} style={{ borderTop: "1px solid #eee" }}>
                            <td style={td}>
                              {p.imagen_url ? (
                                <img
                                  src={p.imagen_url}
                                  alt={p.nombre}
                                  style={{ width: "56px", height: "56px", objectFit: "contain", background: "#f7f7f7", borderRadius: "6px" }}
                                />
                              ) : (
                                <div style={{ width: "56px", height: "56px", background: "#f0f0f0", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", color: "#999", fontSize: "11px" }}>
                                  Sin img
                                </div>
                              )}
                            </td>
                            <td style={td}>{p.codigo}</td>
                            <td style={td}>{p.nombre}</td>
                            <td style={td}>{p.categorias?.nombre || "-"}</td>
                            <td style={td}>L. {Number(p.precio).toFixed(2)}</td>
                            <td style={td}>{p.stock}</td>
                            <td style={td}>
                              <button onClick={() => abrirEditarProducto(p)} style={btnSecundario}>
                                Editar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          /* ================= CLIENTE ================= */
          <>
            <h2>Productos disponibles</h2>

            <div
              style={{
                display: "flex",
                gap: "10px",
                overflowX: "auto",
                padding: "15px 0 20px",
                marginBottom: "10px",
              }}
            >
              {categoriasFiltro.map((categoria) => (
                <button
                  key={categoria}
                  onClick={() => setCategoriaSeleccionada(categoria)}
                  style={{
                    padding: "11px 18px",
                    border: "none",
                    borderRadius: "20px",
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                    background:
                      categoriaSeleccionada === categoria ? "#292d50" : "#ffffff",
                    color: categoriaSeleccionada === categoria ? "#ffffff" : "#333",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
                  }}
                >
                  {categoria}
                </button>
              ))}
            </div>

            {loadingProductos ? (
              <p>Cargando productos...</p>
            ) : productosFiltrados.length === 0 ? (
              <p>No hay productos registrados.</p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
                  gap: "20px",
                }}
              >
                {productosFiltrados.map((producto) => (
                  <article
                    key={producto.id_producto}
                    style={{
                      background: "#ffffff",
                      borderRadius: "14px",
                      overflow: "hidden",
                      border: "1px solid #e8e8ee",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                    }}
                  >
                    <div
                      style={{
                        height: "180px",
                        background: "#f8f8fb",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "12px",
                      }}
                    >
                      {producto.imagen_url ? (
                        <img
                          src={producto.imagen_url}
                          alt={producto.nombre}
                          style={{ width: "100%", height: "100%", objectFit: "contain" }}
                        />
                      ) : (
                        <div style={{ color: "#999", fontSize: "14px", textAlign: "center" }}>
                          <div style={{ fontSize: "40px", marginBottom: "6px" }}>📦</div>
                          Sin imagen
                        </div>
                      )}
                    </div>

                    <div style={{ padding: "16px" }}>
                      <p style={{ color: "#777", fontSize: "12px", margin: "0 0 7px" }}>
                        {producto.categorias?.nombre || "Sin categoría"}
                      </p>

                      <h3 style={{ fontSize: "17px", minHeight: "42px", margin: "0 0 10px" }}>
                        {producto.nombre}
                      </h3>

                      <p
                        style={{
                          fontSize: "21px",
                          fontWeight: "bold",
                          color: "#292d50",
                          margin: "10px 0",
                        }}
                      >
                        L. {Number(producto.precio).toFixed(2)}
                      </p>

                      <p
                        style={{
                          fontSize: "13px",
                          color: producto.stock > 0 ? "#218838" : "#c0392b",
                        }}
                      >
                        {producto.stock > 0
                          ? `${producto.stock} unidades disponibles`
                          : "Agotado"}
                      </p>

                      <button
                        onClick={() => handleAgregarCarrito(producto.id_producto)}
                        disabled={producto.stock <= 0}
                        style={{
                          width: "100%",
                          padding: "12px",
                          background: producto.stock > 0 ? "#292d50" : "#999",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          cursor: producto.stock > 0 ? "pointer" : "not-allowed",
                          fontWeight: "bold",
                        }}
                      >
                        {producto.stock > 0 ? "Agregar al carrito" : "Agotado"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* PANEL CARRITO (solo cliente) */}
      {!esAdmin && panelAbierto && (
        <>
          <div
            onClick={() => setPanelAbierto(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.25)",
              zIndex: 20,
            }}
          />

          <aside
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              width: "380px",
              maxWidth: "90vw",
              height: "100vh",
              background: "#fff",
              zIndex: 21,
              boxShadow: "-4px 0 15px rgba(0,0,0,0.15)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                padding: "22px",
                borderBottom: "1px solid #eee",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h2 style={{ margin: 0 }}>Mi carrito ({cantidadTotal})</h2>
              <button
                onClick={() => setPanelAbierto(false)}
                style={{
                  border: "none",
                  background: "transparent",
                  fontSize: "25px",
                  cursor: "pointer",
                }}
                aria-label="Cerrar carrito"
              >
                ×
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
              {loadingCarrito ? (
                <p>Cargando carrito...</p>
              ) : detalles.length === 0 ? (
                <p>Tu carrito está vacío.</p>
              ) : (
                detalles.map((item) => {
                  const producto = item.productos;
                  const subtotal = Number(producto.precio) * item.cantidad;
                  return (
                    <div
                      key={item.id_detalle_carrito}
                      style={{
                        borderBottom: "1px solid #eee",
                        paddingBottom: "18px",
                        marginBottom: "18px",
                      }}
                    >
                      <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                        {producto.imagen_url && (
                          <img
                            src={producto.imagen_url}
                            alt={producto.nombre}
                            style={{ width: "56px", height: "56px", objectFit: "contain", background: "#f7f7f7", borderRadius: "6px" }}
                          />
                        )}
                        <div style={{ flex: 1 }}>
                          <h3 style={{ margin: "0 0 8px", fontSize: "16px" }}>{producto.nombre}</h3>
                          <p style={{ margin: "5px 0" }}>Precio: L. {Number(producto.precio).toFixed(2)}</p>
                          <p style={{ margin: "5px 0" }}>Subtotal: L. {subtotal.toFixed(2)}</p>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "12px" }}>
                        <button
                          onClick={() => handleActualizarCantidad(producto.id_producto, item.cantidad - 1)}
                          disabled={item.cantidad <= 1}
                        >
                          -
                        </button>
                        <strong>{item.cantidad}</strong>
                        <button
                          onClick={() => handleActualizarCantidad(producto.id_producto, item.cantidad + 1)}
                          disabled={item.cantidad >= producto.stock}
                        >
                          +
                        </button>
                        <button
                          onClick={() => handleEliminar(producto.id_producto)}
                          style={{
                            marginLeft: "auto",
                            background: "#e74c3c",
                            color: "#fff",
                            border: "none",
                            borderRadius: "5px",
                            padding: "7px 10px",
                            cursor: "pointer",
                          }}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div style={{ borderTop: "1px solid #eee", padding: "22px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "19px",
                  fontWeight: "bold",
                  marginBottom: "15px",
                }}
              >
                <span>Total:</span>
                <span>L. {totalCompra.toFixed(2)}</span>
              </div>

              <button
                onClick={() => setPanelAbierto(false)}
                style={{ ...btnPrimario, width: "100%", padding: "13px" }}
              >
                Seguir comprando
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}

const btnPrimario = {
  padding: "11px 17px",
  background: "#292d50",
  color: "#fff",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer",
  fontWeight: "bold",
};

const btnSecundario = {
  padding: "10px 14px",
  background: "#ffffff",
  color: "#292d50",
  border: "1px solid #cfd2e6",
  borderRadius: "7px",
  cursor: "pointer",
  fontWeight: "bold",
};

const btnPeligro = {
  padding: "11px 17px",
  background: "#e74c3c",
  color: "#fff",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer",
};

const th = { padding: "12px 10px", fontSize: "14px", color: "#444" };
const td = { padding: "12px 10px", fontSize: "14px", verticalAlign: "middle" };

const gridForm = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "12px",
  marginBottom: "14px",
};

const labelForm = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  fontSize: "14px",
  fontWeight: "bold",
  color: "#333",
};

const inputForm = {
  padding: "10px",
  border: "1px solid #d1d5db",
  borderRadius: "7px",
  fontSize: "14px",
  fontWeight: "normal",
};

export default App;
