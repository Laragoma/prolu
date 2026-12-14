
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useOrders } from "./context/OrderContext";
import { getStoredAuthSession } from "../../services/api/auth";
import { performSafeLogout } from "../../services/api/logoutHelper";
import {
  EvUserProfileResponse,
  getMyEvUserProfile,
} from "../../services/api/evUsers";
import {styles} from "./ProfileScreen.styles";

const BG = "#0A0F0D";
const CARD = "#141E1A";
const GREEN = "#39EF75";
const WHITE = "#FFFFFF";
const MUTED = "#B0BEC5";
const BORDER = "rgba(57,239,117,0.15)";

type MenuItem = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
};

export default function ProfileScreen() {
  const router = useRouter();
  const { orders } = useOrders();
  const [profileData, setProfileData] = useState<EvUserProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const activeSessionUserId = useRef<number | null>(null);

  const loadProfile = useCallback(async (isMounted?: () => boolean) => {
    const canUpdate = () => (isMounted ? isMounted() : true);
    setLoadError("");
    const session = await getStoredAuthSession();
    if (!canUpdate()) return;

    if (!session) {
      activeSessionUserId.current = null;
      setProfileData(null);
      setLoading(false);
      router.replace("/login" as any);
      return;
    }

    if (activeSessionUserId.current !== session.user.id) {
      activeSessionUserId.current = session.user.id;
      setProfileData(null);
      setLoading(true);
    }

    try {
      const data = await getMyEvUserProfile();
      if (!canUpdate()) return;
      setProfileData(data);
    } catch (err: any) {
      if (!canUpdate()) return;
      if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
        activeSessionUserId.current = null;
        setProfileData(null);
        router.replace("/login" as any);
        return;
      }
      setLoadError(err?.message || "Unable to load your profile.");
    } finally {
      if (canUpdate()) {
        setLoading(false);
      }
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void loadProfile(() => active);
      return () => {
        active = false;
      };
    }, [loadProfile])
  );

  const totalOrders = orders.length;

  const activeOrders = orders.filter(
    (order) => order.status !== "Delivered" && order.status !== "Cancelled"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const navigateTo = (route: string) => {
    router.push(route as any);
  };

  const menuSections: {
    title: string;
    items: MenuItem[];
  }[] = [
    {
      title: "MY EV GARAGE",
      items: [
        {
          title: "My Vehicles",
          subtitle: "Manage your electric vehicles",
          icon: "car-sport-outline",
          route: "/Users/user_profile/add_vehicle",
        },
        {
          title: "My Chargers",
          subtitle: "Manage your charging devices",
          icon: "flash-outline",
          route: "/Users/Shop/chargers",
        },
        {
          title: "Saved Stations",
          subtitle: "Your favourite charging stations",
          icon: "location-outline",
          route: "/Users/user_profile/saved-stations",
        },
      ],
    },
    {
      title: "SHOP & PURCHASES",
      items: [
        {
          title: "My Orders",
          subtitle: "View and track your purchases",
          icon: "bag-handle-outline",
          route: "/Users/Shop/order-history",
        },
        {
          title: "Saved Addresses",
          subtitle: "Manage your delivery addresses",
          icon: "home-outline",
          route: "/Users/user_profile/saved-addresses",
        },
      ],
    },
    {
      title: "REWARDS & COMMUNITY",
      items: [
        {
          title: "Refer & Earn",
          subtitle: "Invite friends and earn rewards",
          icon: "gift-outline",
          route: "/Users/user_profile/refer-earn",
        },
      ],
    },
    {
      title: "ACCOUNT & SUPPORT",
      items: [
        {
          title: "Personal Information",
          subtitle: "Manage your personal details",
          icon: "person-outline",
          route: "/Users/user_profile/personal-information",
        },
        {
          title: "Notifications",
          subtitle: "Manage your notifications",
          icon: "notifications-outline",
          route: "/Users/user_profile/notification",
        },
        {
          title: "Privacy & Security",
          subtitle: "Manage account security and privacy",
          icon: "shield-checkmark-outline",
          route: "/Users/user_profile/privacy-security",
        },
        {
          title: "Devices Logged In",
          subtitle: "Review your logged-in devices",
          icon: "phone-portrait-outline",
          route: "/Users/user_profile/device-log-in",
        },
        {
          title: "Help & Support",
          subtitle: "Get assistance and support",
          icon: "headset-outline",
          route: "/Users/user_profile/helpsupport",
        },
      ],
    },
  ];

  const renderMenuItem = (item: MenuItem, index: number, total: number) => (
    <Pressable
      key={item.title}
      style={[
        styles.menuItem,
        index !== total - 1 && styles.menuBorder,
      ]}
      onPress={() => navigateTo(item.route)}
    >
      <View style={styles.menuIconContainer}>
        <Ionicons
          name={item.icon}
          size={22}
          color={GREEN}
        />
      </View>

      <View style={styles.menuTextContainer}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color={MUTED}
      />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="light" />

      <View style={styles.container}>

        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/Users" as any);
              }
            }}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={GREEN}
            />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>My Profile</Text>
            <Text style={styles.headerSubtitle}>
              Manage your account and preferences
            </Text>
          </View>

          <Pressable
            style={styles.settingsButton}
            onPress={() =>
              navigateTo("/Users/user_profile/settings")
            }
          >
            <Ionicons
              name="settings-outline"
              size={23}
              color={GREEN}
            />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >

          {/* PROFILE CARD */}
          <Pressable
            style={styles.profileCard}
            onPress={() => {
              if (loadError && !profileData) {
                void loadProfile();
                return;
              }
              navigateTo("/Users/user_profile/personal-information");
            }}
          >
            <View style={styles.profileTop}>
              <View style={styles.avatarContainer}>
                {loading && !profileData ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : (
                  <Ionicons
                    name="person"
                    size={40}
                    color={GREEN}
                  />
                )}
              </View>

              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>
                  {profileData?.user.name?.trim() ||
                    (loading ? "Loading..." : "—")}
                </Text>

                <Text style={styles.profileEmail}>
                  {loadError && !profileData
                    ? loadError
                    : profileData?.user.email?.trim() ||
                      profileData?.user.mobile?.trim() ||
                      (loading ? "Fetching account details..." : "—")}
                </Text>

                <View style={styles.memberBadge}>
                  <Ionicons
                    name="flash"
                    size={12}
                    color={GREEN}
                  />
                  <Text style={styles.memberBadgeText}>
                    EV Connect Member
                  </Text>
                </View>
              </View>

              <Ionicons
                name="chevron-forward"
                size={20}
                color={GREEN}
              />
            </View>

            <View style={styles.profileDivider} />

            <View style={styles.profileFooter}>
              <Ionicons
                name={loadError && !profileData ? "refresh-outline" : "create-outline"}
                size={17}
                color={GREEN}
              />
              <Text style={styles.profileFooterText}>
                {loadError && !profileData
                  ? "Tap to Retry Loading Profile"
                  : "Edit Profile Information"}
              </Text>
            </View>
          </Pressable>

          {/* PREMIUM PLAN */}
          <Pressable
            style={styles.premiumCard}
            onPress={() =>
              navigateTo("/Users/user_profile/premiumplan")
            }
          >
            <View style={styles.premiumIcon}>
              <Ionicons
                name="diamond-outline"
                size={25}
                color="#FFC857"
              />
            </View>

            <View style={styles.premiumText}>
              <Text style={styles.premiumTitle}>
                Premium Plan
              </Text>
              <Text style={styles.premiumSubtitle}>
                Explore your EV Connect membership benefits
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color="#FFC857"
            />
          </Pressable>

          {/* ACCOUNT OVERVIEW */}
          <Text style={styles.sectionTitle}>
            ACCOUNT OVERVIEW
          </Text>

          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons
                  name="bag-handle-outline"
                  size={21}
                  color={GREEN}
                />
              </View>

              <Text style={styles.statNumber}>
                {totalOrders}
              </Text>

              <Text style={styles.statLabel}>
                Total Orders
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons
                  name="time-outline"
                  size={21}
                  color="#FFC857"
                />
              </View>

              <Text style={styles.statNumber}>
                {activeOrders}
              </Text>

              <Text style={styles.statLabel}>
                Active Orders
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={21}
                  color={GREEN}
                />
              </View>

              <Text style={styles.statNumber}>
                {deliveredOrders}
              </Text>

              <Text style={styles.statLabel}>
                Delivered
              </Text>
            </View>
          </View>

          {/* PROFILE MENU SECTIONS */}
          {menuSections.map((section) => (
            <View key={section.title}>
              <Text style={styles.sectionTitle}>
                {section.title}
              </Text>

              <View style={styles.menuContainer}>
                {section.items.map((item, index) =>
                  renderMenuItem(
                    item,
                    index,
                    section.items.length
                  )
                )}
              </View>
            </View>
          ))}

          {/* LOGOUT */}
          <Text style={styles.sectionTitle}>
            ACCOUNT ACTIONS
          </Text>

          <Pressable
            style={styles.logoutButton}
            onPress={() => {
              void performSafeLogout(() => {
                activeSessionUserId.current = null;
                setProfileData(null);
                router.replace("/login" as any);
              });
            }}
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color="#FF6464"
            />

            <Text style={styles.logoutText}>
              Logout
            </Text>

            <Ionicons
              name="chevron-forward"
              size={19}
              color="#FF6464"
            />
          </Pressable>

          {/* APP VERSION */}
          <Text style={styles.versionText}>
            EV CONNECT · Version 1.0.0
          </Text>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}







