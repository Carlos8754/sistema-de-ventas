import { useEffect, useState } from "react";
import api from "../services/api";

function GestionImagenes({ onImagenGuardada }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargarPendientes = async () => {
    setCargando(true);
    setError("");

    try {
      const respuesta = await api.get("/productos/pendientes-imagenes");
      setProductos(respuesta.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
        "No se pudieron cargar los productos pendientes."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPendientes();
  }, []);

  const guardarImagen = async (producto, imagen) => {
    setGuardando(producto.id_producto);
    setError("");
    setMensaje("");

    try {
      await api.put(`/productos/${producto.id_producto}/imagen`, {
        imagen_url: imagen.imagen_url,
        imagen_autor: imagen.autor,
        imagen_autor_url: imagen.autor_url,
        imagen_licencia: imagen.licencia,
        imagen_licencia_url: imagen.licencia_url,
      });

      setMensaje(`Imagen guardada para ${producto.nombre}.`);

      setProductos((actuales) =>
        actuales.filter(
          (item) => item.id_producto !== producto.id_producto
        )
      );

      if (onImagenGuardada) {
        await onImagenGuardada();
      }
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
        "No se pudo guardar la imagen."
      );
    } finally {
      setGuardando(null);
    }
  };

  return (
    <section style={{ padding: "25px" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <div>
          <h2 style={{ marginBottom: "5px" }}>Gestión de imágenes</h2>
          <p style={{ color: "#666", marginTop: 0 }}>
            Seleccioná una imagen adecuada para cada producto.
          </p>
        </div>

        <button
          onClick={cargarPendientes}
          disabled={cargando}
          style={estiloBoton}
        >
          {cargando ? "Cargando..." : "Actualizar lista"}
        </button>
      </div>

      {error && <p style={{ color: "#c0392b" }}>{error}</p>}
      {mensaje && <p style={{ color: "#218838" }}>{mensaje}</p>}

      {cargando ? (
        <p>Buscando productos e imágenes...</p>
      ) : productos.length === 0 ? (
        <p>No hay productos pendientes de imagen.</p>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
          marginTop: "20px"
        }}>
          {productos.map((producto) => {
            const imagenes = producto.imagenes || [];

            return (
              <article
                key={producto.id_producto}
                style={{
                  background: "#fff",
                  border: "1px solid #e5e5e5",
                  borderRadius: "12px",
                  padding: "16px"
                }}
              >
                <h3>{producto.nombre}</h3>
                <p style={{ color: "#777", fontSize: "13px" }}>
                  Código: {producto.codigo}
                </p>

                {imagenes.length === 0 ? (
                  <p>No se encontraron imágenes para este producto.</p>
                ) : (
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    gap: "12px"
                  }}>
                    {imagenes.map((imagen) => (
                      <div
                        key={imagen.id}
                        style={{
                          border: "1px solid #eee",
                          borderRadius: "9px",
                          padding: "8px",
                          minWidth: 0
                        }}
                      >
                        <img
                          src={imagen.miniatura || imagen.imagen_url}
                          alt={imagen.titulo || producto.nombre}
                          style={{
                            width: "100%",
                            height: "120px",
                            objectFit: "contain",
                            background: "#f7f7f7"
                          }}
                        />

                        <p style={{
                          fontSize: "12px",
                          overflowWrap: "anywhere"
                        }}>
                          {imagen.titulo || "Imagen sin título"}
                        </p>

                        <p style={{ fontSize: "11px", color: "#666" }}>
                          Autor: {imagen.autor || "No indicado"}
                        </p>

                        {imagen.pagina_original && (
                          <a
                            href={imagen.pagina_original}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: "12px" }}
                          >
                            Ver fuente original
                          </a>
                        )}

                        <button
                          onClick={() => guardarImagen(producto, imagen)}
                          disabled={guardando === producto.id_producto}
                          style={{
                            ...estiloBoton,
                            width: "100%",
                            marginTop: "10px"
                          }}
                        >
                          {guardando === producto.id_producto
                            ? "Guardando..."
                            : "Seleccionar"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

const estiloBoton = {
  background: "#292d50",
  color: "#fff",
  border: "none",
  borderRadius: "7px",
  padding: "10px 14px",
  cursor: "pointer"
};

export default GestionImagenes;