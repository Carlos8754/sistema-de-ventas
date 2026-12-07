
import { useState, useEffect } from "react";
import api from "./services/api";
import {
  obtenerProductos,
} from "./services/productosService";

import {
  obtenerCarrito,
  agregarAlCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
} from "./services/carritoService";

import "./App.css";

function App() {
  // AUTENTICACIÓN
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  // PRODUCTOS
  const [productos, setProductos] = useState([]);
  const [loadingProductos, setLoadingProductos] = useState(false);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todos");


  // CARRITO
  const [carrito, setCarrito] = useState(null);
  const [loadingCarrito, setLoadingCarrito] = useState(false);
  const [panelAbierto, setPanelAbierto] = useState(false);

  const [mensaje, setMensaje] = useState("");

  // ==================================
  // INICIAR SESIÓN
  // ==================================
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { access_token, user } = response.data.data;

      sessionStorage.setItem("access_token", access_token);
      setUser(user);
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
  // CARGAR PRODUCTOS
  // ==================================
  const cargarProductos = async () => {
    setLoadingProductos(true);

    try {
      const response = await obtenerProductos();
      setProductos(response.data || []);
    } catch (err) {
      setError("No se pudieron cargar los productos.");
    } finally {
      setLoadingProductos(false);
    }
  };

  // ==================================
  // CARGAR CARRITO
  // ==================================
  const cargarCarrito = async () => {
    setLoadingCarrito(true);

    try {
      const response = await obtenerCarrito();
      setCarrito(response.data || null);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
        "No se pudo cargar el carrito."
      );
    } finally {
      setLoadingCarrito(false);
    }
  };

  useEffect(() => {
    if (user) {
      cargarProductos();
      cargarCarrito();
    }
  }, [user]);

  // ==================================
  // AGREGAR PRODUCTO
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

  // ==================================
  // ACTUALIZAR CANTIDAD
  // ==================================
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

  // ==================================
  // ELIMINAR PRODUCTO
  // ==================================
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
  };


  const categorias = [
  "Todos",
  ...new Set(
    productos
      .map((producto) => producto.categorias?.nombre)
      .filter(Boolean)
  ),
];

const productosFiltrados =
  categoriaSeleccionada === "Todos"
    ? productos
    : productos.filter(
        (producto) =>
          producto.categorias?.nombre === categoriaSeleccionada
      );

  // ==================================
  // DATOS DEL CARRITO
  // ==================================
  const detalles = carrito?.detalle_carrito || [];

  const cantidadTotal = detalles.reduce(
    (total, item) => total + item.cantidad,
    0
  );

  const totalCompra = detalles.reduce(
    (total, item) =>
      total +
      Number(item.productos.precio) * item.cantidad,
    0
  );

  // ==================================
  // PANTALLA DE LOGIN
  // ==================================
  if (!user) {
    return (
      <main className="login-container">
        <div className="login-card">
          <h1>Tienda</h1>
          <p>Ingresá a tu cuenta</p>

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

            {error && (
              <p className="error-message">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // ==================================
  // PANTALLA PRINCIPAL
  // ==================================
  return (
    <div style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      fontFamily: "Arial, sans-serif",
      color: "#222"
    }}>

      {/* ENCABEZADO */}
      <header style={{
        background: "#ffffff",
        padding: "18px 30px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        position: "sticky",
        top: 0,
        zIndex: 10
      }}>
        <h1 style={{ margin: 0, fontSize: "25px" }}>
          Tienda
        </h1>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "15px"
        }}>
          <span>
            Hola, {user.first_name}
          </span>

          <button
            onClick={() => setPanelAbierto(!panelAbierto)}
            style={{
              padding: "11px 17px",
              background: "#292d50",
              color: "#fff",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer"
            }}
          >
            Carrito ({cantidadTotal})
          </button>

          <button
            onClick={handleLogout}
            style={{
              padding: "11px 17px",
              background: "#e74c3c",
              color: "#fff",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer"
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* CONTENIDO */}
      <main style={{
        padding: "30px",
        paddingRight: panelAbierto ? "410px" : "30px",
        transition: "padding 0.25s"
      }}>

        <h2>Productos disponibles</h2>

        <div style={{
  display: "flex",
  gap: "10px",
  overflowX: "auto",
  padding: "15px 0 20px",
  marginBottom: "10px"
}}>
  {categorias.map((categoria) => (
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
          categoriaSeleccionada === categoria
            ? "#292d50"
            : "#ffffff",
        color:
          categoriaSeleccionada === categoria
            ? "#ffffff"
            : "#333",
        boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
      }}
    >
      {categoria}
    </button>
  ))}
</div>

        {error && (
          <p style={{ color: "#c0392b" }}>{error}</p>
        )}

        {mensaje && (
          <p style={{ color: "#218838" }}>{mensaje}</p>
        )}

        {loadingProductos ? (
          <p>Cargando productos...</p>
        ) : productosFiltrados.length === 0 ? (
          <p>No hay productos registrados.</p>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
            gap: "20px"
          }}>
            
