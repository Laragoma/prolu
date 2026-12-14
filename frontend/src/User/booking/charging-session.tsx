
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StatusBar,
  ScrollView,
  Alert,
  Modal,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";

import {
  ArrowLeft,
  Zap,
  Clock,
  Activity,
  TrendingUp,
  MapPin,
  Signal,
  BatteryCharging,
  Square,
  Play,
  CheckCircle2,
} from "lucide-react-native";

import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient as SvgGradient,
  Stop,
} from "react-native-svg";

import S from "./charging-session.styles";
import {
  listChargingSessions,
  startChargingSession,
  stopChargingSession,
  type ChargingSessionRow,
} from "../../services/api/evFeatures";

// --------------------------------------------------
// COMPLETED SESSION PARAMETERS
// --------------------------------------------------

type CompletedSessionParams = {
  sessionId: string;
  stationId: string;
  stationName: string;
  stationAddress: string;
  duration: string;
  energyUsed: string;
  amount: string;
  date: string;
  time: string;
  paymentMethod: string;
};

// --------------------------------------------------
// HELPER FUNCTION
// --------------------------------------------------

const getRouteValue = (
  value: string | string[] | undefined,
  fallback: string
): string => {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value[0] ?? fallback;
  }

  return fallback;
};

// --------------------------------------------------
// CHARGING SESSION SCREEN
// --------------------------------------------------

