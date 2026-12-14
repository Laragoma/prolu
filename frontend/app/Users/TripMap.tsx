
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
  Linking,
  Platform,
  Share,
} from "react-native";

import { useRouter, useLocalSearchParams } from "expo-router";

import {
  ArrowLeft,
  Navigation,
  MapPin,
  Clock,
  Zap,
  Download,
  BatteryFull,
  Star,
  ExternalLink,
  Share2,
} from "lucide-react-native";

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import TripMap from "../../components/tripmap";

const stations = [
  {
    id: "1",
    name: "GreenCharge Station",
    distance: "2.5 km",
    rating: "4.5",
    availability: "Available",
    latitude: 17.45,
    longitude: 78.65,
  },
  {
    id: "2",
    name: "EV Power Hub",
    distance: "5.1 km",
    rating: "4.3",
    availability: "Available",
    latitude: 17.65,
    longitude: 78.95,
  },
  {
    id: "3",
    name: "ChargePoint Center",
    distance: "7.8 km",
    rating: "4.6",
    availability: "Available",
    latitude: 17.85,
    longitude: 79.3,
  },
];

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

export default function TripMapScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    from?: string;
    to?: string;
    startCharging?: string;
    endCharging?: string;
    batteryCapacity?: string;
  }>();

  const from = params.from || "Hyderabad, Telangana";
  const to = params.to || "Warangal, Telangana";
  const startCharging = params.startCharging || "10";
  const endCharging = params.endCharging || "80";
  const batteryCapacity = params.batteryCapacity || "40";

  // GOOGLE MAPS ROUTE
  const routeUrl =
    "https://www.google.com/maps/dir/?api=1" +
    "&origin=" + encodeURIComponent(from) +
    "&destination=" + encodeURIComponent(to) +
    "&travelmode=driving";

  // BACK TO TRIPS PLANNER
  const handleBack = () => {
    router.replace({
      pathname: "/Users/(tabs)/trips",
      params: {
        from,
        to,
        startCharging,
        endCharging,
        batteryCapacity,
      },
    });
  };

  // OPEN GOOGLE MAPS
  const openGoogleMaps = async () => {
    try {
      await Linking.openURL(routeUrl);
    } catch (error) {
      console.error("Google Maps error:", error);
      Alert.alert("Error", "Unable to open Google Maps.");
    }
  };

  // SHARE TRIP DETAILS
  const shareTrip = async () => {
    const message =
      `EVConnect - My Trip Details\n\n` +
      `From: ${from}\n` +
      `To: ${to}\n` +
      `Starting Charge: ${startCharging}%\n` +
      `Ending Charge: ${endCharging}%\n` +
      `Battery Capacity: ${batteryCapacity} kWh\n\n` +
      `Google Maps Route:\n${routeUrl}`;

    try {
      if (
        Platform.OS === "web" &&
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function"
      ) {
        await navigator.share({
          title: "EVConnect Trip Details",
          text: message,
          url: routeUrl,
        });
        return;
      }

      await Share.share({
        title: "EVConnect Trip Details",
        message,
      });
    } catch (error: any) {
      if (error?.name === "AbortError") {
        return;
      }

      console.error("Share error:", error);

      // Fallback: open WhatsApp with trip details
      try {
        const whatsappUrl =
          "https://wa.me/?text=" + encodeURIComponent(message);

        await Linking.openURL(whatsappUrl);
      } catch {
        Alert.alert(
          "Sharing Unavailable",
          "Unable to open sharing options on this device."
        );
      }
    }
  };

  // NAVIGATE TO CHARGING STATION
  const navigateToStation = async (
    station: (typeof stations)[number]
  ) => {
    const url =
      "https://www.google.com/maps/dir/?api=1" +
      "&destination=" +
      encodeURIComponent(
        `${station.latitude},${station.longitude}`
      ) +
      "&travelmode=driving";

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("Error", "Unable to open station navigation.");
    }
  };

  // CREATE INVOICE HTML
  const createInvoiceHtml = () => {
    const invoiceNumber = `EV-${Date.now()}`;
    const invoiceDate = new Date().toLocaleDateString();

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>

        <title>EVConnect Trip Invoice</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, Helvetica, sans-serif;
            padding: 30px;
            color: #17352A;
            max-width: 800px;
            margin: auto;
          }

          .header {
            border-bottom: 3px solid #15834C;
            padding-bottom: 18px;
            margin-bottom: 25px;
          }

          h1 {
            color: #15834C;
            margin: 0;
            font-size: 30px;
          }

          h2 {
            color: #17352A;
            margin-top: 25px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
          }

          .invoice-info {
            background: #f2f8f4;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
          }

          .row {
            display: flex;
            justify-content: space-between;
            gap: 20px;
            padding: 13px 0;
            border-bottom: 1px solid #eeeeee;
          }

          .row span:last-child {
            text-align: right;
            overflow-wrap: anywhere;
          }

          .summary {
            background: #e9f8ee;
            padding: 18px;
            margin-top: 25px;
            border-radius: 8px;
          }

          .footer {
            margin-top: 40px;
            color: #777;
            font-size: 12px;
            text-align: center;
          }

          @media print {
            body {
              padding: 10px;
            }

            @page {
              size: A4;
              margin: 15mm;
            }
          }
        </style>
      </head>

      <body>
        <div class="header">
          <h1>EVConnect</h1>
          <p>Charge. Travel. Go Green.</p>
        </div>

        <h2>Trip Invoice</h2>

        <div class="invoice-info">
          <p><b>Invoice ID:</b> ${invoiceNumber}</p>
          <p><b>Date:</b> ${invoiceDate}</p>
          <p><b>Invoice Type:</b> Trip Summary</p>
        </div>

        <h2>Journey Details</h2>

        <div class="row">
          <b>Starting Location</b>
          <span>${escapeHtml(from)}</span>
        </div>

        <div class="row">
          <b>Destination</b>
          <span>${escapeHtml(to)}</span>
        </div>

        <h2>Battery Details</h2>

        <div class="row">
          <b>Starting Charge</b>
          <span>${escapeHtml(startCharging)}%</span>
        </div>

        <div class="row">
          <b>Ending Charge</b>
          <span>${escapeHtml(endCharging)}%</span>
        </div>

        <div class="row">
          <b>Battery Capacity</b>
          <span>${escapeHtml(batteryCapacity)} kWh</span>
        </div>

        <div class="summary">
          <b>Trip Summary</b>
          <p>Thank you for travelling with EVConnect!</p>
          <p>This document is a trip summary, not a payment receipt.</p>
        </div>

        <div class="footer">
          EVConnect - Charge. Travel. Go Green.
        </div>
      </body>
      </html>
    `;
  };

  // DOWNLOAD / GENERATE INVOICE
  const downloadInvoice = async () => {
    const html = createInvoiceHtml();

    try {
      if (Platform.OS === "web") {
        // Browser print dialog: choose Save as PDF
        await Print.printAsync({
          html,
        });
        return;
      }

      // Generate an actual PDF file on Android / iOS
      const file = await Print.printToFileAsync({
        html,
        base64: false,
      });

      const canShare = await Sharing.isAvailableAsync();

      if (canShare) {
        await Sharing.shareAsync(file.uri, {
          mimeType: "application/pdf",
          dialogTitle: "Save or Share EVConnect Invoice",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert(
          "Invoice Generated",
          `Your PDF invoice was created successfully:\n${file.uri}`
        );
      }
    } catch (error) {
      console.error("Invoice generation error:", error);

      Alert.alert(
        "Invoice Error",
        "Unable to generate the invoice. Please try again."
      );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#031D15" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
        >
          <ArrowLeft color="#39EF75" size={23} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Your Trip</Text>

        {/* SHARE BUTTON */}
        <TouchableOpacity
          style={styles.navigationIcon}
          onPress={shareTrip}
          activeOpacity={0.7}
        >
          <Share2 color="#39EF75" size={22} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ROUTE SUMMARY */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Clock color="#39EF75" size={23} />

            <View style={{ flex: 1 }}>
              <Text style={styles.summaryTitle}>Your Route</Text>
              <Text style={styles.summarySubtitle}>
                View your journey details
              </Text>
            </View>
          </View>

          <View style={styles.locationRow}>
            <MapPin color="#39EF75" size={20} />
            <Text style={styles.locationText}>{from}</Text>
          </View>

          <View style={styles.locationRow}>
            <MapPin color="#65DDB0" size={20} />
            <Text style={styles.locationText}>{to}</Text>
          </View>

          <TouchableOpacity
            style={styles.googleButton}
            onPress={openGoogleMaps}
          >
            <Navigation color="#031D15" size={18} />
            <Text style={styles.googleButtonText}>
              Open Route in Google Maps
            </Text>
            <ExternalLink color="#031D15" size={16} />
          </TouchableOpacity>
        </View>

        {/* MAP */}
        <View style={styles.mapContainer}>
          <TripMap stations={stations} />
        </View>

        {/* BATTERY SUMMARY */}
        <View style={styles.batterySummary}>
          <View style={styles.summaryHeader}>
            <BatteryFull color="#39EF75" size={23} />
            <Text style={styles.sectionTitle}>
              Battery Summary
            </Text>
          </View>

          <View style={styles.batteryRow}>
            <View style={styles.batteryItem}>
              <Text style={styles.mutedText}>Start Charge</Text>
              <Text style={styles.batteryValue}>
                {startCharging}%
              </Text>
            </View>

            <View style={styles.batteryItem}>
              <Text style={styles.mutedText}>End Charge</Text>
              <Text style={styles.batteryValue}>
                {endCharging}%
              </Text>
            </View>

            <View style={styles.batteryItem}>
              <Text style={styles.mutedText}>Capacity</Text>
              <Text style={styles.batteryValue}>
                {batteryCapacity} kWh
              </Text>
            </View>
          </View>
        </View>

        {/* NEARBY STATIONS */}
        <View style={styles.stationHeader}>
          <Zap color="#39EF75" size={23} />
          <Text style={styles.sectionTitle}>
            Nearby Charging Stations
          </Text>
        </View>

        {stations.map((station) => (
          <View style={styles.stationCard} key={station.id}>
            <View style={styles.stationIcon}>
              <Zap color="#39EF75" size={25} />
            </View>

            <View style={styles.stationInfo}>
              <Text style={styles.stationName}>
                {station.name}
              </Text>

              <Text style={styles.stationDistance}>
                {station.distance} away
              </Text>

              <View style={styles.ratingRow}>
                <Star
                  color="#F5C542"
                  size={13}
                  fill="#F5C542"
                />

                <Text style={styles.ratingText}>
                  {station.rating}
                </Text>

                <Text style={styles.availableText}>
                  {" • "}{station.availability}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.navigateButton}
              onPress={() => navigateToStation(station)}
            >
              <Navigation color="#39EF75" size={15} />
              <Text style={styles.navigateText}>Go</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* DOWNLOAD INVOICE */}
        <TouchableOpacity
          style={styles.invoiceButton}
          onPress={downloadInvoice}
          activeOpacity={0.8}
        >
          <Download color="#031D15" size={21} />
          <Text style={styles.invoiceText}>
            Download Invoice
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Thank you for choosing EVConnect!
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#031D15",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#0A3023",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
  },
  navigationIcon: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#0A3023",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingBottom: 30,
  },
  summaryCard: {
    marginHorizontal: 16,
    marginBottom: 15,
    padding: 16,
    backgroundColor: "#0A3023",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#267A54",
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 15,
  },
  summaryTitle: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  summarySubtitle: {
    color: "#A8C5B7",
    fontSize: 11,
    marginTop: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 10,
  },
  locationText: {
    color: "#FFFFFF",
    fontSize: 13,
    flex: 1,
  },
  googleButton: {
    backgroundColor: "#39EF75",
    borderRadius: 13,
    padding: 13,
    marginTop: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  googleButtonText: {
    color: "#031D15",
    fontSize: 13,
    fontWeight: "bold",
  },
  mapContainer: {
    height: 270,
    marginHorizontal: 16,
    borderRadius: 17,
    overflow: "hidden",
    backgroundColor: "#183A2D",
  },
  batterySummary: {
    backgroundColor: "#0A3023",
    borderRadius: 16,
    margin: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#267A54",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  batteryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 7,
  },
  batteryItem: {
    flex: 1,
  },
  mutedText: {
    color: "#A8C5B7",
    fontSize: 11,
  },
  batteryValue: {
    color: "#39EF75",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 7,
  },
  stationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 17,
    marginBottom: 12,
  },
  stationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0A3023",
    borderRadius: 15,
    marginHorizontal: 16,
    marginBottom: 11,
    padding: 12,
    borderWidth: 1,
    borderColor: "#245D43",
    gap: 11,
  },
  stationIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#12432E",
    alignItems: "center",
    justifyContent: "center",
  },
  stationInfo: {
    flex: 1,
  },
  stationName: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },
  stationDistance: {
    color: "#B5CBBE",
    fontSize: 11,
    marginTop: 5,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 5,
  },
  ratingText: {
    color: "#FFFFFF",
    fontSize: 11,
  },
  availableText: {
    color: "#39EF75",
    fontSize: 10,
  },
  navigateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#103D2A",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    gap: 5,
  },
  navigateText: {
    color: "#39EF75",
    fontSize: 12,
    fontWeight: "bold",
  },
  invoiceButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#39EF75",
    padding: 17,
    marginHorizontal: 16,
    marginTop: 15,
    borderRadius: 30,
    gap: 12,
  },
  invoiceText: {
    color: "#031D15",
    fontWeight: "bold",
    fontSize: 16,
  },
  footerText: {
    color: "#8AA99A",
    fontSize: 12,
    textAlign: "center",
    marginTop: 17,
  },
});