{productosFiltrados.map((producto) => (
  <article
    key={producto.id_producto}
    style={{
      background: "#ffffff",
      borderRadius: "14px",
      overflow: "hidden",
      border: "1px solid #e8e8ee",
      boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
      transition: "transform 0.2s, box-shadow 0.2s"
    }}
  >
    <div style={{
  height: "180px",
  background: "#f8f8fb",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "12px"
}}>
  {producto.imagen_url ? (
    <img
      src={producto.imagen_url}
      alt={producto.nombre}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain"
      }}
    />
  ) : (
    <span style={{ fontSize: "55px" }}>🛍️</span>
  )}
</div>

    <div style={{ padding: "16px" }}>
      <p style={{
        color: "#777",
        fontSize: "12px",
        margin: "0 0 7px"
      }}>
        {producto.categorias?.nombre || "Sin categoría"}
      </p>

      <h3 style={{
        fontSize: "17px",
        minHeight: "42px",
        margin: "0 0 10px"
      }}>
        {producto.nombre}
      </h3>

      <p style={{
        fontSize: "21px",
        fontWeight: "bold",
        color: "#292d50",
        margin: "10px 0"
      }}>
        L. {Number(producto.precio).toFixed(2)}
      </p>

      <p style={{
        fontSize: "13px",
        color: producto.stock > 0 ? "#218838" : "#c0392b"
      }}>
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
          fontWeight: "bold"
        }}
      >
        {producto.stock > 0
          ? "Agregar al carrito"
          : "Agotado"}
      </button>
    </div>
  </article>

            ))}
          </div>
        )}
      </main>

      {/* PANEL LATERAL DEL CARRITO */}
      {panelAbierto && (
        <>
          <div
            onClick={() => setPanelAbierto(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.25)",
              zIndex: 20
            }}
          />

          <aside style={{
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
            flexDirection: "column"
          }}>

            {/* CABECERA DEL CARRITO */}
            <div style={{
              padding: "22px",
              borderBottom: "1px solid #eee",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <h2 style={{ margin: 0 }}>
                Mi carrito ({cantidadTotal})
              </h2>

              <button
                onClick={() => setPanelAbierto(false)}
                style={{
                  border: "none",
                  background: "transparent",
                  fontSize: "25px",
                  cursor: "pointer"
                }}
                aria-label="Cerrar carrito"
              >
                ×
              </button>
            </div>

            {/* PRODUCTOS DEL CARRITO */}
            <div style={{
              flex: 1,
              overflowY: "auto",
              padding: "20px"
            }}>

              {loadingCarrito ? (
                <p>Cargando carrito...</p>
              ) : detalles.length === 0 ? (
                <p>Tu carrito está vacío.</p>
              ) : (
                detalles.map((item) => {
                  const producto = item.productos;
                  const subtotal =
                    Number(producto.precio) * item.cantidad;

                  return (
                    <div
                      key={item.id_detalle_carrito}
                      style={{
                        borderBottom: "1px solid #eee",
                        paddingBottom: "18px",
                        marginBottom: "18px"
                      }}
                    >
                      <h3 style={{ margin: "0 0 8px" }}>
                        {producto.nombre}
                      </h3>

                      <p style={{ margin: "5px 0" }}>
                        Precio: L. {Number(producto.precio).toFixed(2)}
                      </p>

                      <p style={{ margin: "5px 0" }}>
                        Subtotal: L. {subtotal.toFixed(2)}
                      </p>

                      {/* CONTROLES DE CANTIDAD */}
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        marginTop: "12px"
                      }}>
                        <button
                          onClick={() =>
                            handleActualizarCantidad(
                              producto.id_producto,
                              item.cantidad - 1
                            )
                          }
                          disabled={item.cantidad <= 1}
                        >
                          −
                        </button>

                        <strong>{item.cantidad}</strong>

                        <button
                          onClick={() =>
                            handleActualizarCantidad(
                              producto.id_producto,
                              item.cantidad + 1
                            )
                          }
                          disabled={item.cantidad >= producto.stock}
                        >
                          +
                        </button>

                        <button
                          onClick={() =>
                            handleEliminar(producto.id_producto)
                          }
                          style={{
                            marginLeft: "auto",
                            background: "#e74c3c",
                            color: "#fff",
                            border: "none",
                            borderRadius: "5px",
                            padding: "7px 10px",
                            cursor: "pointer"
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

            {/* TOTAL */}
            <div style={{
              borderTop: "1px solid #eee",
              padding: "22px"
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "19px",
                fontWeight: "bold",
                marginBottom: "15px"
              }}>
                <span>Total:</span>
                <span>
                  L. {totalCompra.toFixed(2)}
                </span>
              </div>

              <button
                onClick={() => setPanelAbierto(false)}
                style={{
                  width: "100%",
                  padding: "13px",
                  background: "#292d50",
                  color: "#fff",
                  border: "none",
                  borderRadius: "7px",
                  cursor: "pointer"
                }}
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

export default App;
