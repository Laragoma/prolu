
import React from "react";
import { View, Text, StyleSheet } from "react-native";

const STEPS = [
  "Category",
  "Country",
  "Brand",
  "Model",
  "Details",
  "Charging",
  "Confirm",
];

type Props = {
  currentStep: number;
};

export default function VehicleRegistrationStepper({
  currentStep,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.progressRow}>
        {STEPS.map((step, index) => {
          const number = index + 1;
          const completed = number < currentStep;
          const active = number === currentStep;
          const reached = number <= currentStep;

          return (
            <React.Fragment key={step}>
              <View style={styles.step}>
                <View
                  style={[
                    styles.circle,
                    active && styles.activeCircle,
                    completed && styles.completedCircle,
                  ]}
                >
                  <Text
                    style={[
                      styles.number,
                      reached && styles.activeNumber,
                    ]}
                  >
                    {completed ? "✓" : number}
                  </Text>
                </View>

                <Text
                  numberOfLines={1}
                  style={[
                    styles.label,
                    active && styles.activeLabel,
                    completed && styles.completedLabel,
                  ]}
                >
                  {step}
                </Text>
              </View>

              {index < STEPS.length - 1 && (
                <View
                  style={[
                    styles.connector,
                    completed && styles.activeConnector,
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingVertical: 12,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  step: {
    flex: 1,
    alignItems: "center",
    zIndex: 2,
  },
  circle: {
    width: 29,
    height: 29,
    borderRadius: 15,
    borderWidth: 1.8,
    borderColor: "#A9BCAF",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  activeCircle: {
    backgroundColor: "#55B96B",
    borderColor: "#55B96B",
  },
  completedCircle: {
    backgroundColor: "#EAF7EC",
    borderColor: "#55B96B",
  },
  number: {
    fontSize: 11,
    fontWeight: "700",
    color: "#718174",
  },
  activeNumber: {
    color: "#FFFFFF",
  },
  label: {
    fontSize: 9,
    color: "#89978C",
    marginTop: 7,
    fontWeight: "500",
    textAlign: "center",
  },
  activeLabel: {
    color: "#26352A",
    fontWeight: "800",
  },
  completedLabel: {
    color: "#398B4C",
    fontWeight: "700",
  },
  connector: {
    flex: 0.55,
    height: 2,
    backgroundColor: "#D8E9DB",
    marginTop: 13,
    marginHorizontal: -2,
  },
  activeConnector: {
    backgroundColor: "#55B96B",
  },
});
