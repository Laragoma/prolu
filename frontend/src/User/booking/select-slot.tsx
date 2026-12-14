import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  createBooking,
  getSlots,
  listStations,
  type Slot,
  type Station,
} from "../../services/api/bookings";
import { styles } from "./select-slot.styles";

type TabKey = "connectors" | "date" | "time";
type TimeField = "start" | "end";
type PeriodType = "AM" | "PM";

interface WheelItem {
  id: string;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}

interface DateOption {
  id: string;
  dayLabel: string;
  dateNum: string;
  monthLabel: string;
  fullDate: string;
  isToday?: boolean;
}

interface HalfHourSlot {
  id: string; // "HH:MM" 24h (00:00 .. 23:30)
  hour12: string;
  minute: "00" | "30";
  period: PeriodType;
  displayLabel: string;
  minutesFromMidnight: number;
  availableBays: number;
  isPastToday: boolean;
}

// Non-looping 12-hour options & minimum 30-minute gap (:00 and :30 only)
const MANUAL_HOURS_12 = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
];
const HALF_HOUR_MINUTES: ("00" | "30")[] = ["00", "30"];
const PERIODS: PeriodType[] = ["AM", "PM"];

const SERVICE_FEE_INR = 10;

const ITEM_HEIGHT = 48;
const VISIBLE_ROWS = 3;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ROWS;

function getCurrentIstInfo() {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const istDate = new Date(utcMs + 5.5 * 3600000);
  const hours = istDate.getHours();
  const minutes = istDate.getMinutes();
  const formattedTime = istDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return {
    istDate,
    minutesFromMidnight: hours * 60 + minutes,
    formattedClock: `${formattedTime.toUpperCase()} IST`,
  };
}

function buildIstDates(): DateOption[] {
  const { istDate } = getCurrentIstInfo();
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return Array.from({ length: 4 }, (_, idx) => {
    const d = new Date(istDate);
    d.setDate(istDate.getDate() + idx);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const dayName = dayNames[d.getDay()];
    const monthLabel = monthNames[d.getMonth()];

    return {
      id: `${yyyy}-${mm}-${dd}`,
      dayLabel: idx === 0 ? "Today" : dayName,
      dateNum: dd,
      monthLabel,
      fullDate: `${dayName}, ${dd} ${monthLabel} ${yyyy}`,
      isToday: idx === 0,
    };
  });
}

// The 48 half-hour slots of one day, with the server's free charger counts
function buildFullDayHalfHourSlots(day: Slot[]): HalfHourSlot[] {
  const byTime = new Map(day.map((slot) => [slot.time, slot]));

  return Array.from({ length: 48 }, (_, halfHourIdx) => {
    const minutesFromMidnight = halfHourIdx * 30;
    const h24 = Math.floor(minutesFromMidnight / 60);
    const minute: "00" | "30" = minutesFromMidnight % 60 === 30 ? "30" : "00";
    const id = `${String(h24).padStart(2, "0")}:${minute}`;
    const period: PeriodType = h24 >= 12 ? "PM" : "AM";
    const hour12 = String(h24 % 12 === 0 ? 12 : h24 % 12);

    return {
      id,
      hour12,
      minute,
      period,
      displayLabel: `${hour12.padStart(2, "0")}:${minute} ${period}`,
      minutesFromMidnight,
      availableBays: byTime.get(id)?.free ?? 0,
      isPastToday: byTime.get(id)?.past ?? false,
    };
  });
}

function to24Hour(hour12: string, minute: string, period: PeriodType): string {
  let h = Number(hour12);
  if (period === "AM" && h === 12) h = 0;
  if (period === "PM" && h !== 12) h += 12;
  return `${String(h).padStart(2, "0")}:${minute}`;
}

function minutesFrom24h(time24: string): number {
  const [hStr, mStr] = time24.split(":");
  return Number(hStr) * 60 + Number(mStr);
}

