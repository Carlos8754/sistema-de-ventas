
interface OpenverseImage {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  creator: string;
  creator_url: string;
  license: string;
  license_url: string;
  foreign_landing_url: string;
}

interface OpenverseResponse {
  results: OpenverseImage[];
  result_count: number;
}

export const buscarImagenProducto = async (nombre: string) => {
  const url = new URL("https://api.openverse.org/v1/images/");

  url.searchParams.set("q", nombre);
  url.searchParams.set("page_size", "5");
  url.searchParams.set("mature", "false");
  url.searchParams.set("license_type", "commercial");
  url.searchParams.set("category", "photograph");

  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(
      `Error de Openverse: ${respuesta.status} ${respuesta.statusText}`
    );
  }

  const datos: OpenverseResponse = await respuesta.json();

  return datos.results.map((imagen) => ({
    id: imagen.id,
    titulo: imagen.title,
    imagen_url: imagen.url,
    miniatura: imagen.thumbnail,
    autor: imagen.creator,
    autor_url: imagen.creator_url,
    licencia: imagen.license,
    licencia_url: imagen.license_url,
    pagina_original: imagen.foreign_landing_url,
  }));
};