// import React from "react";
// import {
//   View,
//   Text,
//   Pressable,
//   ScrollView,
//   StyleSheet,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { StatusBar } from "expo-status-bar";
// import { useRouter } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";

// import { styles } from "./ProfileScreen.styles";
// import { useOrders } from "./context/OrderContext";

// export default function ProfileScreen() {
//   const router = useRouter();
//   const { orders } = useOrders();

//   const totalOrders = orders.length;

//   const activeOrders = orders.filter(
//     (order) => order.status !== "Delivered"
//   ).length;

//   const deliveredOrders = orders.filter(
//     (order) => order.status === "Delivered"
//   ).length;

//   const menuItems = [
//     {
//       icon: "person-outline" as const,
//       title: "Personal Information",
//       subtitle: "Manage your name, email and phone",
//       comingSoon: true,
//     },
//     {
//       icon: "location-outline" as const,
//       title: "My Addresses",
//       subtitle: "Manage your delivery addresses",
//       comingSoon: true,
//     },
//     {
//       icon: "bag-handle-outline" as const,
//       title: "My Orders",
//       subtitle: "View and track your purchases",
//       comingSoon: false,
//     },
//     {
//       icon: "card-outline" as const,
//       title: "Payment Methods",
//       subtitle: "Manage your payment preferences",
//       comingSoon: true,
//     },
//     {
//       icon: "notifications-outline" as const,
//       title: "Notifications",
//       subtitle: "Stay updated on your orders",
//       comingSoon: true,
//     },
//     {
//       icon: "headset-outline" as const,
//       title: "Help & Support",
//       subtitle: "Get assistance with your purchases",
//       comingSoon: true,
//     },
//   ];

