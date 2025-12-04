//Se realizan las importaciones
import React, { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Contenedor from "./Contenedor/Contenedor";
import AppwriteConfig from "./appwrite";
import MapaBoton from "./Contenedor/MapaBoton";

export default function App() {
  //Declaramos los estados
  const [categorias, setCategorias] = useState([]);
  const [notasPorCategoria, setNotasPorCategoria] = useState({});

  //Declaramos lo necesario para acceder a la API REST de appwrite y las URL de ambas
  const HEADERS = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": AppwriteConfig.APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": AppwriteConfig.APPWRITE_API_KEY
  };

  const URL_CATEGORIES = `${AppwriteConfig.APPWRITE_ENDPOINT}/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_CATEGORIES}/documents`;
  const URL_NOTAS = `${AppwriteConfig.APPWRITE_ENDPOINT}/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_NOTAS}/documents`;

  //Usamos el useEffect para cargar todos los datos al inicio
  useEffect(() => {
    async function fetchCategoriasYNotas() {
      try {
        //Obtenemos las categorías
        const resCat = await fetch(URL_CATEGORIES, { headers: HEADERS });
        if (!resCat.ok) throw new Error(`Error cargando categorías: ${resCat.status}`);
        const dataCat = await resCat.json();
        const cats = dataCat.documents || [];
        setCategorias(cats);
        //Obtenemos las notas de cada categoría
        const notasPorCatTemp = {};
        await Promise.all(
          cats.map(async (cat) => {
            const resNotas = await fetch(
              `${URL_NOTAS}?filters[]=category,=,${cat.$id}`,
              { headers: HEADERS }
            );
            if (!resNotas.ok) throw new Error(`Error cargando notas de ${cat.$id}: ${resNotas.status}`);
            const dataNotas = await resNotas.json();
            notasPorCatTemp[cat.$id] = dataNotas.documents || [];
          })
        );
        setNotasPorCategoria(notasPorCatTemp);

      } catch (err) {
        console.error("Error cargando categorías o notas:", err);
      }
    }

    fetchCategoriasYNotas();
  }, []);

  //Renderizamos la app, con el componente Contenedor al que le pasamos las categorias y las notas
  return (
    <View style={styles.container}>
      <Contenedor
        categorias={categorias}
        setCategorias={setCategorias}
        notasPorCategoria={notasPorCategoria}
        setNotasPorCategoria={setNotasPorCategoria}
      />
      <View >
        <MapaBoton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '90%',
    backgroundColor: "#FFF7ED",
    alignSelf: 'center',
    marginTop: '5%',
  },
});