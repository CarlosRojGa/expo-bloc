import React, { useState, useEffect } from "react";
import { View, FlatList, Alert, StyleSheet } from "react-native";
import Categoria from "./Categoria";
import AppwriteConfig from "../appwrite";

export default function EstadoCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [notasPorCategoria, setNotasPorCategoria] = useState({});

  const HEADERS = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": AppwriteConfig.APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": AppwriteConfig.APPWRITE_API_KEY
  };

  //Cargar todas las categorias desde appwrite
  useEffect(() => {
    async function fetchCategorias() {
      try {
        const url = `https://fra.cloud.appwrite.io/v1/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_CATEGORIES}/documents`;
        const res = await fetch(url, { headers: HEADERS });
        const data = await res.json();
        setCategorias(data.documents || []);
      } catch (err) {
        console.error("Error cargando categorías:", err);
      }
    }
    fetchCategorias();
  }, []);

  //Función para eliminar categoría
  const eliminarCategoria = (categoriaID) => {
    setCategorias(prev => prev.filter(c => c.$id !== categoriaID));
    setNotasPorCategoria(prev => {
      const copy = { ...prev };
      delete copy[categoriaID];
      return copy;
    });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={categorias}
        keyExtractor={(item) => item.$id}
        renderItem={({ item }) => (
          <Categoria
            categoria={item}
            notasPorCategoria={notasPorCategoria}
            setNotasPorCategoria={setNotasPorCategoria}
            eliminarCategoria={eliminarCategoria}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    padding: 10 },
});