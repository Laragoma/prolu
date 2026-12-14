import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MapPin, Zap, Navigation } from "lucide-react-native";

type Station = {
  id: string;
  name: string;
  distance: string;
  rating: string;
  availability: string;
  latitude: number;
  longitude: number;
};

type Props = {
  stations: Station[];
};

export default function TripMap({ stations }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.mapBackground}>
        <View style={styles.topLabel}>
          <Navigation color="#FFFFFF" size={17} />
          <Text style={styles.labelText}>Trip Route Preview</Text>
        </View>

        {/* ROUTE LINE */}
        <View style={styles.routeLine} />

        {/* START */}
        <View style={styles.startPoint}>
          <MapPin color="#FFFFFF" size={22} fill="#1685FF" />
          <Text style={styles.pointText}>Hyderabad</Text>
        </View>

        {/* DESTINATION */}
        <View style={styles.endPoint}>
          <MapPin color="#FF5555" size={25} fill="#FF5555" />
          <Text style={styles.pointText}>Warangal</Text>
        </View>

        {/* STATION MARKERS */}
        {stations.slice(0, 3).map((station, index) => (
          <View
            key={station.id}
            style={[
              styles.stationMarker,
              { left: `${24 + index * 23}%` },
            ]}
          >
            <Zap color="#FFFFFF" size={17} />
          </View>
        ))}

        <Text style={styles.mapFooter}>
          Open Google Maps for live navigation and route details.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapBackground: {
    flex: 1,
    backgroundColor: "#193E35",
    overflow: "hidden",
    justifyContent: "center",
  },
  topLabel: {
    position: "absolute",
    top: 15,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#0A3023",
    padding: 10,
    borderRadius: 10,
  },
  labelText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  routeLine: {
    height: 5,
    backgroundColor: "#1685FF",
    width: "80%",
    alignSelf: "center",
    transform: [{ rotate: "-17deg" }],
    borderRadius: 5,
  },
  startPoint: {
    position: "absolute",
    left: "5%",
    bottom: "26%",
    alignItems: "center",
  },
  endPoint: {
    position: "absolute",
    right: "5%",
    top: "28%",
    alignItems: "center",
  },
  pointText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 11,
    marginTop: 3,
  },
  stationMarker: {
    position: "absolute",
    top: "48%",
    backgroundColor: "#0AAB60",
    padding: 8,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  mapFooter: {
    position: "absolute",
    bottom: 12,
    left: 10,
    right: 10,
    color: "#FFFFFF",
    fontSize: 11,
    textAlign: "center",
    backgroundColor: "#0A3023",
    padding: 9,
    borderRadius: 9,
  },
});