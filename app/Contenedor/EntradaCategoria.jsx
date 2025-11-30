//Realizamos las importaciones
import { useState } from "react";
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert } from "react-native";
import AppwriteConfig from '../appwrite';

//Declaramos la función con los props que se encuentran entre llaves y declaramos el estado y las variables necesarias para appwrite
export default function EntradaCategoria({ categorias, setCategorias }) {
  const [nuevaCategoria, setNuevaCategoria] = useState("");
  const API_URL = "https://fra.cloud.appwrite.io/v1/databases/69278272001122a95cd5/collections/category/documents";
  const HEADERS = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": AppwriteConfig.APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": AppwriteConfig.APPWRITE_API_KEY
  };

  async function incluirCategoria() {
    //Si esta vacio nos muestra un mensaje de error
    if (!nuevaCategoria.trim()) {
      Alert.alert("Error", "El nombre de la categoría no puede estar vacío");
      return;
    }
    //Realizamos una petición POST a una nueva categoría
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: HEADERS,
        body: JSON.stringify({
          documentId: "unique()",
          data: { name: nuevaCategoria }
        }),
      });
      if (!res.ok) throw new Error("Error al crear categoría");
      const data = await res.json();
      // Agregamos la nueva categoría al estado
      const nueva = {
        $id: data.$id,
        name: nuevaCategoria,
      };
      setCategorias([...categorias, nueva]);
      setNuevaCategoria("");

    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo crear la categoría");
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Categoria..."
        value={nuevaCategoria}
        onChangeText={setNuevaCategoria}
      />
      <TouchableOpacity style={styles.button} onPress={incluirCategoria}>
        <Text style={styles.buttonText}>Añadir categoría</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    alignItems: "center" 
  },
  input: { 
    width: "80%",
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 4, padding: 8,
    marginVertical: 6 },
  button: { 
    backgroundColor: "burlywood",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 4,
    marginTop: 10
  },
  buttonText: { color: "#000",
    fontWeight: "bold",
    textAlign: "center" 
  },
});