//   return (
//     <SafeAreaView
//       style={styles.safeArea}
//       edges={["top", "bottom"]}
//     >
//       <StatusBar style="light" />

//       <View style={styles.container}>
//         {/* Header */}
//         <View style={styles.header}>
//           <View style={styles.headerRow}>
//             <Pressable
//               style={styles.backButton}
//               onPress={() => {
//                 if (router.canGoBack()) {
//                   router.back();
//                 } else {
//                   router.replace("/shop" as any);
//                 }
//               }}
//             >
//               <Ionicons
//                 name="arrow-back"
//                 size={22}
//                 color="#39EF75"
//               />
//             </Pressable>

//             <View style={styles.headerText}>
//               <Text style={styles.headerTitle}>My Profile</Text>
//               <Text style={styles.headerSubtitle}>
//                 Manage your account and preferences
//               </Text>
//             </View>

//             <Ionicons
//               name="settings-outline"
//               size={23}
//               color="#39EF75"
//             />
//           </View>
//         </View>

//         <ScrollView
//           style={styles.scrollView}
//           contentContainerStyle={styles.content}
//           showsVerticalScrollIndicator={false}
//         >
//           {/* Profile Card */}
//           <View style={styles.profileCard}>
//             <View style={styles.profileTop}>
//               <View style={styles.avatarContainer}>
//                 <Ionicons
//                   name="person"
//                   size={42}
//                   color="#39EF75"
//                 />
//               </View>

//               <View style={styles.profileInfo}>
//                 <Text style={styles.profileName}>
//                   EV Connect User
//                 </Text>
//                 <Text style={styles.profileEmail}>
//                   Complete your profile details
//                 </Text>

