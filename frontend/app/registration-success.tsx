import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

const GREEN = "#00F58A";
const DARK = "#071311";
const WHITE = "#FFFFFF";
const MUTED = "#D0DDD7";

export default function RegistrationSuccessScreen() {
  const handleLogin = () => {
    router.replace("/login" as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      <View style={styles.content}>

        {/* SUCCESS ICON */}
        <View style={styles.iconContainer}>
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <Text style={styles.checkMark}>✓</Text>
            </View>
          </View>
        </View>

        {/* TITLE */}
        <Text style={styles.title}>
          Registration{"\n"}Successfully
        </Text>

        {/* SUBTITLE */}
        <Text style={styles.subtitle}>
          Your account has been created successfully.
        </Text>

        {/* READY TO LOGIN BUTTON */}
        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          activeOpacity={0.85}
        >
          <Text style={styles.loginButtonText}>
            Ready to Login
          </Text>

          <Text style={styles.arrow}>
            →
          </Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },

  // SUCCESS ICON

  iconContainer: {
    width: 230,
    height: 230,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 35,
  },

  outerCircle: {
    width: 175,
    height: 175,
    borderRadius: 100,
    borderWidth: 5,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#09291E",

    shadowColor: GREEN,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.85,
    shadowRadius: 30,
    elevation: 20,
  },

  innerCircle: {
    width: 130,
    height: 130,
    borderRadius: 70,
    borderWidth: 5,
    borderColor: "#19C981",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#10412E",

    shadowColor: GREEN,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.6,
    shadowRadius: 18,
    elevation: 12,
  },

  checkMark: {
    fontSize: 82,
    color: GREEN,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: -5,

    textShadowColor: GREEN,
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 20,
  },

  // TITLE

  title: {
    fontSize: 32,
    fontWeight: "900",
    color: WHITE,
    textAlign: "center",
    lineHeight: 42,
    marginBottom: 20,
  },

  // SUBTITLE

  subtitle: {
    color: MUTED,
    fontSize: 16,
    lineHeight: 26,
    textAlign: "center",
    marginBottom: 55,
    paddingHorizontal: 10,
  },

  // LOGIN BUTTON

  loginButton: {
    width: "100%",
    height: 70,
    backgroundColor: GREEN,
    borderRadius: 22,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    shadowColor: GREEN,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.65,
    shadowRadius: 22,
    elevation: 15,
  },

  loginButtonText: {
    color: "#063522",
    fontSize: 18,
    fontWeight: "900",
  },

  arrow: {
    color: "#063522",
    fontSize: 25,
    marginLeft: 15,
    fontWeight: "bold",
  },
});