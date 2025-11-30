import {Text, StyleSheet } from "react-native";

export default function Header(){
return (
    <Text style={styles.header}>Bloc de Notas</Text>
)}

const styles = StyleSheet.create({
    header: {
        fontSize: 24,
        fontWeight: "bold",
    }
});