function format24hTo12hLabel(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h24 = Number(hStr);
  const period: PeriodType = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${mStr} ${period}`;
}

function parse24hToManualParts(time24: string): {
  hourIdx: number;
  minuteIdx: number;
  periodIdx: number;
} {
  const [hStr, mStr] = time24.split(":");
  const h24 = Number(hStr);
  const period: PeriodType = h24 >= 12 ? "PM" : "AM";
  const h12 = String(h24 % 12 === 0 ? 12 : h24 % 12);
  const min: "00" | "30" = mStr === "30" ? "30" : "00";

  return {
    hourIdx: Math.max(0, MANUAL_HOURS_12.indexOf(h12)),
    minuteIdx: Math.max(0, HALF_HOUR_MINUTES.indexOf(min)),
    periodIdx: Math.max(0, PERIODS.indexOf(period)),
  };
}

function formatDurationMinutes(totalMins: number): string {
  const safeMins = Math.max(30, totalMins);
  const hrs = Math.floor(safeMins / 60);
  const rem = safeMins % 60;
  if (hrs > 0 && rem > 0) return `${hrs}h ${rem}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${rem} min`;
}

function formatMinutesTo24h(totalMins: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 30, totalMins));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${m === 30 ? "30" : "00"}`;
}

interface WheelPickerProps {
  items: WheelItem[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  disabled?: boolean;
}

function WheelPicker({
  items,
  selectedIndex,
  onSelectIndex,
  disabled = false,
}: WheelPickerProps) {
  const scrollRef = useRef<ScrollView>(null);
  const isUserScrollingRef = useRef(false);

  useEffect(() => {
    if (isUserScrollingRef.current) return;
    const clamped = Math.max(0, Math.min(items.length - 1, selectedIndex));
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: clamped * ITEM_HEIGHT,
        animated: true,
      });
    }, 0);
    return () => clearTimeout(timer);
  }, [selectedIndex, items.length]);

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    isUserScrollingRef.current = false;
    if (disabled || items.length === 0) return;
    const offsetY = e.nativeEvent.contentOffset.y;
    const rawIdx = Math.round(offsetY / ITEM_HEIGHT);
    const clampedIdx = Math.max(0, Math.min(items.length - 1, rawIdx));
    if (clampedIdx !== selectedIndex) {
      onSelectIndex(clampedIdx);
    }
    scrollRef.current?.scrollTo({
      y: clampedIdx * ITEM_HEIGHT,
      animated: true,
    });
  };

  return (
    <View
      style={[styles.wheelWrapper, disabled && styles.wheelWrapperGreyedOut]}
      pointerEvents={disabled ? "none" : "auto"}
    >
      <View
        pointerEvents="none"
        style={[
          styles.wheelHighlightBand,
          disabled && styles.wheelHighlightBandDisabled,
        ]}
      />

      <ScrollView
        ref={scrollRef}
        nestedScrollEnabled
        scrollEnabled={!disabled}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onScrollBeginDrag={() => {
          isUserScrollingRef.current = true;
        }}
        onMomentumScrollEnd={handleMomentumEnd}
        contentContainerStyle={{
          paddingVertical: ITEM_HEIGHT,
        }}
      >
        {items.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <Pressable
              key={item.id}
              disabled={disabled}
              onPress={() => {
                isUserScrollingRef.current = false;
                onSelectIndex(idx);
                scrollRef.current?.scrollTo({
                  y: idx * ITEM_HEIGHT,
                  animated: true,
                });
              }}
              style={styles.wheelItem}
            >
              <Text
                style={[
                  styles.wheelItemText,
                  isSelected && styles.wheelItemTextSelected,
                  (disabled || item.disabled) && styles.wheelTextGreyed,
                ]}
              >
                {item.label}
              </Text>
              {item.sublabel ? (
                <Text
                  style={[
                    styles.wheelSubText,
                    isSelected && styles.wheelSubTextSelected,
                    (disabled || item.disabled) && styles.wheelSubTextGreyed,
                  ]}
                >
                  {item.sublabel}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function BookSlotScreen() {
  const router = useRouter();

  const istDates = useMemo(() => buildIstDates(), []);
  const istNow = useMemo(() => getCurrentIstInfo(), []);

  const [activeTab, setActiveTab] = useState<TabKey>("connectors");
  const [activeTimeField, setActiveTimeField] = useState<TimeField>("start");

  const [connectorIndex, setConnectorIndex] = useState<number>(0);
  const [dateIndex, setDateIndex] = useState<number>(0);

  // Full-day (48 half-hour slots: 00:00 .. 23:30) preset slot indices
  const [startSlotIndex, setStartSlotIndex] = useState<number>(18); // "09:00 AM"
  const [endSlotIndex, setEndSlotIndex] = useState<number>(19); // "09:30 AM" (+30 min)

  // Manual Time state (full 12h + :00/:30 + AM/PM = full 24h coverage, 30-min gap)
  const [isManualTime, setIsManualTime] = useState<boolean>(false);

  const [manualStartHourIdx, setManualStartHourIdx] = useState<number>(8); // 9
  const [manualStartMinIdx, setManualStartMinIdx] = useState<number>(0); // 00
  const [manualStartPeriodIdx, setManualStartPeriodIdx] = useState<number>(0); // AM

  const [manualEndHourIdx, setManualEndHourIdx] = useState<number>(8); // 9
  const [manualEndMinIdx, setManualEndMinIdx] = useState<number>(1); // 30
  const [manualEndPeriodIdx, setManualEndPeriodIdx] = useState<number>(0); // AM

  const params = useLocalSearchParams<{ stationId?: string; id?: string }>();
  const [stations, setStations] = useState<Station[]>([]);
  const [daySlots, setDaySlots] = useState<Slot[]>([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const station: Station | undefined = stations[connectorIndex];
  const selectedDate = istDates[dateIndex] ?? istDates[0];

  useEffect(() => {
    listStations()
      .then((data) => {
        setStations(data);
        const wanted = data.findIndex((s) => String(s.dbId) === (params.stationId ?? params.id));
        setConnectorIndex(Math.max(0, wanted));
        if (data.length === 0) setMessage("No stations are open for booking right now.");
      })
      .catch((error) => setMessage(error?.message ?? "Unable to load stations."));
  }, [params.stationId, params.id]);

  const stationId = station?.dbId;

  useEffect(() => {
    setDaySlots([]);
    if (!stationId) return;
    let current = true;
    getSlots(stationId, selectedDate.id)
      .then((data) => {
        if (!current) return;
        setDaySlots(data);
        setMessage("");
      })
      .catch((error) => {
        if (current) setMessage(error?.message ?? "Unable to load slots.");
      });
    return () => {
      current = false;
    };
  }, [stationId, selectedDate.id]);

  const fullDaySlots: HalfHourSlot[] = useMemo(
    () => buildFullDayHalfHourSlots(daySlots),
    [daySlots]
  );

  // Sync preset Start & End slots when station or date changes (minimum 30-min gap)
  useEffect(() => {
    const firstOpenIdx = fullDaySlots.findIndex(
      (s) => s.availableBays > 0 && !s.isPastToday
    );
    const validStart = firstOpenIdx >= 0 ? firstOpenIdx : 18;
    const validEnd = Math.min(fullDaySlots.length - 1, validStart + 1);

    setStartSlotIndex(validStart);
    setEndSlotIndex(validEnd);
  }, [fullDaySlots]);

  const handleSelectPresetSlotIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(fullDaySlots.length - 1, idx));
    if (activeTimeField === "start") {
      setStartSlotIndex(clamped);
      const minEndIdx = Math.min(fullDaySlots.length - 1, clamped + 1);
      if (endSlotIndex < minEndIdx) {
        setEndSlotIndex(minEndIdx);
      }
    } else {
      const minEndIdx = Math.min(fullDaySlots.length - 1, startSlotIndex + 1);
      if (clamped < minEndIdx) {
        Alert.alert(
          "Minimum 30-Min Gap",
          "End time must be at least 30 minutes after the start time."
        );
        setEndSlotIndex(minEndIdx);
      } else {
        setEndSlotIndex(clamped);
      }
    }
  };

  const manualStart24h = to24Hour(
    MANUAL_HOURS_12[manualStartHourIdx] ?? "9",
    HALF_HOUR_MINUTES[manualStartMinIdx] ?? "00",
    PERIODS[manualStartPeriodIdx] ?? "AM"
  );

  const manualEnd24h = to24Hour(
    MANUAL_HOURS_12[manualEndHourIdx] ?? "9",
    HALF_HOUR_MINUTES[manualEndMinIdx] ?? "30",
    PERIODS[manualEndPeriodIdx] ?? "AM"
  );

  const handleToggleManualMode = () => {
    setIsManualTime((prev) => {
      const next = !prev;
      if (next && fullDaySlots.length > 0) {
        const sSlot = fullDaySlots[startSlotIndex] ?? fullDaySlots[0];
        const eSlot =
          fullDaySlots[endSlotIndex] ??
          fullDaySlots[Math.min(fullDaySlots.length - 1, startSlotIndex + 1)];

        const sParts = parse24hToManualParts(sSlot.id);
        setManualStartHourIdx(sParts.hourIdx);
        setManualStartMinIdx(sParts.minuteIdx);
        setManualStartPeriodIdx(sParts.periodIdx);

        const sMins = minutesFrom24h(sSlot.id);
        const eMins = minutesFrom24h(eSlot.id);
        const validEnd24 =
          eMins - sMins >= 30
            ? eSlot.id
            : formatMinutesTo24h(Math.min(23 * 60 + 30, sMins + 30));

        const eParts = parse24hToManualParts(validEnd24);
        setManualEndHourIdx(eParts.hourIdx);
        setManualEndMinIdx(eParts.minuteIdx);
        setManualEndPeriodIdx(eParts.periodIdx);
      }
      return next;
    });
  };

  const handleManualStartChange = (
    nextH: number,
    nextM: number,
    nextP: number
  ) => {
    setManualStartHourIdx(nextH);
    setManualStartMinIdx(nextM);
    setManualStartPeriodIdx(nextP);

    const newStart24 = to24Hour(
      MANUAL_HOURS_12[nextH] ?? "9",
      HALF_HOUR_MINUTES[nextM] ?? "00",
      PERIODS[nextP] ?? "AM"
    );
    const startMins = minutesFrom24h(newStart24);
    const currentEndMins = minutesFrom24h(manualEnd24h);

    if (currentEndMins - startMins < 30) {
      const enforcedEnd24 = formatMinutesTo24h(startMins + 30);
      const parts = parse24hToManualParts(enforcedEnd24);
      setManualEndHourIdx(parts.hourIdx);
      setManualEndMinIdx(parts.minuteIdx);
      setManualEndPeriodIdx(parts.periodIdx);
    }
  };

  const handleManualEndChange = (
    nextH: number,
    nextM: number,
    nextP: number
  ) => {
    const newEnd24 = to24Hour(
      MANUAL_HOURS_12[nextH] ?? "9",
      HALF_HOUR_MINUTES[nextM] ?? "30",
      PERIODS[nextP] ?? "AM"
    );
    const startMins = minutesFrom24h(manualStart24h);
    const endMins = minutesFrom24h(newEnd24);

    if (endMins - startMins < 30) {
      Alert.alert(
        "Minimum 30-Min Gap",
        "End time must be at least 30 minutes after the start time."
      );
      const enforcedEnd24 = formatMinutesTo24h(startMins + 30);
      const parts = parse24hToManualParts(enforcedEnd24);
      setManualEndHourIdx(parts.hourIdx);
      setManualEndMinIdx(parts.minuteIdx);
      setManualEndPeriodIdx(parts.periodIdx);
      return;
    }

    setManualEndHourIdx(nextH);
    setManualEndMinIdx(nextM);
    setManualEndPeriodIdx(nextP);
  };

  const start24h = isManualTime
    ? manualStart24h
    : fullDaySlots[startSlotIndex]?.id ?? "09:00";
  const end24h = isManualTime
    ? manualEnd24h
    : fullDaySlots[endSlotIndex]?.id ?? "09:30";

  const startLabel = `${format24hTo12hLabel(start24h)} IST`;
  const endLabel = `${format24hTo12hLabel(end24h)} IST`;

  const gapMinutes = useMemo(() => {
    return minutesFrom24h(end24h) - minutesFrom24h(start24h);
  }, [start24h, end24h]);

  const hasValidGap = gapMinutes >= 30;

  const slotAvailabilityStatus = useMemo(() => {
    if (!hasValidGap) {
      return {
        availableBays: 0,
        label: "Min 30m Gap",
        isOpen: false,
      };
    }

    const startMins = minutesFrom24h(start24h);
    const isPast =
      Boolean(selectedDate.isToday) && startMins <= istNow.minutesFromMidnight;

    if (isPast) {
      return { availableBays: 0, label: "Passed (IST)", isOpen: false };
    }

    const endMins = minutesFrom24h(end24h);
    const covered = fullDaySlots.filter(
      (s) => s.minutesFromMidnight >= startMins && s.minutesFromMidnight < endMins
    );
    const bays = covered.length ? Math.min(...covered.map((s) => s.availableBays)) : 0;
    return {
      availableBays: bays,
      label: bays > 0 ? `${bays} Available` : "Full",
      isOpen: bays > 0,
    };
  }, [
    hasValidGap,
    start24h,
    end24h,
    selectedDate.isToday,
    istNow.minutesFromMidnight,
    fullDaySlots,
  ]);

  const connectorWheelItems: WheelItem[] = useMemo(
    () =>
      stations.map((s) => ({
        id: String(s.dbId),
        label: s.name,
        sublabel: `${s.type} ${s.capacity} kW · ₹${s.price}/kWh · ${s.total} chargers`,
      })),
    [stations]
  );

  const dateWheelItems: WheelItem[] = useMemo(
    () =>
      istDates.map((d) => ({
        id: d.id,
        label: `${d.dayLabel}, ${d.dateNum} ${d.monthLabel}`,
        sublabel: `${d.fullDate} (IST)`,
      })),
    [istDates]
  );

  // Full 24-hour (48 half-hour slots: 12:00 AM .. 11:30 PM) with live bay availability
  const timeSlotWheelItems: WheelItem[] = useMemo(
    () =>
      fullDaySlots.map((slot) => {
        const isOpen = slot.availableBays > 0 && !slot.isPastToday;
        const statusText = slot.isPastToday
          ? "Passed"
          : isOpen
          ? `${slot.availableBays} of ${station?.total ?? 0} chargers free`
          : "Full";

        return {
          id: slot.id,
          label: `${slot.displayLabel} IST`,
          sublabel: statusText,
          disabled: !isOpen,
        };
      }),
    [fullDaySlots, station?.total]
  );

  const manualHourWheelItems: WheelItem[] = useMemo(
    () => MANUAL_HOURS_12.map((h) => ({ id: h, label: h.padStart(2, "0") })),
    []
  );

  const manualMinuteWheelItems: WheelItem[] = useMemo(
    () =>
      HALF_HOUR_MINUTES.map((m) => ({
        id: m,
        label: m,
        sublabel: "30m gap",
      })),
    []
  );

  const manualPeriodWheelItems: WheelItem[] = useMemo(
    () => PERIODS.map((p) => ({ id: p, label: p })),
    []
  );

  // Same formula as the server, which sets the real price
  const estimate = useMemo(() => {
    const durationMins = Math.max(30, gapMinutes);
    const energy = ((station?.capacity ?? 0) * durationMins) / 60;

    return {
      energyKwh: Number(energy.toFixed(1)),
      durationLabel: formatDurationMinutes(durationMins),
      cost: Number((energy * (station?.price ?? 0)).toFixed(2)),
    };
  }, [gapMinutes, station]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/(tabs)" as any);
    }
  };

  // Messages are written on the screen because Alert does nothing on web
  const handleProceed = () => {
    if (!hasValidGap) {
      setMessage("End time must be at least 30 minutes after the start time.");
      return;
    }

    if (!slotAvailabilityStatus.isOpen) {
      setMessage(
        `${startLabel} is not available on ${selectedDate.dayLabel}. Please choose another slot.`
      );
      return;
    }

    if (!station || saving) return;
    if (gapMinutes > 480) {
      setMessage("A booking can be 8 hours at most.");
      return;
    }
    setSaving(true);
    setMessage("");
    createBooking({
      stationId: station.dbId,
      date: selectedDate.id,
      startTime: start24h,
      durationMinutes: gapMinutes,
      connectorType: station.type,
    })
      .then(() => router.replace("/Users/(tabs)/my-bookings" as any))
      .catch((error) => setMessage(error?.message ?? "Booking failed."))
      .finally(() => setSaving(false));
  };

  const currentManualH =
    activeTimeField === "start" ? manualStartHourIdx : manualEndHourIdx;
  const currentManualM =
    activeTimeField === "start" ? manualStartMinIdx : manualEndMinIdx;
  const currentManualP =
    activeTimeField === "start" ? manualStartPeriodIdx : manualEndPeriodIdx;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#082E19" />

      {/* Forest Green Header */}
      <LinearGradient
        colors={["#082E19", "#10532E", "#197542"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </Pressable>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Book a Slot</Text>
            <Text style={styles.headerSubtitle}>
              {station ? `${station.name} · ${station.location}` : "Choose a station"}
            </Text>
          </View>
          <View style={styles.istBadge}>
            <Ionicons name="time-outline" size={12} color="#86EFAC" />
            <Text style={styles.istBadgeText}>IST (UTC+5:30)</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Main Content */}
      <ScrollView
        style={styles.sheet}
        contentContainerStyle={styles.sheetContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Segmented Tabs: Connectors | Date | Time */}
        <View style={styles.topTabsBar}>
          {(
            [
              { key: "connectors", label: "Station" },
              { key: "date", label: "Date" },
              { key: "time", label: "Time" },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.topTabItem, isActive && styles.topTabItemActive]}
              >
                <Text
                  style={[
                    styles.topTabText,
                    isActive && styles.topTabTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
                {isActive ? <View style={styles.topTabIndicator} /> : null}
              </Pressable>
            );
          })}
        </View>

        {/* Active Selection & Status Banner */}
        <View style={styles.selectionBanner}>
          <View style={styles.selectionTextCol}>
            <Text style={styles.selectionBannerText}>
              {station?.name ?? "No station"} ({station?.capacity ?? 0} kW) ·{" "}
              {selectedDate.dayLabel}, {selectedDate.dateNum}{" "}
              {selectedDate.monthLabel}
            </Text>
            <Text style={styles.windowRangeText}>
              {startLabel} → {endLabel} ({estimate.durationLabel} · min 30m gap)
            </Text>
            <Text style={styles.istClockSub}>
              India Time: {istNow.formattedClock} · Full 24h (30m step)
              {isManualTime ? " · Manual Mode" : " · Slot Wheel"}
            </Text>
          </View>
          <View
            style={[
              styles.statusPill,
              slotAvailabilityStatus.isOpen
                ? styles.statusPillAvailable
                : styles.statusPillBusy,
            ]}
          >
            <Text
              style={[
                styles.statusPillText,
                slotAvailabilityStatus.isOpen
                  ? styles.statusTextAvailable
                  : styles.statusTextBusy,
              ]}
            >
              {slotAvailabilityStatus.label}
            </Text>
          </View>
        </View>

        {/* Wheel Picker Section */}
        <View style={styles.pickerSection}>
          {activeTab === "connectors" && (
            <WheelPicker
              items={connectorWheelItems}
              selectedIndex={connectorIndex}
              onSelectIndex={setConnectorIndex}
            />
          )}

          {activeTab === "date" && (
            <WheelPicker
              items={dateWheelItems}
              selectedIndex={dateIndex}
              onSelectIndex={setDateIndex}
            />
          )}

          {activeTab === "time" && (
            <View>
              {/* Start Time & End Time Selector Cards */}
              <View style={styles.startEndRow}>
                <Pressable
                  onPress={() => setActiveTimeField("start")}
                  style={[
                    styles.timeRangeBox,
                    activeTimeField === "start" && styles.timeRangeBoxActive,
                  ]}
                >
                  <Text style={styles.timeRangeLabel}>START TIME</Text>
                  <Text
                    style={[
                      styles.timeRangeValue,
                      activeTimeField === "start" &&
                        styles.timeRangeValueActive,
                    ]}
                  >
                    {startLabel}
                  </Text>
                </Pressable>

                <View style={styles.rangeArrowWrap}>
                  <Ionicons name="arrow-forward" size={16} color="#15803D" />
                </View>

                <Pressable
                  onPress={() => setActiveTimeField("end")}
                  style={[
                    styles.timeRangeBox,
                    activeTimeField === "end" && styles.timeRangeBoxActive,
                  ]}
                >
                  <Text style={styles.timeRangeLabel}>END TIME</Text>
                  <Text
                    style={[
                      styles.timeRangeValue,
                      activeTimeField === "end" && styles.timeRangeValueActive,
                    ]}
                  >
                    {endLabel}
                  </Text>
                </Pressable>
              </View>

              {/* Header Bar inside Time Tab with Manual Option Toggle */}
              <View style={styles.timeModeBar}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.timeModeTitle}>
                    Available Slots ·{" "}
                    {activeTimeField === "start" ? "Start Time" : "End Time"}
                  </Text>
                  <Text style={styles.timeModeSub}>
                    {isManualTime
                      ? "Greyed out while Manual option is selected"
                      : "Full 24h · 30-min intervals · Min 30-min gap"}
                  </Text>
                </View>

                <Pressable
                  onPress={handleToggleManualMode}
                  style={({ pressed }) => [
                    styles.manualToggleBtn,
                    isManualTime && styles.manualToggleBtnActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={isManualTime ? "options" : "create-outline"}
                    size={14}
                    color={isManualTime ? "#FFFFFF" : "#15803D"}
                  />
                  <Text
                    style={[
                      styles.manualToggleText,
                      isManualTime && styles.manualToggleTextActive,
                    ]}
                  >
                    {isManualTime ? "Manual Selected" : "Manual"}
                  </Text>
                </Pressable>
              </View>

              {/* Preset Available Slots Wheel (Full 24h, greys out when Manual is selected) */}
              <View
                style={[
                  styles.slotWheelContainer,
                  isManualTime && styles.slotWheelContainerGreyed,
                ]}
              >
                <WheelPicker
                  items={timeSlotWheelItems}
                  selectedIndex={
                    activeTimeField === "start" ? startSlotIndex : endSlotIndex
                  }
                  onSelectIndex={handleSelectPresetSlotIndex}
                  disabled={isManualTime}
                />
              </View>

              {/* Manual Start/End Time Picker (Full 12h + :00/:30 + AM/PM, 30-min gap) */}
              {isManualTime ? (
                <View style={styles.manualCard}>
                  <View style={styles.manualCardHeader}>
                    <Text style={styles.manualCardTitle}>
                      Manual{" "}
                      {activeTimeField === "start" ? "Start Time" : "End Time"}{" "}
                      (Min 30m gap)
                    </Text>
                    <View style={styles.manualBadge}>
                      <Text style={styles.manualBadgeText}>IST</Text>
                    </View>
                  </View>

                  <View style={styles.tripleWheelRow}>
                    <View style={styles.wheelCol}>
                      <Text style={styles.wheelColLabel}>Hour</Text>
                      <WheelPicker
                        items={manualHourWheelItems}
                        selectedIndex={currentManualH}
                        onSelectIndex={(hIdx) => {
                          if (activeTimeField === "start") {
                            handleManualStartChange(
                              hIdx,
                              manualStartMinIdx,
                              manualStartPeriodIdx
                            );
                          } else {
                            handleManualEndChange(
                              hIdx,
                              manualEndMinIdx,
                              manualEndPeriodIdx
                            );
                          }
                        }}
                      />
                    </View>

                    <View style={styles.wheelCol}>
                      <Text style={styles.wheelColLabel}>Min (30m)</Text>
                      <WheelPicker
                        items={manualMinuteWheelItems}
                        selectedIndex={currentManualM}
                        onSelectIndex={(mIdx) => {
                          if (activeTimeField === "start") {
                            handleManualStartChange(
                              manualStartHourIdx,
                              mIdx,
                              manualStartPeriodIdx
                            );
                          } else {
                            handleManualEndChange(
                              manualEndHourIdx,
                              mIdx,
                              manualEndPeriodIdx
                            );
                          }
                        }}
                      />
                    </View>

                    <View style={styles.wheelCol}>
                      <Text style={styles.wheelColLabel}>AM / PM</Text>
                      <WheelPicker
                        items={manualPeriodWheelItems}
                        selectedIndex={currentManualP}
                        onSelectIndex={(pIdx) => {
                          if (activeTimeField === "start") {
                            handleManualStartChange(
                              manualStartHourIdx,
                              manualStartMinIdx,
                              pIdx
                            );
                          } else {
                            handleManualEndChange(
                              manualEndHourIdx,
                              manualEndMinIdx,
                              pIdx
                            );
                          }
                        }}
                      />
                    </View>
                  </View>
                </View>
              ) : null}
            </View>
          )}
        </View>

        {/* Telemetry Summary Row */}
        <View style={styles.statsRow}>
          <View style={styles.statChip}>
            <Ionicons
              name="battery-charging-outline"
              size={14}
              color="#15803D"
            />
            <Text style={styles.statChipText}>{estimate.energyKwh} kWh</Text>
          </View>
          <View style={styles.statChip}>
            <Ionicons name="time-outline" size={14} color="#15803D" />
            <Text style={styles.statChipText}>{estimate.durationLabel}</Text>
          </View>
          <View style={styles.statChip}>
            <Ionicons name="wallet-outline" size={14} color="#15803D" />
            <Text style={styles.statChipText}>₹{estimate.cost}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky CTA */}
      <View style={styles.footer}>
        {message ? (
          <Text style={{ color: "#B91C1C", textAlign: "center", marginBottom: 8 }}>
            {message}
          </Text>
        ) : null}
        <Pressable
          onPress={handleProceed}
          style={({ pressed }) => [styles.proceedBtn, pressed && styles.pressed]}
        >
          <LinearGradient
            colors={
              slotAvailabilityStatus.isOpen
                ? ["#0D3B22", "#166534"]
                : ["#6B7280", "#4B5563"]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.proceedGradient}
          >
            <Text style={styles.proceedText}>
              {slotAvailabilityStatus.isOpen
                ? `${saving ? "Booking..." : "Book slot"} · ₹${estimate.cost + SERVICE_FEE_INR} (pay later)`
                : "Select an Available Slot"}
            </Text>
          </LinearGradient>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}