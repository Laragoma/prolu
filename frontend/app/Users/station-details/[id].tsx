import StationDetailsScreen from "../../../src/User/station-details/[id]";

export default function StationDetailsRoute() {
  return <StationDetailsScreen />;
}
// import React from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   Image,
//   Pressable,
//   StyleSheet,
//   StatusBar,
//   Alert,
// } from "react-native";
// import { useLocalSearchParams, router } from "expo-router";
// import { BlurView } from "expo-blur";
// import {
//   ArrowLeft,
//   Heart,
//   MapPin,
//   Clock,
//   Star,
//   Zap,
//   Navigation,
//   Phone,
//   Wifi,
//   Coffee,
//   CarFront,
//   ShoppingBag,
//   ShieldCheck,
//   Bath,
//   Armchair,
//   Utensils,
// ChevronRight,
//   PlugZap,
//   CheckCircle2,
//   CalendarDays,
// } from "lucide-react-native";


// const COLORS = {
//   background: "#071B17",
//   card: "#0B2B20",
//   cardLight: "#103B2A",
//   primary: "#39EF75",
//   primaryDark: "#12C85B",
//   text: "#E8F0EB",
//   secondary: "#A5B5AC",
//   border: "#286D4C",
//   darkText: "#052719",
// };

// const STATIONS: Record<string, any> = {
//   "1": {
//     id: "1",
//     name: "MSR Cosmos",
//     address: "MSR Cosmos, Hyderabad, Telangana",
//     distance: "4.5 km",
//     rating: "4.8",
//     reviews: "3.3k",
//     status: "Open",
//     hours: "06:00 AM – 11:00 PM",
//     phone: "Station support",
//     image:
//       "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1000",
//     chargers: [
//       { name: "CCS2", power: "60 kW", available: "3", total: "4" },
//       { name: "Type 2", power: "22 kW", available: "2", total: "2" },
//       { name: "CHAdeMO", power: "60 kW", available: "1", total: "1" },
//     ],
//   },
//   "2": {
//     id: "2",
//     name: "Electra Spot",
//     address: "Electra Spot, Hyderabad, Telangana",
//     distance: "6.2 km",
//     rating: "4.7",
//     reviews: "850",
//     status: "Open",
//     hours: "06:00 AM – 10:00 PM",
//     phone: "Station support",
//     image:
//       "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1000",
//     chargers: [
//       { name: "CCS2", power: "120 kW", available: "3", total: "4" },
//       { name: "Type 2", power: "11 kW", available: "2", total: "2" },
//     ],
//   },
//   "3": {
//     id: "3",
//     name: "VoltHub",
//     address: "VoltHub, Hyderabad, Telangana",
//     distance: "8.1 km",
//     rating: "4.6",
//     reviews: "620",
//     status: "Open",
//     hours: "24 Hours",
//     phone: "Station support",
//     image:
//       "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1000",
//     chargers: [
//       { name: "CCS2", power: "60 kW", available: "2", total: "3" },
//       { name: "Type 2", power: "22 kW", available: "2", total: "2" },
//     ],
//   },
// };

// const AMENITIES = [
//   { name: "Free Wi-Fi", icon: Wifi, available: true },
//   { name: "Cafe", icon: Coffee, available: true },
//   { name: "Parking", icon: CarFront, available: true },
//   { name: "Washroom", icon: Bath, available: true },
//   { name: "Shopping", icon: ShoppingBag, available: true },
//   { name: "Security", icon: ShieldCheck, available: true },
//   { name: "Rest Area", icon: Armchair, available: true },
//   { name: "Food", icon: Utensils, available: true },
// ];

// const REVIEWS = [
//   {
//     initials: "MM",
//     name: "Mohammed Mohsin",
//     date: "2 days ago",
//     rating: 5,
//     comment:
//       "Clean and well maintained station. Fast charging and great amenities.",
//   },
//   {
//     initials: "AB",
//     name: "Afan Bin Babu",
//     date: "1 week ago",
//     rating: 5,
//     comment:
//       "Easy to find and convenient charging experience. Helpful facilities.",
//   },
// ];

