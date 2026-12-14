
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  useWindowDimensions,
  Image,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { VehicleCategory, VehicleCategoryId } from "./types/VehicleCategory";
import { vehicleCategories } from "./data/vehicleCategories";
import { vehicleCategoryImages } from "./data/vehicleCategoryImages";

import vehicleTypesData from "../../../assets/vehicle_catalogue/vehicle_types/vehicle-types.json";import { styles } from "./VehicleCategoryScreen.styles";

const steps = ["Category", "Brand", "Model", "Details"];

export default function VehicleCategoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const { width } = useWindowDimensions();

  const [selectedCategory, setSelectedCategory] =
    useState<VehicleCategoryId | null>(null);

  // Two-column responsive layout.
  const cardWidth = (width - 52) / 2;

  const getParam = (
    value: string | string[] | undefined
  ): string => {
    if (Array.isArray(value)) {
      return value[0] || "";
    }

    return String(value || "");
  };

  const handleContinue = () => {
  if (!selectedCategory) {
    Alert.alert(
      "Select Vehicle Category",
      "Please select a vehicle category to continue."
    );
    return;
  }

  const mobile =
    getParam(params.mobile) ||
    getParam(params.phoneNumber);

  const email = getParam(params.email);

  const contact =
    getParam(params.contact) ||
    mobile ||
    email;

  const contactType =
    getParam(params.contactType) ||
    (mobile ? "mobile" : "email");

  const selectedItem = vehicleCategories.find(
    (item) => item.id === selectedCategory
  );

  const navigationParams = {
    accountType: "EV User",
    mobile,
    email,
    contact,
    contactType,
    category: selectedCategory,
    categoryName: selectedItem?.name || "",
  };

  console.log("Selected category:", selectedCategory);
  console.log("Navigation parameters:", navigationParams);

  try {
    router.push({
      pathname: "/Users/vehicle_registration/brand",
      params: navigationParams,
    } as any);
  } catch (error) {
    console.error("Navigation error:", error);

    Alert.alert(
      "Navigation Error",
      "Unable to open the vehicle brand selection page."
    );
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.replace("Users/user_registration")}
            style={styles.backButton}
            activeOpacity={0.8}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color="#173B2D"
            />
          </TouchableOpacity>

        {/* ADD VEHICLE HEADING */}
        <View style={styles.addVehicleHeader}>
          <View style={styles.addVehicleTextContainer}>
            <Text style={styles.addVehicleTitle}>
              Add Vehicle
            </Text>

            <Text style={styles.addVehicleSubtitle}>
              Let's get your EV connected. First, select
              your vehicle category.
            </Text>
          </View>
        </View>
        </View>

        {/* FOUR-STEP PROGRESS */}
        <View style={styles.progressContainer}>
          {steps.map((step, index) => {
            const isActive = index === 0;

            return (
              <React.Fragment key={step}>
                <View style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepCircle,
                      isActive && styles.activeStepCircle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepNumber,
                        isActive && styles.activeStepNumber,
                      ]}
                    >
                      {index + 1}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.stepLabel,
                      isActive && styles.activeStepLabel,
                    ]}
                  >
                    {step}
                  </Text>
                </View>

                {index !== steps.length - 1 && (
                  <View
                    style={[
                      styles.progressLine,
                      index === 0 && styles.activeProgressLine,
                    ]}
                  />
                )}
              </React.Fragment>
            );
          })}
        </View>

        {/* TITLE */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>
            What do you drive?
          </Text>

          <Text style={styles.subtitle}>
            Select one vehicle category to continue.
          </Text>
        </View>

        {/* VEHICLE IMAGE GRID */}
        <View style={styles.categoryContainer}>
          {vehicleCategories.map((item) => {
            const isSelected =
              selectedCategory === item.id;

            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.88}
                onPress={() =>
                  setSelectedCategory(item.id)
                }
                style={[
                  styles.categoryCard,
                  { width: cardWidth },
                  isSelected && styles.selectedCard,
                ]}
              >
                {/* SELECTED CHECKMARK */}
                {isSelected && (
                  <View style={styles.selectedBadge}>
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color="#FFFFFF"
                    />
                  </View>
                )}

                {/* ACTUAL VEHICLE PHOTOGRAPH */}
                <View
                  style={[
                    styles.imageContainer,
                    isSelected &&
                      styles.selectedImageContainer,
                  ]}
                >
                  <Image
                    source={vehicleCategoryImages[item.id]}
                    style={styles.categoryImage}
                    resizeMode="contain"
                  />
                </View>

                {/* CATEGORY NAME */}
                <Text style={styles.categoryTitle}>
                  {item.name}
                </Text>

                {/* CATEGORY DESCRIPTION */}
                <Text style={styles.categorySubtitle}>
                  {item.subtitle}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* CONTINUE BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleContinue}
          style={styles.continueButton}
        >
          <View style={styles.buttonContent}>
            <Text style={styles.continueText}>
              Continue
            </Text>

            <Ionicons
              name="arrow-forward"
              size={20}
              color="#FFFFFF"
            />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}




// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   ScrollView,
//   Alert,
//   useWindowDimensions,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {
//   useRouter,
//   useLocalSearchParams,
// } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";

// type VehicleCategory =
//   | "4-Wheelers"
//   | "2-Wheelers"
//   | "3-Wheelers"
//   | "Heavy Vehicles";

// const categories: {
//   title: VehicleCategory;
//   subtitle: string;
//   icon: keyof typeof Ionicons.glyphMap;
// }[] = [
//   {
//     title: "4-Wheelers",
//     subtitle: "Cars and SUVs",
//     icon: "car-sport-outline",
//   },
//   {
//     title: "2-Wheelers",
//     subtitle: "Bikes and Scooters",
//     icon: "bicycle-outline",
//   },
//   {
//     title: "3-Wheelers",
//     subtitle: "Auto Rickshaws",
//     icon: "car-outline",
//   },
//   {
//     title: "Heavy Vehicles",
//     subtitle: "Buses and Trucks",
//     icon: "bus-outline",
//   },
// ];

// const steps = ["Category", "Brand", "Model", "Details"];

// export default function VehicleCategoryScreen() {
//   const router = useRouter();
//   const params = useLocalSearchParams();
//   const { width } = useWindowDimensions();

//   const [selectedCategory, setSelectedCategory] =
//     useState<VehicleCategory | null>(null);

//   const cardWidth = (width - 56) / 2;

//   const getParam = (value: string | string[] | undefined) => {
//     if (Array.isArray(value)) {
//       return value[0] || "";
//     }
//     return String(value || "");
//   };

//   const handleContinue = () => {
//     if (!selectedCategory) {
//       Alert.alert(
//         "Select Vehicle Category",
//         "Please select a vehicle category to continue."
//       );
//       return;
//     }

//     // Fetch previously verified contact details
//     const mobile =
//       getParam(params.mobile) ||
//       getParam(params.phoneNumber);

//     const email = getParam(params.email);

//     const contact =
//       getParam(params.contact) ||
//       mobile ||
//       email;

//     const contactType =
//       getParam(params.contactType) ||
//       (mobile ? "mobile" : "email");

//     // Forward all registration details to Brand screen
//     router.push({
//       pathname: "/Users/vehicle_registration/brand" as any,
//       params: {
//         ...params,
//         accountType: "EV User",
//         mobile,
//         email,
//         contact,
//         contactType,
//         category: selectedCategory,
//       },
//     } as any);
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={styles.scrollContent}
//       >
//         {/* HEADER */}
//         <View style={styles.header}>
//           <TouchableOpacity
//             onPress={() => router.back()}
//             style={styles.backButton}
//             activeOpacity={0.8}
//           >
//             <Ionicons
//               name="arrow-back"
//               size={23}
//               color="#173B2D"
//             />
//           </TouchableOpacity>

//           <Text style={styles.stepText}>Step 1 of 4</Text>
//         </View>

//         {/* ADD VEHICLE HEADING */}
//         <View style={styles.addVehicleHeader}>
//           <View style={styles.addVehicleIcon}>
//             <Ionicons
//               name="car-sport-outline"
//               size={25}
//               color="#15945A"
//             />
//           </View>

//           <View style={styles.addVehicleTextContainer}>
//             <Text style={styles.addVehicleTitle}>
//               Add Vehicle
//             </Text>

//             <Text style={styles.addVehicleSubtitle}>
//               Let's get your EV connected. First, select your vehicle category.
//             </Text>
//           </View>
//         </View>

//         {/* FOUR-STEP PROGRESS */}
//         <View style={styles.progressContainer}>
//           {steps.map((step, index) => {
//             const isActive = index === 0;

//             return (
//               <React.Fragment key={step}>
//                 <View style={styles.stepItem}>
//                   <View
//                     style={[
//                       styles.stepCircle,
//                       isActive && styles.activeStepCircle,
//                     ]}
//                   >
//                     <Text
//                       style={[
//                         styles.stepNumber,
//                         isActive && styles.activeStepNumber,
//                       ]}
//                     >
//                       {index + 1}
//                     </Text>
//                   </View>

//                   <Text
//                     style={[
//                       styles.stepLabel,
//                       isActive && styles.activeStepLabel,
//                     ]}
//                   >
//                     {step}
//                   </Text>
//                 </View>

//                 {index !== steps.length - 1 && (
//                   <View
//                     style={[
//                       styles.progressLine,
//                       index === 0 && styles.activeProgressLine,
//                     ]}
//                   />
//                 )}
//               </React.Fragment>
//             );
//           })}
//         </View>

//         {/* VEHICLE CATEGORY TITLE */}
//         <View style={styles.titleContainer}>
//           <Text style={styles.title}>
//             What do you drive?
//           </Text>

//           <Text style={styles.subtitle}>
//             Select one vehicle category to continue.
//           </Text>
//         </View>

//         {/* VEHICLE CATEGORY GRID */}
//         <View style={styles.categoryContainer}>
//           {categories.map((item) => {
//             const isSelected =
//               selectedCategory === item.title;

//             return (
//               <TouchableOpacity
//                 key={item.title}
//                 activeOpacity={0.85}
//                 onPress={() =>
//                   setSelectedCategory(item.title)
//                 }
//                 style={[
//                   styles.categoryCard,
//                   { width: cardWidth },
//                   isSelected && styles.selectedCard,
//                 ]}
//               >
//                 {isSelected && (
//                   <View style={styles.selectedBadge}>
//                     <Ionicons
//                       name="checkmark"
//                       size={16}
//                       color="#FFFFFF"
//                     />
//                   </View>
//                 )}

//                 <View
//                   style={[
//                     styles.iconContainer,
//                     isSelected && styles.selectedIconContainer,
//                   ]}
//                 >
//                   <Ionicons
//                     name={item.icon}
//                     size={39}
//                     color="#15945A"
//                   />
//                 </View>

//                 <Text style={styles.categoryTitle}>
//                   {item.title}
//                 </Text>

//                 <Text style={styles.categorySubtitle}>
//                   {item.subtitle}
//                 </Text>
//               </TouchableOpacity>
//             );
//           })}
//         </View>

//         {/* CONTINUE BUTTON */}
//         <TouchableOpacity
//           activeOpacity={0.85}
//           onPress={handleContinue}
//           style={styles.continueButton}
//         >
//           <View style={styles.buttonContent}>
//             <Text style={styles.continueText}>
//               Continue
//             </Text>

//             <Ionicons
//               name="arrow-forward"
//               size={20}
//               color="#FFFFFF"
//             />
//           </View>
//         </TouchableOpacity>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F7FAF8",
//   },

//   scrollContent: {
//     paddingHorizontal: 20,
//     paddingTop: 12,
//     paddingBottom: 35,
//   },

//   // HEADER
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },

//   backButton: {
//     width: 42,
//     height: 42,
//     borderRadius: 12,
//     backgroundColor: "#EAF2ED",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   stepText: {
//     color: "#15945A",
//     fontSize: 13,
//     fontWeight: "700",
//   },

//   // ADD VEHICLE HEADER
//   addVehicleHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 25,
//     marginBottom: 24,
//     gap: 13,
//   },

//   addVehicleIcon: {
//     width: 48,
//     height: 48,
//     borderRadius: 15,
//     backgroundColor: "#E5F5EA",
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   addVehicleTextContainer: {
//     flex: 1,
//   },

//   addVehicleTitle: {
//     color: "#183D2D",
//     fontSize: 21,
//     fontWeight: "800",
//   },

//   addVehicleSubtitle: {
//     color: "#718078",
//     fontSize: 11,
//     lineHeight: 17,
//     marginTop: 4,
//   },

//   // PROGRESS STEPPER
//   progressContainer: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     justifyContent: "space-between",
//     marginTop: 5,
//     marginBottom: 32,
//     paddingHorizontal: 2,
//   },

//   stepItem: {
//     alignItems: "center",
//     width: 54,
//   },

//   stepCircle: {
//     width: 35,
//     height: 35,
//     borderRadius: 18,
//     borderWidth: 1.5,
//     borderColor: "#B8C9BF",
//     backgroundColor: "#FFFFFF",
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   activeStepCircle: {
//     backgroundColor: "#15945A",
//     borderColor: "#15945A",
//   },

//   stepNumber: {
//     color: "#718078",
//     fontSize: 14,
//     fontWeight: "700",
//   },

//   activeStepNumber: {
//     color: "#FFFFFF",
//   },

//   stepLabel: {
//     color: "#89968E",
//     fontSize: 10,
//     fontWeight: "600",
//     marginTop: 8,
//     textAlign: "center",
//   },

//   activeStepLabel: {
//     color: "#15945A",
//     fontWeight: "800",
//   },

//   progressLine: {
//     flex: 1,
//     height: 2,
//     backgroundColor: "#DCE6DF",
//     marginTop: 17,
//     marginHorizontal: 3,
//   },

//   activeProgressLine: {
//     backgroundColor: "#15945A",
//   },

//   // TITLE
//   titleContainer: {
//     marginBottom: 20,
//   },

//   title: {
//     color: "#183D2D",
//     fontSize: 21,
//     fontWeight: "800",
//   },

//   subtitle: {
//     color: "#829087",
//     fontSize: 12,
//     marginTop: 7,
//   },

//   // CATEGORY GRID
//   categoryContainer: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     rowGap: 15,
//   },

//   categoryCard: {
//     height: 165,
//     backgroundColor: "#FFFFFF",
//     borderRadius: 17,
//     borderWidth: 1.2,
//     borderColor: "#E1EAE4",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingHorizontal: 7,
//     paddingVertical: 15,
//     position: "relative",
//     elevation: 2,
//     shadowColor: "#000000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 5,
//   },

//   selectedCard: {
//     borderColor: "#15945A",
//     borderWidth: 2,
//     backgroundColor: "#F1FAF4",
//   },

//   selectedBadge: {
//     position: "absolute",
//     top: 9,
//     right: 9,
//     width: 23,
//     height: 23,
//     borderRadius: 12,
//     backgroundColor: "#15945A",
//     justifyContent: "center",
//     alignItems: "center",
//     zIndex: 2,
//   },

//   iconContainer: {
//     width: 68,
//     height: 65,
//     borderRadius: 18,
//     backgroundColor: "#EAF5ED",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 12,
//   },

//   selectedIconContainer: {
//     backgroundColor: "#D9F1E1",
//   },

//   categoryTitle: {
//     color: "#183D2D",
//     fontSize: 14,
//     fontWeight: "800",
//     textAlign: "center",
//   },

//   categorySubtitle: {
//     color: "#829087",
//     fontSize: 10,
//     fontWeight: "500",
//     marginTop: 5,
//     textAlign: "center",
//   },

//   // CONTINUE BUTTON
//   continueButton: {
//     marginTop: 30,
//     marginBottom: 10,
//     borderRadius: 14,
//     overflow: "hidden",
//     backgroundColor: "#15945A",
//   },

//   buttonContent: {
//     height: 55,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 10,
//   },

//   continueText: {
//     color: "#FFFFFF",
//     fontSize: 16,
//     fontWeight: "800",
//   },
// });
