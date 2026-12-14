import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

const STEPS = ["Category", "Brand", "Model", "Details"];

interface Props {
  currentStep: number;
}

export default function VehicleRegistrationStepper({
  currentStep,
}: Props) {
  return (
    <View style={stepperStyles.wrapper}>
      <Text style={stepperStyles.caption}>
        VEHICLE REGISTRATION · 0{currentStep} / 04
      </Text>

      <View style={stepperStyles.container}>
        {STEPS.map((step, index) => {
          const stepNumber = index + 1;
          const active = stepNumber <= currentStep;

          return (
            <React.Fragment key={step}>
              <View style={stepperStyles.step}>
                <View
                  style={[
                    stepperStyles.circle,
                    active && stepperStyles.activeCircle,
                  ]}
                >
                  <Text
                    style={[
                      stepperStyles.number,
                      active && stepperStyles.activeNumber,
                    ]}
                  >
                    {stepNumber}
                  </Text>
                </View>

                <Text
                  style={[
                    stepperStyles.label,
                    active && stepperStyles.activeLabel,
                  ]}
                >
                  {step}
                </Text>
              </View>

              {index !== STEPS.length - 1 && (
                <View
                  style={[
                    stepperStyles.line,
                    stepNumber < currentStep &&
                      stepperStyles.activeLine,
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

const stepperStyles = StyleSheet.create({
  wrapper: {
    marginTop: 12,
    marginBottom: 25,
    paddingHorizontal: 4,
  },

  caption: {
    color: "#718174",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.1,
    textAlign: "center",
    marginBottom: 14,
  },

  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "100%",
  },

  step: {
    alignItems: "center",
    flex: 1,
  },

  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: "#A8B9AA",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  activeCircle: {
    backgroundColor: "#55B96B",
    borderColor: "#55B96B",
  },

  number: {
    color: "#718174",
    fontSize: 12,
    fontWeight: "800",
  },

  activeNumber: {
    color: "#FFFFFF",
  },

  label: {
    color: "#718174",
    fontSize: 10,
    marginTop: 7,
    fontWeight: "500",
  },

  activeLabel: {
    color: "#26352A",
    fontWeight: "800",
  },

  line: {
    height: 2,
    backgroundColor: "#D8E9DB",
    flex: 0.65,
    marginTop: 16,
  },

  activeLine: {
    backgroundColor: "#55B96B",
  },
});