// function GlassCard({ children, style }: any) {
//   return (
//     <BlurView intensity={45} tint="dark" style={[styles.glassCard, style]}>
//       <View style={styles.glassInner}>{children}</View>
//     </BlurView>
//   );
// }

// function SectionTitle({
//   title,
//   subtitle,
//   action,
// }: {
//   title: string;
//   subtitle?: string;
//   action?: string;
// }) {
//   return (
//     <View style={styles.sectionHeading}>
//       <View style={{ flex: 1 }}>
//         <Text style={styles.sectionTitle}>{title}</Text>
//         {!!subtitle && (
//           <Text style={styles.sectionSubtitle}>{subtitle}</Text>
//         )}
//       </View>
//       {!!action && (
//         <Pressable
//           onPress={() =>
//             Alert.alert("Reviews", "The complete reviews page will be connected next.")
//           }
//         >
//           <Text style={styles.viewAll}>{action} ›</Text>
//         </Pressable>
//       )}
//     </View>
//   );
// }

// export default function StationDetailsScreen() {
//   const { id } = useLocalSearchParams<{ id: string }>();
//   const station = STATIONS[String(id)] || STATIONS["1"];

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" />

//       {/* TOP NAVIGATION */}

//       <View style={styles.topBar}>
//         <Pressable style={styles.iconButton} onPress={() => router.back()}>
//           <ArrowLeft color={COLORS.text} size={22} />
//         </Pressable>

//         <Text style={styles.topTitle}>Station Details</Text>

//         <Pressable
//           style={styles.iconButton}
//           onPress={() => Alert.alert("Saved", "Favourite feature will be connected next.")}
//         >
//           <Heart color={COLORS.text} size={21} />
//         </Pressable>
//       </View>

//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={styles.scrollContent}
//       >
//         {/* STATION HERO */}

//         <View style={styles.hero}>
//           <Image source={{ uri: station.image }} style={styles.heroImage} />

//           <View style={styles.heroShade} />

//           <View style={styles.heroBottom}>
//             <View style={styles.heroNameRow}>
//               <Text style={styles.heroName}>{station.name}</Text>
//               <View style={styles.openBadge}>
//                 <View style={styles.openDot} />
//                 <Text style={styles.openText}>{station.status}</Text>
//               </View>
//             </View>

//             <View style={styles.heroMeta}>
//               <MapPin size={14} color={COLORS.primary} />
//               <Text style={styles.heroMetaText}>{station.address}</Text>
//             </View>

//             <View style={styles.heroMeta}>
//               <Star size={14} color={COLORS.primary} fill={COLORS.primary} />
//               <Text style={styles.heroMetaText}>
//                 {station.rating} ({station.reviews} reviews)
//               </Text>
//               <Text style={styles.heroMetaText}> · {station.distance}</Text>
//             </View>
//           </View>
//         </View>

//         {/* AVAILABLE CHARGERS */}

//         <SectionTitle
//           title="Available Chargers"
//           subtitle="Choose a connector for your vehicle"
//         />

//         <View style={styles.chargerGrid}>
//           {station.chargers.map((charger: any, index: number) => (
//             <GlassCard key={index} style={styles.chargerCard}>
//               <View style={styles.chargerIcon}>
//                 <PlugZap size={22} color={COLORS.primary} />
//               </View>

//               <Text style={styles.chargerName}>{charger.name}</Text>
//               <Text style={styles.chargerPower}>{charger.power}</Text>

//               <View style={styles.availableLine}>
//                 <View style={styles.availableDot} />
//                 <Text style={styles.availableText}>
//                   {charger.available}/{charger.total} available
//                 </Text>
//               </View>
//             </GlassCard>
//           ))}
//         </View>

//         {/* STATION INFORMATION */}

//         <SectionTitle title="Station Information" />

//         <GlassCard>
//           <InfoRow
//             icon={<MapPin size={19} color={COLORS.primary} />}
//             title="Address"
//             value={station.address}
//           />

//           <Divider />