//                 <View style={styles.memberBadge}>
//                   <Ionicons
//                     name="flash"
//                     size={12}
//                     color="#39EF75"
//                   />
//                   <Text style={styles.memberBadgeText}>
//                     EV Connect Member
//                   </Text>
//                 </View>
//               </View>
//             </View>

//             <View style={styles.profileDivider} />

//             <View style={styles.profileFooter}>
//               <Ionicons
//                 name="shield-checkmark-outline"
//                 size={17}
//                 color="#39EF75"
//               />
//               <Text style={styles.profileFooterText}>
//                 Your EV Connect account
//               </Text>
//             </View>
//           </View>

//           {/* Account Statistics */}
//           <Text style={styles.sectionTitle}>ACCOUNT OVERVIEW</Text>

//           <View style={styles.statsContainer}>
//             <View style={styles.statCard}>
//               <View style={styles.statIcon}>
//                 <Ionicons
//                   name="bag-handle-outline"
//                   size={22}
//                   color="#39EF75"
//                 />
//               </View>
//               <Text style={styles.statNumber}>{totalOrders}</Text>
//               <Text style={styles.statLabel}>Total Orders</Text>
//             </View>

//             <View style={styles.statCard}>
//               <View style={styles.statIcon}>
//                 <Ionicons
//                   name="time-outline"
//                   size={22}
//                   color="#FFC857"
//                 />
//               </View>
//               <Text style={styles.statNumber}>{activeOrders}</Text>
//               <Text style={styles.statLabel}>Active Orders</Text>
//             </View>

//             <View style={styles.statCard}>
//               <View style={styles.statIcon}>
//                 <Ionicons
//                   name="checkmark-circle-outline"
//                   size={22}
//                   color="#39EF75"
//                 />
//               </View>
//               <Text style={styles.statNumber}>{deliveredOrders}</Text>
//               <Text style={styles.statLabel}>Delivered</Text>
//             </View>
//           </View>

//           {/* Account Menu */}
//           <Text style={styles.sectionTitle}>MY ACCOUNT</Text>

//           <View style={styles.menuContainer}>
//             {menuItems.map((item, index) => {
//               const menuContent = (
//                 <>
//                   <View style={styles.menuIconContainer}>
//                     <Ionicons
//                       name={item.icon}
//                       size={22}
//                       color="#39EF75"
//                     />
//                   </View>

//                   <View style={styles.menuTextContainer}>
//                     <Text style={styles.menuTitle}>
//                       {item.title}
//                     </Text>
//                     <Text style={styles.menuSubtitle}>
//                       {item.subtitle}
//                     </Text>
//                   </View>

//                   {item.comingSoon ? (
//                     <Text style={styles.comingSoonText}>
//                       Open
//                     </Text>
//                   ) : (
//                     <Ionicons
//                       name="chevron-forward"
//                       size={19}
//                       color="#39EF75"
//                     />
//                   )}
//                 </>
//               );

//               return item.comingSoon ? (
//                 <View
//                   key={item.title}
//                   style={[
//                     styles.menuItem,
//                     index !== menuItems.length - 1 &&
//                       styles.menuBorder,
//                   ]}
//                 >
//                   {menuContent}
//                 </View>
//               ) : (
//                 <Pressable
//                   key={item.title}
//                   style={[
//                     styles.menuItem,
//                     index !== menuItems.length - 1 &&
//                       styles.menuBorder,
//                   ]}
//                   onPress={() =>
//                     router.push("/order-history" as any)
//                   }
//                 >
//                   {menuContent}
//                 </Pressable>
//               );
//             })}
//           </View>

//           {/* App Information */}
//           <Text style={styles.sectionTitle}>MORE</Text>

//           <View style={styles.menuContainer}>
//             <View style={styles.menuItem}>
//               <View style={styles.menuIconContainer}>
//                 <Ionicons
//                   name="information-circle-outline"
//                   size={22}
//                   color="#39EF75"
//                 />
//               </View>

//               <View style={styles.menuTextContainer}>
//                 <Text style={styles.menuTitle}>
//                   About EV Connect
//                 </Text>
//                 <Text style={styles.menuSubtitle}>
//                   Your electric mobility companion
//                 </Text>
//               </View>

//               <Text style={styles.comingSoonText}>Open</Text>
//             </View>
//           </View>

//           <Text style={styles.versionText}>
//             EV CONNECT · Version 1.0.0
//           </Text>
//         </ScrollView>
//       </View>
//     </SafeAreaView>
//   );
// }
