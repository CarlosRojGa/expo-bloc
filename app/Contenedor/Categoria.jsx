//Realizamos las importaciones
import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, TextInput, Image } from "react-native";
import EntradaNota from "./EntradaNota";
import Nota from "./Nota";
import AppwriteConfig from '../appwrite';
import CamaraFoto from './CamaraFoto'
import * as ImagePicker from "expo-image-picker";

//Declaramos la función, estados y las variables necesarias
export default function Categoria({ categoria, notasPorCategoria, setNotasPorCategoria, eliminarCategoria}) {
  const [mostrarEntradaNota, setMostrarEntradaNota] = useState(false);
  const [mostrarEditar, setMostrarEditar] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState(categoria.name);
  const [imagenCategoria, setImagenCategoria] = useState(null);
  const categoriaID = categoria.$id;
  const HEADERS = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": AppwriteConfig.APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": AppwriteConfig.APPWRITE_API_KEY
  };
  const toggleEntradaNota = () => setMostrarEntradaNota(prev => !prev);

  //Cargar notas de las categorias
  useEffect(() => {
    async function fetchNotas() {
      try {
        const url = `https://fra.cloud.appwrite.io/v1/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_NOTAS}/documents`;
        const res = await fetch(url, { headers: HEADERS });
        const data = await res.json();
        const notasFiltradas = data.documents.filter(n => n.category === categoriaID);
        setNotasPorCategoria(prev => ({ ...prev, [categoriaID]: notasFiltradas }));
      } catch (err) {
        console.error("Error:", err);
        Alert.alert("Error", "No se pudieron cargar las notas");
      }
    }
    //Llama a la función cada vez que cambie categoriaID
    fetchNotas();
  }, [categoriaID]);

  //Borrar nota
  const borrarNota = async (id) => {
    try {
      await fetch(
        `https://fra.cloud.appwrite.io/v1/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_NOTAS}/documents/${id}`,
        { method: "DELETE", headers: HEADERS }
      );
      setNotasPorCategoria(prev => ({
        ...prev,
        [categoriaID]: prev[categoriaID].filter(n => n.$id !== id),
      }));
    } catch (err) {
      console.error("Error borrando nota:", err);
      Alert.alert("Error", "No se pudo borrar la nota");
    }
  };

  //Editar nota
  const modificarNota = async (id, { title, content }) => {
    try {
      await fetch(
        `https://fra.cloud.appwrite.io/v1/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_NOTAS}/documents/${id}`,
        {
          method: "PUT",
          headers: HEADERS,
          body: JSON.stringify({ data: { title, content } }),
        }
      );
      setNotasPorCategoria(prev => ({
        ...prev,
        [categoriaID]: prev[categoriaID].map(n =>
          n.$id === id ? { ...n, data: { ...n.data, title, content } } : n
        ),
      }));
    } catch (err) {
      console.error("Error modificando nota:", err);
    }
  };

  //Borrar la categoría y sus notas
  const borrarCategoria = async () => {
    try {
      const notas = notasPorCategoria[categoriaID] || [];
      for (const nota of notas) {
        await fetch(
          `https://fra.cloud.appwrite.io/v1/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_NOTAS}/documents/${nota.$id}`,
          { method: "DELETE", headers: HEADERS }
        );
      }

      await fetch(
        `https://fra.cloud.appwrite.io/v1/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_CATEGORIES}/documents/${categoriaID}`,
        { method: "DELETE", headers: HEADERS }
      );

      eliminarCategoria(categoriaID);
    } catch (err) {
      console.error("Error borrando categoría:", err);
    }
  };

  const editarCategoria = () => {
    setNuevoNombre(categoria.name);
    setMostrarEditar(true);
  };

  const guardarNombreCategoria = async () => {
    try {
      await fetch(
        `https://fra.cloud.appwrite.io/v1/databases/${AppwriteConfig.DATABASE_ID}/collections/${AppwriteConfig.COLLECTION_CATEGORIES}/documents/${categoriaID}`,
        {
          method: "PUT",
          headers: HEADERS,
          body: JSON.stringify({ data: { name: nuevoNombre } })
        }
      );
      categoria.name = nuevoNombre; 
      setMostrarEditar(false);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudo actualizar la categoría");
    }
  };
  async function seleccionarImagenCategoria() {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert("Se necesitan permisos para acceder a la galería.");
      return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 1,
  });


  if (!result.canceled) {
      const uri = result.assets[0].uri;
      setImagenCategoria(uri);
    }
  }

  function quitarImagenCategoria() {
  setImagenCategoria(null);
  }

  const listaNotas = notasPorCategoria[categoriaID] || [];

  return (
    <View style={styles.container}>
      <Text style={styles.categoryName}>{categoria.name}</Text>
      <CamaraFoto/>
    {imagenCategoria && (
      <Image source={{ uri: imagenCategoria }} style={styles.imagenCategoria} />
    )}

      <TouchableOpacity style={styles.button} onPress={seleccionarImagenCategoria}>
        <Text style={styles.buttonText}>
          {imagenCategoria ? "Cambiar imagen" : "Seleccionar imagen"}
        </Text>
      </TouchableOpacity>

    {imagenCategoria && (
      <TouchableOpacity style={styles.button} onPress={quitarImagenCategoria}>
        <Text style={styles.buttonText}>Quitar imagen</Text>
      </TouchableOpacity>
    )}

      <TouchableOpacity style={styles.btnEdit} onPress={editarCategoria}>
        <Text style={styles.btnEditText}>Editar categoria</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={toggleEntradaNota}>
        <Text style={styles.buttonText}>
          {mostrarEntradaNota ? "Cancelar" : "Añadir nota"}
        </Text>
      </TouchableOpacity>

      {mostrarEntradaNota && (
        <EntradaNota
          categoryId={categoriaID}
          notasPorCategoria={notasPorCategoria}
          setNotasPorCategoria={setNotasPorCategoria}
        />
      )}

      {listaNotas.length === 0 ? (
        <Text style={styles.noNotasText}>No hay notas en esta categoría</Text>
      ) : (
        <FlatList
          data={listaNotas}
          keyExtractor={item => item.$id}
          renderItem={({ item }) => (
            <Nota
              nota={item}
              onDelete={() => borrarNota(item.$id)}
              onEdit={modificarNota}
            />
          )}
        />
      )}

      <TouchableOpacity style={styles.btnDelete} onPress={borrarCategoria}>
        <Text style={styles.btnDeleteText}>Borrar Categoría</Text>
      </TouchableOpacity>

      {mostrarEditar && (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Editar categoría</Text>

            <TextInput
              value={nuevoNombre}
              onChangeText={setNuevoNombre}
              style={styles.input}
              placeholder="Nuevo nombre"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.btnSave} onPress={guardarNombreCategoria}>
                <Text style={styles.btnText}>Guardar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.btnCancel} onPress={() => setMostrarEditar(false)}>
                <Text style={styles.btnText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#FFF1E0",
    shadowColor: "#000",
  },
  categoryName: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 6,
    color: "#000000ff",
  },
  btnEdit: {
    backgroundColor: "burlywood",
    padding: 6,
    borderRadius: 4,
    minWidth: 70,
    alignItems: "center",
    marginBottom: 10,
  },
  btnEditText: {
    color: "black",
    fontWeight: "bold",
    fontSize: 16,
  },
  button: {
    backgroundColor: "burlywood",
    padding: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  buttonText: {
    color: "Black",
    fontWeight: "bold",
    textAlign: "center",
  },
  noNotasText: {
    textAlign: "center",
    color: "#666",
    marginVertical: 10,
    fontStyle: "italic",
  },
  btnDelete: {
    backgroundColor: "#ccc",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    alignItems: "center",
    marginTop: 10,
    
  },
  btnDeleteText: {
    color: "black",
    fontWeight: "bold",
    fontSize: 16,
  },
  overlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    width: "85%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  btnSave: {
    flex: 1,
    backgroundColor: "burlywood",
    padding: 10,
    borderRadius: 6,
    marginRight: 5,
  },
  btnCancel: {
    flex: 1,
    backgroundColor: "#9E9E9E",
    padding: 10,
    borderRadius: 6,
    marginLeft: 5,
  },
  btnText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  imagenCategoria: {
    width: 150,
    height: 150,
    borderRadius: 10,
    marginBottom: 10,
    marginLeft:20
  },
});