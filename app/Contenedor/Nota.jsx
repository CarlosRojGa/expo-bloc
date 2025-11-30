//Importamos lo necesario
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";

export default function Nota({ nota, onDelete, onEdit }) {
  //Declaramos estados
  const [editando, setEditando] = useState(false);
  //Prueba con uno sino con otro y sino con otro gracias a los interrogantes
  const titleInicial = nota?.data?.title ?? nota?.title ?? "";
  const contentInicial = nota?.data?.content ?? nota?.content ?? "";
  const [title, setTitle] = useState(titleInicial);
  const [content, setContent] = useState(contentInicial);
  //No se renderiza si no existe nota
  if (!nota) return null;

  const guardarCambios = () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert("Error", "El título y contenido no pueden estar vacíos");
      return;
    }

    onEdit(nota.$id, { title, content });
    setEditando(false);
  };

  return (
    <View style={styles.container}>
      {editando ? (
        <>
          <TextInput
            style={styles.inputTitle}
            value={title}
            onChangeText={setTitle}
            placeholder="Título"
          />
          <TextInput
            style={styles.inputContent}
            value={content}
            onChangeText={setContent}
            placeholder="Contenido"
            multiline
          />

          <View style={styles.buttonsContainer}>
            <TouchableOpacity style={styles.button} onPress={guardarCambios}>
              <Text style={styles.buttonText}>Guardar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.buttonCancel} onPress={() => setEditando(false)}>
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.content}>{content}</Text>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity style={styles.button} onPress={() => setEditando(true)}>
              <Text style={styles.buttonText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.buttonCancel} onPress={onDelete}>
              <Text style={styles.buttonText}>Borrar</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
  },
  title: { 
    fontWeight: "bold",
    fontSize: 16, 
    marginBottom: 4 
  },
  content: { 
    fontSize: 14,
    marginBottom: 8 
  },
  inputTitle: {
    fontWeight: "bold",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 6,
    marginBottom: 6,
  },
  inputContent: {
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 6,
    marginBottom: 6,
    minHeight: 50,
  },
  buttonsContainer: { 
    flexDirection: "row", 
    justifyContent: "space-between" 
  },
  button: {
    backgroundColor: "burlywood",
    padding: 6,
    borderRadius: 4,
    minWidth: 70,
    alignItems: "center",
  },
  buttonCancel: {
    backgroundColor: "#ccc",
    padding: 6,
    borderRadius: 4,
    minWidth: 70,
    alignItems: "center",
  },
  buttonText: { 
    fontWeight: "bold", 
    textAlign: "center" 
  },
});