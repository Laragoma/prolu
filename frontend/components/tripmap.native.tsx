import React from "react";
import { View, Text } from "react-native";
import MapView, {
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
} from "react-native-maps";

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

const start = {
  latitude: 17.3850,
  longitude: 78.4867,
};

const destination = {
  latitude: 17.9689,
  longitude: 79.5941,
};

export default function TripMap({ stations }: Props) {
  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={{
        latitude: 17.67,
        longitude: 79.05,
        latitudeDelta: 0.8,
        longitudeDelta: 0.8,
      }}
      showsUserLocation
      showsMyLocationButton
      showsCompass
      provider={PROVIDER_GOOGLE}
    >
      <Marker
        coordinate={start}
        title="Starting Location"
        description="Hyderabad"
      />

      <Marker
        coordinate={destination}
        title="Destination"
        description="Warangal"
        pinColor="red"
      />

      <Polyline
        coordinates={[start, destination]}
        strokeColor="#1685FF"
        strokeWidth={5}
      />

      {stations.map((station) => (
        <Marker
          key={station.id}
          coordinate={{
            latitude: station.latitude,
            longitude: station.longitude,
          }}
          title={station.name}
          description={`${station.distance} away | Rating ${station.rating}`}
        >
          <View
            style={{
              backgroundColor: "#0A9F5A",
              padding: 8,
              borderRadius: 20,
              borderWidth: 2,
              borderColor: "#FFFFFF",
            }}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
              ⚡
            </Text>
          </View>
        </Marker>
      ))}
    </MapView>
  );
}