//           <InfoRow
//             icon={<Clock size={19} color={COLORS.primary} />}
//             title="Operating Hours"
//             value={station.hours}
//           />

//           <Divider />

//           <InfoRow
//             icon={<Phone size={19} color={COLORS.primary} />}
//             title="Contact"
//             value={station.phone}
//           />
//         </GlassCard>

//         {/* LOCATION */}

//         <SectionTitle title="Location" />

//         <GlassCard>
//           <View style={styles.mapPreview}>
//             <View style={styles.mapRoadHorizontal} />
//             <View style={styles.mapRoadVertical} />
//             <View style={styles.mapRoadDiagonal} />

//             <View style={styles.mapPin}>
//               <MapPin size={27} color={COLORS.darkText} fill={COLORS.primary} />
//             </View>

//             <View style={styles.mapLabel}>
//               <Text style={styles.mapLabelText}>{station.name}</Text>
//               <Text style={styles.mapLabelSub}>Charging station</Text>
//             </View>
//           </View>

//           <View style={styles.locationFooter}>
//             <View style={{ flex: 1 }}>
//               <Text style={styles.locationName}>{station.name}</Text>
//               <Text style={styles.locationAddress}>{station.address}</Text>
//             </View>

//             <Pressable
//               style={styles.directionButton}
//               onPress={() =>
//                 Alert.alert("Directions", "Map directions integration will be connected next.")
//               }
//             >
//               <Navigation size={16} color={COLORS.darkText} />
//               <Text style={styles.directionText}>Directions</Text>
//             </Pressable>
//           </View>
//         </GlassCard>

//         {/* AMENITIES */}

//         <SectionTitle
//           title="Amenities"
//           subtitle="Facilities available at this station"
//         />

//         <View style={styles.amenitiesGrid}>
//           {AMENITIES.map((amenity) => {
//             const Icon = amenity.icon;

//             return (
//               <GlassCard key={amenity.name} style={styles.amenityCard}>
//                 <Icon
//                   size={23}
//                   color={amenity.available ? COLORS.primary : COLORS.secondary}
//                 />

//                 <Text style={styles.amenityName}>{amenity.name}</Text>

//                 <View style={styles.amenityStatus}>
//                   <CheckCircle2
//                     size={12}
//                     color={COLORS.primary}
//                   />
//                   <Text style={styles.amenityAvailable}>Available</Text>
//                 </View>
//               </GlassCard>
//             );
//           })}
//         </View>

//         {/* REVIEWS */}

//         <SectionTitle
//           title="Customer Reviews"
//           subtitle="Feedback from EV drivers"
//           action="See all"
//         />

//         <GlassCard style={styles.ratingCard}>
//           <View style={styles.ratingSummary}>
//             <Text style={styles.bigRating}>{station.rating}</Text>
//             <View style={{ flex: 1 }}>
//               <Text style={styles.stars}>★★★★★</Text>
//               <Text style={styles.ratingCaption}>
//                 Based on {station.reviews} reviews
//               </Text>
//             </View>
//           </View>

//           {[5, 4, 3, 2, 1].map((number, index) => (
//             <View style={styles.ratingBarRow} key={number}>
//               <Text style={styles.ratingNumber}>{number} ★</Text>
//               <View style={styles.ratingTrack}>
//                 <View
//                   style={[
//                     styles.ratingFill,
//                     { width: `${[86, 13, 1, 0, 0][index]}%` },
//                   ]}
//                 />
//               </View>
//               <Text style={styles.ratingPercent}>
//                 {[86, 13, 1, 0, 0][index]}%
//               </Text>
//             </View>
//           ))}
//         </GlassCard>

//         <View style={styles.reviewList}>
//           {REVIEWS.map((review) => (
//             <GlassCard key={review.initials} style={styles.reviewCard}>
//               <View style={styles.reviewHeader}>
//                 <View style={styles.avatar}>
//                   <Text style={styles.avatarText}>{review.initials}</Text>
//                 </View>

//                 <View style={{ flex: 1 }}>
//                   <Text style={styles.reviewerName}>{review.name}</Text>
//                   <Text style={styles.reviewDate}>{review.date}</Text>
//                 </View>