export default function ChargingSession() {
  const params = useLocalSearchParams<any>();

  // --------------------------------------------------
  // STATION DETAILS
  // IMPORTANT: Declare these before the handlers.
  // --------------------------------------------------

  const stationId = getRouteValue(params.stationId, "");
  const stationName = getRouteValue(
    params.stationName,
    "Green Park Mall"
  );
  const stationAddress = getRouteValue(
    params.stationAddress,
    "Green Park Mall"
  );

  // --------------------------------------------------
  // CHARGING STATE
  // --------------------------------------------------

  const bookingId = Number(getRouteValue(params.bookingId, "0"));
  const [session, setSession] = useState<ChargingSessionRow | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [isCharging, setIsCharging] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const powerKw = session?.powerKw ?? (parseFloat(getRouteValue(params.power, "0")) || 0);
  const bookedMinutes = Number(getRouteValue(params.duration, "60")) || 60;

  const resume = (row: ChargingSessionRow) => {
    setSession(row);
    setStartedAt(row.startedAt * 1000);
    setElapsedSeconds(Math.max(0, Math.floor(Date.now() / 1000 - row.startedAt)));
    setIsCharging(true);
  };

  // Pick up a session that is already running for this booking
  useEffect(() => {
    listChargingSessions()
      .then((rows) => {
        const running = rows.find(
          (row) => row.bookingId === bookingId && row.status === "charging"
        );
        if (running) resume(running);
      })
      .catch((error) => setMessage(error?.message ?? "Unable to load the session."));
  }, [bookingId]);

  // COMPLETION POPUP STATE
  const [completionVisible, setCompletionVisible] = useState(false);

  const [completedParams, setCompletedParams] =
    useState<CompletedSessionParams | null>(null);

  // --------------------------------------------------
  // LIVE CHARGING TIMER
  // --------------------------------------------------

  useEffect(() => {
    if (!isCharging || startedAt === null) {
      return;
    }

    const timer = setInterval(() => {
      const seconds = Math.floor(
        (Date.now() - startedAt) / 1000
      );

      setElapsedSeconds(seconds);
    }, 1000);

    return () => clearInterval(timer);
  }, [isCharging, startedAt]);

  // --------------------------------------------------
  // FORMAT DURATION
  // --------------------------------------------------

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [
      hours.toString().padStart(2, "0"),
      minutes.toString().padStart(2, "0"),
      remainingSeconds.toString().padStart(2, "0"),
    ].join(":");
  };

  // --------------------------------------------------
  // CALCULATE ENERGY
  // --------------------------------------------------

  const calculateEnergy = (seconds: number) => {
    return (powerKw * seconds) / 3600;
  };

  const energyValue =
    startedAt !== null
      ? calculateEnergy(elapsedSeconds)
      : 0;

  const energy = energyValue.toFixed(2);
  const duration = formatDuration(elapsedSeconds);

  // CHARGING PROGRESS
  const progress = Math.min(
    100,
    Math.round(powerKw ? (energyValue * 6000) / (powerKw * bookedMinutes) : 0)
  );

  // --------------------------------------------------
  // START CHARGING
  // ORIGINAL FUNCTIONALITY PRESERVED
  // --------------------------------------------------

  const handleStartCharging = () => {
    if (busy) return;
    setBusy(true);
    setMessage("");
    startChargingSession(bookingId)
      .then((row) => {
        setCompletedParams(null);
        resume(row);
      })
      .catch((error) => setMessage(error?.message ?? "Unable to start charging."))
      .finally(() => setBusy(false));
  };

  // --------------------------------------------------
  // STOP CHARGING: the server works out the final energy and cost
  // --------------------------------------------------

  const handleStopCharging = () => {
    if (!session || busy) return;
    setBusy(true);
    setMessage("");
    stopChargingSession(session.id)
      .then((done) => {
        const ended = new Date((done.endedAt ?? Date.now() / 1000) * 1000);
        const finalSeconds = Math.max(0, Math.floor(ended.getTime() / 1000 - done.startedAt));
        setElapsedSeconds(finalSeconds);
        setIsCharging(false);
        setCompletedParams({
          sessionId: String(done.id),
          stationId,
          stationName,
          stationAddress,
          duration: formatDuration(finalSeconds),
          energyUsed: `${(done.energyKwh ?? 0).toFixed(2)} kWh`,
          amount: `₹${(done.cost ?? 0).toFixed(2)}`,
          date: ended.toLocaleDateString("en-IN"),
          time: ended.toLocaleTimeString("en-IN"),
          paymentMethod: "Payment pending",
        });
        setCompletionVisible(true);
      })
      .catch((error) => setMessage(error?.message ?? "Unable to stop charging."))
      .finally(() => setBusy(false));
  };

  // --------------------------------------------------
  // NAVIGATE TO COMPLETED PAGE AFTER OK
  // ORIGINAL NAVIGATION PRESERVED
  // --------------------------------------------------

  const handleCompletionOK = () => {
    if (!completedParams) {
      return;
    }

    setCompletionVisible(false);

    router.replace({
      pathname: "/Users/booking/charging-completed",
      params: completedParams,
    } as any);
  };

  // --------------------------------------------------
  // BACK BUTTON
  // ORIGINAL FUNCTIONALITY PRESERVED
  // --------------------------------------------------

  const handleBack = () => {
    router.replace("/Users/(tabs)/my-bookings" as any);
  };

  // --------------------------------------------------
  // SCREEN UI
  // --------------------------------------------------

  return (
    <SafeAreaView style={S.screen} edges={["top", "bottom"]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#00180D"
      />

      {/* CHARGING COMPLETED POPUP */}
      <Modal
        visible={completionVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {}}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.82)",
            justifyContent: "center",
            alignItems: "center",
            padding: 25,
          }}
        >
          <View
            style={{
              width: "100%",
              backgroundColor: "#003019",
              borderRadius: 22,
              padding: 24,
              borderWidth: 1.5,
              borderColor: "#19F58C",
              alignItems: "center",
              elevation: 15,
              shadowColor: "#19F58C",
              shadowOpacity: 0.3,
              shadowRadius: 15,
            }}
          >
            <CheckCircle2
              size={58}
              color="#19F58C"
              strokeWidth={2.5}
            />

            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 21,
                fontWeight: "900",
                marginTop: 15,
                textAlign: "center",
              }}
            >
              Charging Completed!
            </Text>

            <Text
              style={{
                color: "#B8D9C5",
                fontSize: 13,
                textAlign: "center",
                marginTop: 10,
                lineHeight: 21,
              }}
            >
              Your charging session has been successfully completed.
            </Text>

            {completedParams && (
              <View
                style={{
                  marginTop: 20,
                  width: "100%",
                  backgroundColor: "rgba(0,245,138,0.08)",
                  borderRadius: 12,
                  padding: 15,
                }}
              >
                <Text
                  style={{
                    color: "#B8D9C5",
                    fontSize: 12,
                    marginBottom: 10,
                  }}
                >
                  Duration: {completedParams.duration}
                </Text>

                <Text
                  style={{
                    color: "#B8D9C5",
                    fontSize: 12,
                  }}
                >
                  Energy Used: {completedParams.energyUsed}
                </Text>
              </View>
            )}

            {/* OK BUTTON */}
            <Pressable
              onPress={handleCompletionOK}
              style={({ pressed }) => ({
                width: "100%",
                height: 49,
                backgroundColor: "#19F58C",
                borderRadius: 25,
                alignItems: "center",
                justifyContent: "center",
                marginTop: 23,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Text
                style={{
                  color: "#001B0D",
                  fontSize: 16,
                  fontWeight: "900",
                }}
              >
                OK
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <ScrollView
        contentContainerStyle={S.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={S.header}>
          <Pressable
            onPress={handleBack}
            style={S.backButton}
          >
            <ArrowLeft size={22} color="#19F58C" />
          </Pressable>

          <Text style={S.headerTitle}>
            Charging Session
          </Text>

          <View style={S.headerStatus}>
            <Signal size={17} color="#20F58C" />
            <View style={S.statusDot} />
          </View>
        </View>

        {/* STATION NAME */}
        <View style={S.stationHeader}>
          <Text style={S.stationName}>
            {stationName}
          </Text>

          <Text style={S.stationSubtitle}>
            Live charging information
          </Text>
        </View>

        {/* CIRCULAR CHARGING PROGRESS */}
        <View style={S.progressSection}>
          <View style={S.progressOuterGlow}>
            <View style={S.progressRing}>
              <View style={S.progressInner}>
                <Zap
                  size={37}
                  color="#19FF79"
                  fill="#19FF79"
                />

                <Text style={S.progressNumber}>
                  {progress}
                  <Text style={S.percent}>%</Text>
                </Text>

                <Text style={S.chargingLabel}>
                  {isCharging
                    ? "Charging..."
                    : "Ready to Charge"}
                </Text>

                <View style={S.progressDivider} />

                {/* ENERGY AND DURATION */}
                <View style={S.metricsRow}>
                  <View style={S.metric}>
                    <Zap size={19} color="#21F58D" />

                    <Text style={S.metricValue}>
                      {energy} kWh
                    </Text>

                    <Text style={S.metricLabel}>
                      Energy Delivered
                    </Text>
                  </View>

                  <View style={S.metricDivider} />

                  <View style={S.metric}>
                    <Clock size={19} color="#21F58D" />

                    <Text style={S.metricValue}>
                      {duration}
                    </Text>

                    <Text style={S.metricLabel}>
                      Duration
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* CHARGING STATUS CARD */}
        <View style={S.statusCard}>
          <View style={S.statusHeading}>
            <View
              style={[
                S.liveDot,
                !isCharging && S.stoppedDot,
              ]}
            />

            <Text style={S.statusTitle}>
              {isCharging
                ? "Charging in Progress"
                : "Ready to Start Charging"}
            </Text>
          </View>

          <Text style={S.statusDescription}>
            {isCharging
              ? "Please do not unplug the charger."
              : "Connect your vehicle and start your charging session."}
          </Text>

          {/* START CHARGING BUTTON */}
          {message ? (
            <Text style={{ color: "#FFB4B4", textAlign: "center", marginVertical: 8 }}>
              {message}
            </Text>
          ) : null}

          {!isCharging && (
            <Pressable
              onPress={handleStartCharging}
              style={({ pressed }) => [
                {
                  minHeight: 50,
                  width: "100%",
                  borderRadius: 28,
                  borderWidth: 1.5,
                  borderColor: "#20F58C",
                  backgroundColor: "rgba(0,245,138,0.12)",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  marginTop: 15,
                  paddingHorizontal: 15,
                },
                pressed && { opacity: 0.75 },
              ]}
            >
              <Play
                size={19}
                color="#20F58C"
                fill="#20F58C"
              />

              <Text
                style={{
                  color: "#20F58C",
                  fontSize: 15,
                  fontWeight: "900",
                }}
              >
                Start Charging
              </Text>
            </Pressable>
          )}

          {/* STOP CHARGING BUTTON */}
          {isCharging && (
            <>
              <Text style={S.statusDescription}>
                Your vehicle is currently charging.
              </Text>

              <Pressable
                style={({ pressed }) => [
                  S.stopButton,
                  pressed && S.buttonPressed,
                ]}
                onPress={handleStopCharging}
              >
                <Square
                  size={15}
                  color="#FFFFFF"
                  fill="#FFFFFF"
                />

                <Text style={S.stopButtonText}>
                  Stop Charging
                </Text>
              </Pressable>
            </>
          )}
        </View>

        {/* LIVE GRAPH CARD */}
        <View style={S.graphCard}>
          <View style={S.graphHeader}>
            <View style={S.graphTitleRow}>
              <Activity size={19} color="#20F58C" />

              <Text style={S.graphTitle}>
                Live Graph
              </Text>
            </View>

            <TrendingUp size={19} color="#20F58C" />
          </View>

          <View style={S.chartContainer}>
            <Svg
              width="100%"
              height="145"
              viewBox="0 0 320 145"
              preserveAspectRatio="none"
            >
              <Defs>
                <SvgGradient
                  id="graphGlow"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <Stop
                    offset="0"
                    stopColor="#20FF88"
                    stopOpacity="0.32"
                  />

                  <Stop
                    offset="1"
                    stopColor="#20FF88"
                    stopOpacity="0"
                  />
                </SvgGradient>
              </Defs>

              {/* GRID LINES */}
              <Path
                d="M0 30 H320 M0 65 H320 M0 100 H320"
                stroke="#17643D"
                strokeWidth="1"
                strokeDasharray="4 5"
              />

              {/* GRAPH AREA */}
              {isCharging && (
                <>
                  <Path
                    d="M8 112 L52 92 L98 82 L145 63 L190 69 L235 50 L278 46 L312 30 L312 130 L8 130 Z"
                    fill="url(#graphGlow)"
                  />

                  <Path
                    d="M8 112 L52 92 L98 82 L145 63 L190 69 L235 50 L278 46 L312 30"
                    stroke="#24FF8B"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {[
                    [8, 112],
                    [52, 92],
                    [98, 82],
                    [145, 63],
                    [190, 69],
                    [235, 50],
                    [278, 46],
                    [312, 30],
                  ].map(([cx, cy], index) => (
                    <Circle
                      key={index}
                      cx={cx}
                      cy={cy}
                      r="4"
                      fill="#B9FFD6"
                      stroke="#20FF88"
                      strokeWidth="2"
                    />
                  ))}
                </>
              )}
            </Svg>
          </View>

          <View style={S.graphLabels}>
            <Text style={S.graphLabel}>0 min</Text>
            <Text style={S.graphLabel}>10 min</Text>
            <Text style={S.graphLabel}>20 min</Text>
            <Text style={S.graphLabel}>30 min</Text>
          </View>
        </View>

        {/* EXTRA SESSION INFORMATION */}
        <View style={S.sessionInfoCard}>
          <View style={S.infoRow}>
            <MapPin size={17} color="#21F58D" />

            <Text style={S.infoLabel}>
              Station
            </Text>

            <Text style={S.infoValue}>
              {stationName}
            </Text>
          </View>

          <View style={S.infoRow}>
            <BatteryCharging size={17} color="#21F58D" />

            <Text style={S.infoLabel}>
              Charging Level
            </Text>

            <Text style={S.infoValue}>
              {progress}%
            </Text>
          </View>

          <View style={S.infoRow}>
            <Zap size={17} color="#21F58D" />

            <Text style={S.infoLabel}>
              Energy Delivered
            </Text>

            <Text style={S.infoValue}>
              {energy} kWh
            </Text>
          </View>
        </View>

        {/* FOOTER */}
        <Text style={S.footerText}>
          Power your journey with EVConnect
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
