//Realizamos las importaciones necesarias
import React from "react";
import { View, FlatList, StyleSheet } from "react-native";
import EntradaCategoria from "./EntradaCategoria";
import Categoria from "./Categoria";
import Header from "./Header"

//Definimos la función Contenedor que recibe como props lo que se encuentra entre las llaves
export default function Contenedor({ categorias, setCategorias, notasPorCategoria, setNotasPorCategoria }) {
  return (
    <View style={styles.container}>
      <Header />
      <EntradaCategoria categorias={categorias} setCategorias={setCategorias} />

      <FlatList
        data={categorias}
        keyExtractor={(cat) => cat.$id}
        renderItem={({ item }) => (
          <Categoria
            categoria={item}
            notasPorCategoria={notasPorCategoria}
            setNotasPorCategoria={setNotasPorCategoria}
            eliminarCategoria={(id) => {
              setCategorias(prev => prev.filter(cat => cat.$id !== id));
              setNotasPorCategoria(prev => {
                const copy = { ...prev };
                delete copy[id];
                return copy;
              });
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#FFF7ED",
  },
});