//                 <Text style={styles.reviewStars}>
//                   {"★".repeat(review.rating)}
//                 </Text>
//               </View>

//               <Text style={styles.reviewComment}>{review.comment}</Text>
//             </GlassCard>
//           ))}
//         </View>

//       </ScrollView>

//       {/* FIXED BOOKING BUTTON */}

//       <View style={styles.bottomBar}>
//         <Pressable
//           style={styles.bookButton}
//           onPress={() =>
//             router.push({
//               pathname: "/Users/select-slot",
//               params: {
//                 id: String(station.id),
//                 stationName: station.name,
//                 stationAddress: station.address,
//                 stationRating: station.rating,
//                 stationDistance: station.distance,
//               },
//             })
//           }
//         >
         
//           <Text style={styles.bookButtonText}>Book Slot</Text>
//           <ChevronRight size={20} color={COLORS.darkText} />
//         </Pressable>
//       </View>
//     </View>
//   );
// }

// function InfoRow({
//   icon,
//   title,
//   value,
// }: {
//   icon: React.ReactNode;
//   title: string;
//   value: string;
// }) {
//   return (
//     <View style={styles.infoRow}>
//       <View style={styles.infoIcon}>{icon}</View>
//       <View style={{ flex: 1 }}>
//         <Text style={styles.infoTitle}>{title}</Text>
//         <Text style={styles.infoValue}>{value}</Text>
//       </View>
//     </View>
//   );
// }

// function Divider() {
//   return <View style={styles.divider} />;
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: COLORS.background,
//   },

//   topBar: {
//     height: 55,
//     paddingHorizontal: 17,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     borderBottomWidth: 1,
//     borderBottomColor: "rgba(40,109,76,0.35)",
//   },

//   iconButton: {
//     width: 38,
//     height: 38,
//     borderRadius: 13,
//     backgroundColor: "rgba(11,43,32,0.65)",
//     borderWidth: 1,
//     borderColor: "rgba(57,239,117,0.22)",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   topTitle: {
//     color: COLORS.text,
//     fontSize: 16,
//     fontWeight: "700",
//   },

//   scrollContent: {
//     paddingHorizontal: 17,
//     paddingTop: 17,
//     paddingBottom: 30,
//   },

//   // HERO

//   hero: {
//     height: 225,
//     borderRadius: 21,
//     overflow: "hidden",
//     marginBottom: 25,
//     borderWidth: 1,
//     borderColor: "rgba(57,239,117,0.42)",
//   },

//   heroImage: {
//     width: "100%",
//     height: "100%",
//     position: "absolute",
//   },

//   heroShade: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: "rgba(0,10,7,0.40)",
//   },

//   heroBottom: {
//     position: "absolute",
//     bottom: 0,
//     left: 0,
//     right: 0,
//     padding: 15,
//     backgroundColor: "rgba(3,12,10,0.64)",
//   },

//   heroNameRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 9,
//   },

//   heroName: {
//     color: COLORS.text,
//     fontSize: 23,
//     fontWeight: "800",
//   },

//   openBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     borderWidth: 1,
//     borderColor: "rgba(57,239,117,0.6)",
//     backgroundColor: "rgba(7,27,23,0.85)",
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 20,
//   },

//   openDot: {
//     width: 7,
//     height: 7,
//     borderRadius: 5,
//     backgroundColor: COLORS.primary,
//   },

//   openText: {
//     color: COLORS.primary,
//     fontSize: 11,
//     fontWeight: "700",
//   },

//   heroMeta: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     marginTop: 5,
//   },

//   heroMetaText: {
//     color: COLORS.text,
//     fontSize: 11,
//   },

//   // SECTION HEADINGS

//   sectionHeading: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 13,
//     marginTop: 5,
//   },

//   sectionTitle: {
//     color: COLORS.text,
//     fontSize: 18,
//     fontWeight: "800",
//   },

//   sectionSubtitle: {
//     color: COLORS.secondary,
//     fontSize: 11,
//     marginTop: 4,
//   },

