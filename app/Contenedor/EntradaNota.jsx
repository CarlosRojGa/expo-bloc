import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert } from "react-native";
import AppwriteConfig from '../appwrite';

export default function EntradaNota({ categoryId, notasPorCategoria, setNotasPorCategoria }) {
  const [nota, setNota] = useState({ title: "", content: "" });

  const API_URL = "https://fra.cloud.appwrite.io/v1/databases/69278272001122a95cd5/collections/notas/documents";
  const HEADERS = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": AppwriteConfig.APPWRITE_PROJECT_ID,
    "X-Appwrite-Key": AppwriteConfig.APPWRITE_API_KEY
  };

  async function añadirNota() {
    if (!nota.title.trim() || !nota.content.trim()) {
      Alert.alert("Error", "Título y contenido son requeridos");
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: HEADERS,
        body: JSON.stringify({
          documentId: "unique()",
          data: { ...nota, category: categoryId }
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("Error", errorText);
        throw new Error("Error al añadir la nota en el servidor");
      }

      const nuevaNota = await res.json();

      setNotasPorCategoria(prev => ({
        ...prev,
        [categoryId]: [...(prev[categoryId] || []), nuevaNota],
      }));

      setNota({ title: "", content: "" });

    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudo añadir la nota");
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Título..."
        value={nota.title}
        onChangeText={text => setNota({ ...nota, title: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Contenido..."
        value={nota.content}
        onChangeText={text => setNota({ ...nota, content: text })}
      />
      <TouchableOpacity
        style={[styles.button, { pointerEvents: "auto" }]}
        onPress={añadirNota}
      >
        <Text style={styles.buttonText}>Añadir nota</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8 
  },
  input: { 
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 4,
    padding: 8,
    marginVertical: 4
  },
  button: { backgroundColor: "burlywood",
    padding: 8,
    borderRadius: 4,
    marginTop: 6
  },
  buttonText: { fontWeight: "bold",
    textAlign: "center"
  },
});