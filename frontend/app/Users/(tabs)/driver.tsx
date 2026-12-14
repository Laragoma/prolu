import { View, Text, StyleSheet } from "react-native";

export default function DriverScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Driver Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#071B17", justifyContent: "center", alignItems: "center" },
  text: { color: "#E8F0EB", fontSize: 22 },
});