//   viewAll: {
//     color: COLORS.primary,
//     fontSize: 12,
//     fontWeight: "700",
//   },

//   // GLASS CARDS

//   glassCard: {
//     borderRadius: 18,
//     overflow: "hidden",
//     borderWidth: 1,
//     borderColor: "rgba(57,239,117,0.34)",
//     backgroundColor: "rgba(11,43,32,0.42)",
//     marginBottom: 12,
//     shadowColor: COLORS.primary,
//     shadowOffset: { width: 0, height: 0 },
//     shadowOpacity: 0.10,
//     shadowRadius: 13,
//     elevation: 7,
//   },

//   glassInner: {
//     padding: 14,
//     backgroundColor: "rgba(11,43,32,0.18)",
//   },

//   // CHARGERS

//   chargerGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 9,
//     marginBottom: 19,
//   },

//   chargerCard: {
//     flex: 1,
//     minWidth: "29%",
//     marginBottom: 0,
//   },

//   chargerIcon: {
//     width: 39,
//     height: 39,
//     borderRadius: 12,
//     backgroundColor: "rgba(57,239,117,0.10)",
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 10,
//   },

//   chargerName: {
//     color: COLORS.text,
//     fontSize: 13,
//     fontWeight: "800",
//   },

//   chargerPower: {
//     color: COLORS.secondary,
//     fontSize: 12,
//     marginTop: 5,
//   },

//   availableLine: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 5,
//     marginTop: 10,
//   },

//   availableDot: {
//     width: 7,
//     height: 7,
//     borderRadius: 5,
//     backgroundColor: COLORS.primary,
//   },

//   availableText: {
//     color: COLORS.primary,
//     fontSize: 10,
//     fontWeight: "600",
//   },

//   // STATION INFORMATION

//   infoRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//     paddingVertical: 8,
//   },

//   infoIcon: {
//     width: 39,
//     height: 39,
//     borderRadius: 12,
//     backgroundColor: "rgba(57,239,117,0.10)",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   infoTitle: {
//     color: COLORS.text,
//     fontSize: 13,
//     fontWeight: "700",
//   },

//   infoValue: {
//     color: COLORS.secondary,
//     fontSize: 11,
//     marginTop: 4,
//     lineHeight: 17,
//   },

//   divider: {
//     height: 1,
//     backgroundColor: "rgba(40,109,76,0.55)",
//     marginVertical: 5,
//   },

//   // LOCATION

