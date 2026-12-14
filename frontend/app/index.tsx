
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  StatusBar,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect } from "expo-router";

import {
  Zap,
  MapPin,
  CarFront,
  ArrowRight,
} from "lucide-react-native";

export default function Index() {
  return <Redirect href={"/welcome" as any} />;
}