//   mapPreview: {
//     height: 155,
//     borderRadius: 13,
//     overflow: "hidden",
//     backgroundColor: "#173D32",
//     position: "relative",
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   mapRoadHorizontal: {
//     position: "absolute",
//     width: "120%",
//     height: 23,
//     backgroundColor: "#315548",
//     transform: [{ rotate: "-12deg" }],
//   },

//   mapRoadVertical: {
//     position: "absolute",
//     width: 20,
//     height: "130%",
//     backgroundColor: "#315548",
//     transform: [{ rotate: "30deg" }],
//   },

//   mapRoadDiagonal: {
//     position: "absolute",
//     width: "120%",
//     height: 12,
//     backgroundColor: "#456A59",
//     transform: [{ rotate: "36deg" }],
//   },

//   mapPin: {
//     width: 49,
//     height: 49,
//     borderRadius: 25,
//     backgroundColor: COLORS.primary,
//     borderWidth: 5,
//     borderColor: "rgba(57,239,117,0.25)",
//     alignItems: "center",
//     justifyContent: "center",
//     zIndex: 2,
//   },

//   mapLabel: {
//     position: "absolute",
//     bottom: 9,
//     left: 10,
//     backgroundColor: "rgba(3,12,10,0.85)",
//     padding: 8,
//     borderRadius: 9,
//   },

//   mapLabelText: {
//     color: COLORS.text,
//     fontSize: 10,
//     fontWeight: "700",
//   },

//   mapLabelSub: {
//     color: COLORS.secondary,
//     fontSize: 9,
//     marginTop: 3,
//   },

//   locationFooter: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 13,
//     gap: 8,
//   },

//   locationName: {
//     color: COLORS.text,
//     fontSize: 12,
//     fontWeight: "700",
//   },

//   locationAddress: {
//     color: COLORS.secondary,
//     fontSize: 10,
//     marginTop: 4,
//   },

//   directionButton: {
//     backgroundColor: COLORS.primary,
//     borderRadius: 11,
//     paddingHorizontal: 10,
//     paddingVertical: 10,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 5,
//   },

//   directionText: {
//     color: COLORS.darkText,
//     fontSize: 10,
//     fontWeight: "800",
//   },

//   // AMENITIES

//   amenitiesGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     marginBottom: 13,
//   },

//   amenityCard: {
//     width: "31.5%",
//     minHeight: 105,
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 9,
//     marginTop: 0,
//   },

//   amenityName: {
//     color: COLORS.text,
//     fontSize: 10,
//     fontWeight: "700",
//     marginTop: 9,
//   },

//   amenityStatus: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 3,
//     marginTop: 5,
//   },

//   amenityAvailable: {
//     color: COLORS.primary,
//     fontSize: 9,
//   },

//   // RATINGS

//   ratingCard: {
//     marginBottom: 12,
//   },

//   ratingSummary: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 14,
//     marginBottom: 15,
//   },

//   bigRating: {
//     color: COLORS.text,
//     fontSize: 39,
//     fontWeight: "800",
//   },

//   stars: {
//     color: COLORS.primary,
//     fontSize: 19,
//     letterSpacing: 2,
//   },

//   ratingCaption: {
//     color: COLORS.secondary,
//     fontSize: 10,
//     marginTop: 4,
//   },

//   ratingBarRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 9,
//     marginVertical: 5,
//   },

//   ratingNumber: {
//     color: COLORS.text,
//     fontSize: 10,
//     width: 28,
//   },

//   ratingTrack: {
//     flex: 1,
//     height: 7,
//     borderRadius: 10,
//     backgroundColor: "rgba(165,181,172,0.17)",
//     overflow: "hidden",
//   },

//   ratingFill: {
//     height: "100%",
//     backgroundColor: COLORS.primary,
//     borderRadius: 10,
//   },

//   ratingPercent: {
//     color: COLORS.secondary,
//     fontSize: 10,
//     width: 30,
//     textAlign: "right",
//   },

//   // CUSTOMER REVIEWS

//   reviewList: {
//     gap: 0,
//     marginBottom: 12,
//   },

//   reviewCard: {
//     marginBottom: 10,
//   },

//   reviewHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//   },

//   avatar: {
//     width: 39,
//     height: 39,
//     borderRadius: 20,
//     backgroundColor: COLORS.cardLight,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   avatarText: {
//     color: COLORS.primary,
//     fontWeight: "800",
//     fontSize: 11,
//   },

//   reviewerName: {
//     color: COLORS.text,
//     fontSize: 12,
//     fontWeight: "700",
//   },

//   reviewDate: {
//     color: COLORS.secondary,
//     fontSize: 10,
//     marginTop: 3,
//   },

//   reviewStars: {
//     color: COLORS.primary,
//     fontSize: 12,
//   },

//   reviewComment: {
//     color: COLORS.secondary,
//     fontSize: 11,
//     lineHeight: 18,
//     marginTop: 12,
//   },

//   // FIXED BOTTOM BUTTON

//   bottomBar: {
//     paddingHorizontal: 17,
//     paddingTop: 12,
//     paddingBottom: 15,
//     backgroundColor: "rgba(7,27,23,0.97)",
//     borderTopWidth: 1,
//     borderTopColor: "rgba(57,239,117,0.20)",
//   },

//   bookButton: {
//     height: 51,
//     borderRadius: 15,
//     backgroundColor: COLORS.primary,
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 10,
//   },

//   bookButtonText: {
//     color: COLORS.darkText,
//     fontSize: 15,
//     fontWeight: "900",
//     flex: 1,
//     textAlign: "center",
//     marginLeft: 18,
//   },
// });
