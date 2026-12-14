import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  TextInput,
  Switch,
  Linking,
  Modal,
} from "react-native";

import { router } from "expo-router";
import { performSafeLogout } from "../services/api/logoutHelper";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Building2,
  CreditCard,
  ShieldCheck,
  Headphones,
  FileText,
  ChevronRight,
  LogOut,
  Pencil,
  Bell,
  CalendarDays,
  Clock,
  Zap,
  Plug,
  Search,
  Activity,
  Lock,
  Eye,
  EyeOff,
  HelpCircle,
  Shield,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
} from "lucide-react-native";
import { styles } from "./ProfileScreen.styles";
import {
  getMyProfile,
  listMyBankDetails,
  listMyStations,
  listSupplierBookings,
  type BankDetail,
  type SupplierBooking,
  type SupplierProfile,
} from "../services/api/supplier";

const COLORS = {
  primary: "#55B96B",
  primaryDark: "#3F9853",
  lightGreen: "#8BD49A",
  softGreen: "#EAF7EC",
  background: "#F6FBF6",
  white: "#FFFFFF",
  text: "#26352A",
  secondary: "#718174",
  border: "#D8E9DB",
  danger: "#D45A5A",
  dangerBg: "#FCECEC",
};

type Station = {
  id: string;
  name: string;
  area: string;
  address: string;
  hours: string;
  availability: string;
  connectors: string;
  points: number;
  status: string;
  sessions: string;
  revenue: string;
  manager: string;
  managerPhone: string;
};

type Screen =
  | "profile"
  | "bankDetails"
  | "stationOverview"
  | "stations"
  | "details"
  | "personalInformation"
  | "accountSettings"
  | "notifications"
  | "helpSupport"
  | "termsPrivacy";

export default function SupplierProfileScreen() {
  const [account, setAccount] = useState<SupplierProfile | null>(null);
  const [bank, setBank] = useState<BankDetail | null>(null);
  const [myStations, setMyStations] = useState<any[]>([]);
  const [myBookings, setMyBookings] = useState<SupplierBooking[]>([]);

  const missing = "Not provided";
  const supplier = {
    name: account?.name ?? "...",
    id: account?.supplierId ?? "",
    email: account?.email ?? "",
    phone: account?.mobile ?? "",
    businessType: "EV Charging Station Supplier",
    address: account?.currentAddress || account?.permanentAddress || account?.city || missing,
    registrationDate: account
      ? new Date(account.registeredAt * 1000).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "",
    bankName: bank?.bankName ?? missing,
    accountNumber: bank?.accountNumberMasked ?? missing,
    ifscCode: bank?.ifscCode ?? missing,
    settlement: "Starts when payments are added",
    verification: bank?.verificationStatus ?? missing,
  };

  const [isEditing, setIsEditing] = useState(false);
  const [activeScreen, setActiveScreen] = useState<Screen>("profile");
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [email, setEmail] = useState(supplier.email);
  const [phone, setPhone] = useState(supplier.phone);

  const [savedEmail, setSavedEmail] = useState(supplier.email);
  const [savedPhone, setSavedPhone] = useState(supplier.phone);

  useEffect(() => {
    getMyProfile()
      .then((data) => {
        setAccount(data);
        setEmail(data.email ?? "");
        setPhone(data.mobile ?? "");
        setSavedEmail(data.email ?? "");
        setSavedPhone(data.mobile ?? "");
      })
      .catch((error) =>
        Alert.alert("Profile", error?.message ?? "Unable to load your profile.")
      );
    listMyBankDetails().then((rows) => setBank(rows[0] ?? null)).catch(() => {});
    listMyStations().then(setMyStations).catch(() => {});
    listSupplierBookings().then(setMyBookings).catch(() => {});
  }, []);

  // SECURITY STATES

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // NOTIFICATION STATES

  const [bookingNotifications, setBookingNotifications] = useState(true);
  const [paymentNotifications, setPaymentNotifications] = useState(true);
  const [stationNotifications, setStationNotifications] = useState(true);
  const [systemNotifications, setSystemNotifications] = useState(true);

  // LOGOUT POPUP STATE

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const stations: Station[] = myStations.map((s) => {
    const live = myBookings.filter(
      (b) => b.stationName === s.name && b.bookingStatus !== "cancelled"
    );

    return {
      id: s.id,
      name: s.name,
      area: s.location,
      address: s.location,
      hours: s.hours,
      availability: `${s.available}/${s.total} chargers`,
      connectors: s.type,
      points: s.total,
      status: s.status === "Active" ? "Operational" : s.status,
      sessions: String(live.length),
      revenue: "Payment pending",
      manager: supplier.name,
      managerPhone: s.contact,
    };
  });

  const totalStations = stations.length;

  const totalChargingPoints = stations.reduce(
    (total, station) => total + station.points,
    0
  );

  const operationalStations = stations.filter(
    (station) => station.status === "Operational"
  ).length;

  const maintenanceStations = stations.filter(
    (station) => station.status === "Maintenance"
  ).length;

  const filteredStations = stations.filter((station) => {
    const search = searchQuery.toLowerCase();

    return (
      station.name.toLowerCase().includes(search) ||
      station.area.toLowerCase().includes(search) ||
      station.address.toLowerCase().includes(search) ||
      station.id.toLowerCase().includes(search)
    );
  });

  // SAVE PROFILE WITH POPUP VALIDATION

  const handleSaveProfile = () => {
    const errors: string[] = [];

    if (!email.trim()) {
      errors.push("Email Address is required.");
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email.trim())) {
        errors.push("Please enter a valid email address.");
      }
    }

    const digits = phone.replace(/\D/g, "");

    if (!phone.trim()) {
      errors.push("Mobile Number is required.");
    } else if (
      digits.length !== 10 &&
      !(digits.length === 12 && digits.startsWith("91"))
    ) {
      errors.push("Please enter a valid 10-digit mobile number.");
    }

    if (errors.length > 0) {
      Alert.alert(
        "Please Check Your Details",
        errors.join("\n\n"),
        [{ text: "OK" }]
      );
      return;
    }

    setSavedEmail(email.trim());
    setSavedPhone(phone.trim());
    setIsEditing(false);

    Alert.alert(
      "Profile Updated",
      "Your contact details have been updated successfully."
    );
  };

  // CHANGE PASSWORD WITH POPUP VALIDATION

  const handleChangePassword = () => {
    const errors: string[] = [];

    if (!currentPassword.trim()) {
      errors.push("Current Password is required.");
    }

    if (!newPassword.trim()) {
      errors.push("New Password is required.");
    } else if (newPassword.length < 8) {
      errors.push("New Password must contain at least 8 characters.");
    }

    if (!confirmPassword.trim()) {
      errors.push("Confirm New Password is required.");
    } else if (
      newPassword.trim() &&
      newPassword !== confirmPassword
    ) {
      errors.push("New Password and Confirm Password do not match.");
    }

    if (errors.length > 0) {
      Alert.alert(
        "Please Check Your Password",
        errors.join("\n\n"),
        [{ text: "OK" }]
      );
      return;
    }

    Alert.alert(
      "Password Updated",
      "Your password has been changed successfully."
    );

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  // BACK NAVIGATION

  const handleBack = () => {
    if (isEditing) {
      setEmail(savedEmail);
      setPhone(savedPhone);
      setIsEditing(false);
      return;
    }

    if (activeScreen === "bankDetails") {
      setActiveScreen("profile");
      return;
    }

    if (
      activeScreen === "personalInformation" ||
      activeScreen === "accountSettings" ||
      activeScreen === "notifications" ||
      activeScreen === "helpSupport" ||
      activeScreen === "termsPrivacy"
    ) {
      setActiveScreen("profile");
      return;
    }

    if (activeScreen === "details") {
      setActiveScreen("stations");
      return;
    }

    if (activeScreen === "stations") {
      setActiveScreen("stationOverview");
      setSearchQuery("");
      return;
    }

    if (activeScreen === "stationOverview") {
      setActiveScreen("profile");
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Supplier/(tabs)" as any);
    }
  };

  // OPEN STATION DETAILS

  const openStationDetails = (station: Station) => {
    setSelectedStation(station);
    setActiveScreen("details");
  };

  // LOGOUT POPUP

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  // CONFIRM LOGOUT

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    await performSafeLogout(() => {
      router.replace("/login" as any);
    });
  };

  // CANCEL LOGOUT

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  // SUPPORT ACTIONS

  const handleEmailSupport = () => {
    Linking.openURL(
      "mailto:support@evconnect.com?subject=Supplier%20Support"
    ).catch(() => {
      Alert.alert("Email Unavailable", "Unable to open your email application.");
    });
  };

  const handleCallSupport = () => {
    Linking.openURL("tel:+911800123456").catch(() => {
      Alert.alert("Call Unavailable", "Unable to open the phone application.");
    });
  };

  // PROFILE ITEM

  const ProfileItem = ({
    icon,
    title,
    value,
  }: {
    icon: React.ReactNode;
    title: string;
    value: string;
  }) => (
    <View style={styles.infoItem}>
      {icon}
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{title}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );

  // MENU ITEM

  const MenuItem = ({
    icon,
    title,
    subtitle,
    onPress,
    danger = false,
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    onPress: () => void;
    danger?: boolean;
  }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.menuItem}
    >
      <View style={[styles.menuIcon, danger && styles.dangerIcon]}>
        {icon}
      </View>

      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <ChevronRight size={19} color={COLORS.secondary} />
    </TouchableOpacity>
  );

  // STATION INFORMATION ROW

  const StationInfoRow = ({
    icon,
    title,
    value,
  }: {
    icon: React.ReactNode;
    title: string;
    value: string;
  }) => (
    <View style={styles.stationInfoRow}>
      <View style={styles.stationInfoIcon}>{icon}</View>
      <Text style={styles.stationInfoTitle}>{title}</Text>
      <Text style={styles.stationInfoValue}>{value}</Text>
    </View>
  );

  // STATISTIC CARD

  const StatisticCard = ({
    icon,
    value,
    label,
  }: {
    icon: React.ReactNode;
    value: string;
    label: string;
  }) => (
    <View style={styles.statisticCard}>
      {icon}
      <Text style={styles.statisticValue}>{value}</Text>
      <Text style={styles.statisticLabel}>{label}</Text>
    </View>
  );

  // COMMON PAGE CARD

  const PageCard = ({ children }: { children: React.ReactNode }) => (
    <View style={styles.pageCard}>{children}</View>
  );

  // COMMON PAGE DESCRIPTION

  const PageDescription = ({ children }: { children: string }) => (
    <Text style={styles.pageDescription}>{children}</Text>
  );

  // NOTIFICATION ROW

  const NotificationRow = ({
    title,
    subtitle,
    value,
    onChange,
  }: {
    title: string;
    subtitle: string;
    value: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <View style={styles.notificationRow}>
      <View style={styles.notificationContent}>
        <Text style={styles.notificationRowTitle}>{title}</Text>
        <Text style={styles.notificationRowSubtitle}>{subtitle}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{
          false: "#D5DED6",
          true: COLORS.lightGreen,
        }}
        thumbColor={value ? COLORS.primaryDark : "#FFFFFF"}
      />
    </View>
  );

  // SCREEN TITLE

  const screenTitle = isEditing
    ? "Edit Profile"
    : activeScreen === "bankDetails"
    ? "Bank Details"
    : activeScreen === "stationOverview"
    ? "Station Management"
    : activeScreen === "stations"
    ? "Charging Stations"
    : activeScreen === "details"
    ? "Station Details"
    : activeScreen === "personalInformation"
    ? "Personal Information"
    : activeScreen === "accountSettings"
    ? "Account Settings"
    : activeScreen === "notifications"
    ? "Notifications"
    : activeScreen === "helpSupport"
    ? "Help & Support"
    : activeScreen === "termsPrivacy"
    ? "Terms & Privacy"
    : "My Profile";

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      {/* HEADER */}

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
        >
          <ArrowLeft size={21} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{screenTitle}</Text>

        {activeScreen === "profile" && !isEditing ? (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => {
              setEmail(savedEmail);
              setPhone(savedPhone);
              setIsEditing(true);
            }}
          >
            <Pencil size={17} color={COLORS.primaryDark} />
          </TouchableOpacity>
        ) : (
          <View style={styles.rightHeaderSpacer} />
        )}
      </View>

      {/* EDIT PROFILE */}

      {isEditing ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.editScrollContent}
        >
          <View style={styles.editContent}>
            <Text style={styles.editFieldLabel}>Email Address</Text>

            <View style={styles.editInputContainer}>
              <Mail size={19} color={COLORS.primaryDark} />

              <TextInput
                style={styles.editInput}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter email address"
                placeholderTextColor="#9AA99C"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={styles.editFieldLabel}>Mobile Number</Text>

            <View style={styles.editInputContainer}>
              <Phone size={19} color={COLORS.primaryDark} />

              <TextInput
                style={styles.editInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter mobile number"
                placeholderTextColor="#9AA99C"
                keyboardType="phone-pad"
                maxLength={16}
              />
            </View>

            <TouchableOpacity
              onPress={handleSaveProfile}
              style={styles.saveButton}
            >
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : activeScreen === "bankDetails" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            Your settlement account details are displayed below.
            Account information is masked for security.
          </PageDescription>

          <PageCard>
            <ProfileItem
              icon={<Building2 size={20} color={COLORS.primaryDark} />}
              title="Bank Name"
              value={supplier.bankName}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<CreditCard size={20} color={COLORS.primaryDark} />}
              title="Account Number"
              value={supplier.accountNumber}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<FileText size={20} color={COLORS.primaryDark} />}
              title="IFSC Code"
              value={supplier.ifscCode}
            />
          </PageCard>

          <Text style={styles.sectionTitle}>Settlement Information</Text>

          <PageCard>
            <StationInfoRow
              icon={<Clock size={17} color={COLORS.primaryDark} />}
              title="Settlement Cycle"
              value={supplier.settlement}
            />

            <StationInfoRow
              icon={<ShieldCheck size={17} color={COLORS.primaryDark} />}
              title="Verification"
              value={supplier.verification}
            />
          </PageCard>

          <View style={styles.noticeBox}>
            <ShieldCheck size={19} color={COLORS.primaryDark} />
            <Text style={styles.noticeText}>
              Your bank information is kept confidential and
              used only for supplier settlement purposes.
            </Text>
          </View>
        </ScrollView>
      ) : activeScreen === "personalInformation" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            View your registered supplier and business information.
          </PageDescription>

          <PageCard>
            <ProfileItem
              icon={<UserRound size={19} color={COLORS.primaryDark} />}
              title="Supplier Name"
              value={supplier.name}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<Mail size={19} color={COLORS.primaryDark} />}
              title="Email Address"
              value={savedEmail}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<Phone size={19} color={COLORS.primaryDark} />}
              title="Mobile Number"
              value={savedPhone}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<Building2 size={19} color={COLORS.primaryDark} />}
              title="Business Type"
              value={supplier.businessType}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<MapPin size={19} color={COLORS.primaryDark} />}
              title="Business Address"
              value={supplier.address}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<CalendarDays size={19} color={COLORS.primaryDark} />}
              title="Registration Date"
              value={supplier.registrationDate}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<ShieldCheck size={19} color={COLORS.primaryDark} />}
              title="Supplier ID"
              value={supplier.id}
            />
          </PageCard>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setEmail(savedEmail);
              setPhone(savedPhone);
              setIsEditing(true);
            }}
            style={styles.primaryButton}
          >
            <Pencil size={17} color={COLORS.white} />
            <Text style={styles.primaryButtonText}>
              Edit Contact Details
            </Text>
          </TouchableOpacity>
        </ScrollView>
      ) : activeScreen === "accountSettings" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            Manage your supplier account security and login settings.
          </PageDescription>

          <PageCard>
            <View style={styles.securityHeading}>
              <ShieldCheck size={22} color={COLORS.primaryDark} />
              <Text style={styles.securityHeadingText}>
                Account Security
              </Text>
            </View>

            <View style={styles.securityRow}>
              <View style={styles.securityRowContent}>
                <Text style={styles.securityRowTitle}>
                  Account Verification
                </Text>
                <Text style={styles.securityRowSubtitle}>
                  Your supplier account is verified.
                </Text>
              </View>
              <CheckCircle2 size={21} color={COLORS.primaryDark} />
            </View>

            <View style={styles.separator} />

            <View style={styles.securityRow}>
              <View style={styles.securityRowContent}>
                <Text style={styles.securityRowTitle}>Login Email</Text>
                <Text style={styles.securityRowSubtitle}>
                  {savedEmail}
                </Text>
              </View>
              <Shield size={20} color={COLORS.primaryDark} />
            </View>

            <View style={styles.separator} />

            <View style={styles.securityRow}>
              <View style={styles.securityRowContent}>
                <Text style={styles.securityRowTitle}>
                  Registered Mobile
                </Text>
                <Text style={styles.securityRowSubtitle}>
                  {savedPhone}
                </Text>
              </View>
              <Shield size={20} color={COLORS.primaryDark} />
            </View>
          </PageCard>

          <Text style={styles.sectionTitle}>Change Password</Text>

          <PageCard>
            <Text style={styles.securityDescription}>
              Update your password regularly to keep your supplier account secure.
            </Text>

            <Text style={styles.fieldLabel}>Current Password</Text>

            <View style={styles.inputContainer}>
              <Lock size={18} color={COLORS.primaryDark} />
              <TextInput
                style={styles.inputStyle}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Enter current password"
                placeholderTextColor="#9AA99C"
                secureTextEntry={!showCurrentPassword}
              />
              <TouchableOpacity
                onPress={() =>
                  setShowCurrentPassword(!showCurrentPassword)
                }
              >
                {showCurrentPassword ? (
                  <EyeOff size={18} color={COLORS.secondary} />
                ) : (
                  <Eye size={18} color={COLORS.secondary} />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>New Password</Text>

            <View style={styles.inputContainer}>
              <Lock size={18} color={COLORS.primaryDark} />
              <TextInput
                style={styles.inputStyle}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password"
                placeholderTextColor="#9AA99C"
                secureTextEntry={!showNewPassword}
              />
              <TouchableOpacity
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? (
                  <EyeOff size={18} color={COLORS.secondary} />
                ) : (
                  <Eye size={18} color={COLORS.secondary} />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Confirm New Password</Text>

            <View style={styles.inputContainer}>
              <Lock size={18} color={COLORS.primaryDark} />
              <TextInput
                style={styles.inputStyle}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor="#9AA99C"
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleChangePassword}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>
                Update Password
              </Text>
            </TouchableOpacity>
          </PageCard>

          <View style={styles.noticeBox}>
            <ShieldCheck size={19} color={COLORS.primaryDark} />
            <Text style={styles.noticeText}>
              Keep your login credentials private. EV Connect support
              will never ask you to share your password.
            </Text>
          </View>
        </ScrollView>
      ) : activeScreen === "notifications" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            Receive updates about bookings, charging station activity,
            payments and important supplier account information.
          </PageDescription>

          <Text style={styles.sectionTitle}>
            Notification Preferences
          </Text>

          <PageCard>
            <NotificationRow
              title="Booking Notifications"
              subtitle="Get alerts when customers book charging slots at your stations."
              value={bookingNotifications}
              onChange={setBookingNotifications}
            />

            <View style={styles.separator} />

            <NotificationRow
              title="Payment Notifications"
              subtitle="Receive payment, settlement and transaction updates."
              value={paymentNotifications}
              onChange={setPaymentNotifications}
            />

            <View style={styles.separator} />

            <NotificationRow
              title="Station Notifications"
              subtitle="Get updates about station availability, maintenance and operations."
              value={stationNotifications}
              onChange={setStationNotifications}
            />

            <View style={styles.separator} />

            <NotificationRow
              title="System Notifications"
              subtitle="Receive important EV Connect account and service announcements."
              value={systemNotifications}
              onChange={setSystemNotifications}
            />
          </PageCard>

          <Text style={styles.sectionTitle}>
            Recent Supplier Notifications
          </Text>

          <PageCard>
            <View style={styles.recentNotificationRow}>
              <View style={styles.notificationIcon}>
                <CalendarDays size={19} color={COLORS.primaryDark} />
              </View>
              <View style={styles.recentNotificationContent}>
                <Text style={styles.notificationTitle}>
                  New Charging Booking
                </Text>
                <Text style={styles.notificationDescription}>
                  A customer booked a charging slot at Green Energy Park Station.
                </Text>
                <Text style={styles.notificationTime}>
                  Today · 10:30 AM
                </Text>
              </View>
            </View>

            <View style={styles.separator} />

            <View style={styles.recentNotificationRow}>
              <View style={styles.notificationIcon}>
                <CreditCard size={19} color={COLORS.primaryDark} />
              </View>
              <View style={styles.recentNotificationContent}>
                <Text style={styles.notificationTitle}>Payment Update</Text>
                <Text style={styles.notificationDescription}>
                  Your weekly settlement information has been updated.
                </Text>
                <Text style={styles.notificationTime}>
                  Yesterday · 04:15 PM
                </Text>
              </View>
            </View>

            <View style={styles.separator} />

            <View style={styles.recentNotificationRow}>
              <View style={styles.notificationIcon}>
                <Zap size={19} color={COLORS.primaryDark} />
              </View>
              <View style={styles.recentNotificationContent}>
                <Text style={styles.notificationTitle}>
                  Station Status Update
                </Text>
                <Text style={styles.notificationDescription}>
                  North Gate EV Point is currently under maintenance.
                </Text>
                <Text style={styles.notificationTime}>
                  2 days ago · 09:00 AM
                </Text>
              </View>
            </View>
          </PageCard>

          <Text style={styles.smallNote}>
            Sample notifications are displayed for demonstration.
            Live booking notifications require backend integration.
          </Text>
        </ScrollView>
      ) : activeScreen === "helpSupport" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            Need assistance with your supplier account, bookings,
            charging stations or settlements? We are here to help.
          </PageDescription>

          <Text style={styles.sectionTitle}>Contact Support</Text>

          <PageCard>
            <TouchableOpacity
              onPress={handleCallSupport}
              activeOpacity={0.7}
              style={styles.supportRow}
            >
              <View style={styles.supportIcon}>
                <Phone size={20} color={COLORS.primaryDark} />
              </View>
              <View style={styles.supportContent}>
                <Text style={styles.supportTitle}>Call Support</Text>
                <Text style={styles.supportSubtitle}>
                  Contact our supplier support team
                </Text>
              </View>
              <ChevronRight size={19} color={COLORS.secondary} />
            </TouchableOpacity>

            <View style={styles.separator} />

            <TouchableOpacity
              onPress={handleEmailSupport}
              activeOpacity={0.7}
              style={styles.supportRow}
            >
              <View style={styles.supportIcon}>
                <Mail size={20} color={COLORS.primaryDark} />
              </View>
              <View style={styles.supportContent}>
                <Text style={styles.supportTitle}>Email Support</Text>
                <Text style={styles.supportSubtitle}>
                  Send your questions or complaints
                </Text>
              </View>
              <ChevronRight size={19} color={COLORS.secondary} />
            </TouchableOpacity>
          </PageCard>

          <Text style={styles.sectionTitle}>
            Frequently Asked Questions
          </Text>

          <PageCard>
            {[
              {
                question: "How can I manage my charging stations?",
                answer:
                  "Open Station Management from your profile to view your registered stations, charging points and station status.",
              },
              {
                question: "How do I receive booking notifications?",
                answer:
                  "Open Notifications and enable Booking Notifications to receive booking alerts. Live alerts require backend notification integration.",
              },
              {
                question: "Where can I view my bank details?",
                answer:
                  "Open Bank Account Details on your profile and select Manage Bank Details to view your bank name, account number and IFSC code.",
              },
              {
                question: "How can I update my contact details?",
                answer:
                  "Tap the pencil icon on your profile, update your email address or mobile number and select Save Changes.",
              },
              {
                question: "How can I contact EV Connect support?",
                answer:
                  "Use Call Support or Email Support on this page to contact the support team.",
              },
            ].map((item, index) => (
              <View key={index}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => Alert.alert(item.question, item.answer)}
                  style={styles.faqRow}
                >
                  <HelpCircle size={19} color={COLORS.primaryDark} />
                  <Text style={styles.faqQuestion}>
                    {item.question}
                  </Text>
                  <ChevronRight size={18} color={COLORS.secondary} />
                </TouchableOpacity>

                {index !== 4 && <View style={styles.separator} />}
              </View>
            ))}
          </PageCard>
        </ScrollView>
      ) : activeScreen === "termsPrivacy" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            Information about using the EV Connect supplier application.
          </PageDescription>

          <PageCard>
            <View style={styles.policyHeading}>
              <FileText size={20} color={COLORS.primaryDark} />
              <Text style={styles.policyTitle}>Terms & Conditions</Text>
            </View>

            <Text style={styles.policyText}>
              Suppliers are responsible for maintaining accurate
              business, charging station and contact information
              in the EV Connect application.
            </Text>

            <Text style={styles.policyText}>
              Suppliers should keep their station availability,
              charging point information and operating hours updated.
            </Text>

            <Text style={styles.policyText}>
              Booking and settlement information should be reviewed
              regularly through the supplier account.
            </Text>

            <View style={styles.separator} />

            <View style={styles.policyHeading}>
              <ShieldCheck size={20} color={COLORS.primaryDark} />
              <Text style={styles.policyTitle}>Privacy Policy</Text>
            </View>

            <Text style={styles.policyText}>
              Supplier contact, business and bank information should
              be used only for providing EV Connect services.
            </Text>

            <Text style={styles.policyText}>
              Account information should be kept confidential.
              Suppliers should not share their login credentials
              with other people.
            </Text>

            <Text style={styles.policyText}>
              Personal and business information should be handled
              securely and accessed only for authorized purposes.
            </Text>
          </PageCard>

          <View style={styles.noticeBox}>
            <AlertCircle size={19} color={COLORS.primaryDark} />
            <Text style={styles.noticeText}>
              This is sample policy content for your demo application.
              Replace it with your approved legal terms and privacy policy
              before publishing.
            </Text>
          </View>
        </ScrollView>
      ) : activeScreen === "stationOverview" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            Monitor your registered charging stations,
            charging points and station operations.
          </PageDescription>

          <Text style={styles.sectionTitle}>Station Overview</Text>

          <View style={styles.statisticsRow}>
            <StatisticCard
              icon={<Building2 size={23} color={COLORS.primaryDark} />}
              value={String(totalStations)}
              label="Total Stations"
            />

            <StatisticCard
              icon={<Zap size={23} color={COLORS.primaryDark} />}
              value={String(totalChargingPoints)}
              label="Charging Points"
            />
          </View>

          <View style={styles.statisticsRow}>
            <StatisticCard
              icon={<Plug size={23} color={COLORS.primaryDark} />}
              value="CCS2, Type 2"
              label="Connector Types"
            />

            <StatisticCard
              icon={<Clock size={23} color={COLORS.primaryDark} />}
              value="24×7"
              label="Operating Hours"
            />
          </View>

          <Text style={styles.sectionTitle}>Station Status</Text>

          <PageCard>
            <View style={styles.stationPerformanceStatus}>
              <Text style={styles.statusLabel}>
                Operational Stations
              </Text>
              <Text style={styles.operationalValue}>
                {operationalStations}
              </Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.stationPerformanceStatusLast}>
              <Text style={styles.statusLabel}>
                Under Maintenance
              </Text>
              <Text style={styles.maintenanceValue}>
                {maintenanceStations}
              </Text>
            </View>
          </PageCard>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setSearchQuery("");
              setActiveScreen("stations");
            }}
            style={styles.primaryButton}
          >
            <Building2 size={19} color={COLORS.white} />
            <Text style={styles.primaryButtonText}>
              View All Stations
            </Text>
            <ChevronRight size={19} color={COLORS.white} />
          </TouchableOpacity>
        </ScrollView>
      ) : activeScreen === "stations" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            Manage and view all charging locations registered
            under your supplier account.
          </PageDescription>

          <View style={styles.stationSearch}>
            <Search size={19} color={COLORS.secondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search station, area or address"
              placeholderTextColor="#9AA99C"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <Text style={styles.stationCountText}>
            {totalStations} Stations · {totalChargingPoints} Charging Points
          </Text>

          {filteredStations.length === 0 ? (
            <PageCard>
              <Search size={30} color={COLORS.secondary} />
              <Text style={styles.emptyStateTitle}>
                No Stations Found
              </Text>
              <Text style={styles.emptyStateDescription}>
                Try another station name or area.
              </Text>
            </PageCard>
          ) : (
            filteredStations.map((station) => (
              <PageCard key={station.id}>
                <View style={styles.stationCardHeader}>
                  <View style={styles.stationNameContainer}>
                    <Text style={styles.stationName}>
                      {station.name}
                    </Text>
                    <Text style={styles.stationArea}>
                      {station.area} · {station.id}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.stationStatus,
                      station.status === "Operational"
                        ? styles.operationalValue
                        : styles.maintenanceValue,
                    ]}
                  >
                    {station.status}
                  </Text>
                </View>

                <View style={styles.stationInfoContainer}>
                  <StationInfoRow
                    icon={<MapPin size={16} color={COLORS.primaryDark} />}
                    title="Address"
                    value={station.address}
                  />

                  <StationInfoRow
                    icon={<Clock size={16} color={COLORS.primaryDark} />}
                    title="Operating hours"
                    value={station.hours}
                  />

                  <StationInfoRow
                    icon={<Zap size={16} color="#EAA43B" />}
                    title="Charging points"
                    value={String(station.points)}
                  />
                </View>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => openStationDetails(station)}
                  style={styles.viewDetailsButton}
                >
                  <Text style={styles.viewDetailsText}>
                    View station details
                  </Text>
                  <ChevronRight size={17} color={COLORS.primaryDark} />
                </TouchableOpacity>
              </PageCard>
            ))
          )}
        </ScrollView>
      ) : activeScreen === "details" && selectedStation ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageCard>
            <View style={styles.stationDetailHeader}>
              <View style={styles.stationDetailTitleRow}>
                <Zap size={30} color="#EAA43B" />

                <View style={styles.stationDetailTitleContainer}>
                  <Text style={styles.stationDetailName}>
                    {selectedStation.name}
                  </Text>
                  <Text style={styles.stationDetailId}>
                    {selectedStation.id} · {selectedStation.area}
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  styles.stationStatus,
                  selectedStation.status === "Operational"
                    ? styles.operationalValue
                    : styles.maintenanceValue,
                ]}
              >
                {selectedStation.status}
              </Text>
            </View>
          </PageCard>

          <PageCard>
            <Text style={styles.stationSectionTitle}>
              Location & Operations
            </Text>

            <StationInfoRow
              icon={<MapPin size={16} color={COLORS.primaryDark} />}
              title="Area"
              value={selectedStation.area}
            />

            <StationInfoRow
              icon={<MapPin size={16} color="#E36A8A" />}
              title="Full address"
              value={selectedStation.address}
            />

            <StationInfoRow
              icon={<Clock size={16} color={COLORS.primaryDark} />}
              title="Operating hours"
              value={selectedStation.hours}
            />

            <StationInfoRow
              icon={<Activity size={16} color={COLORS.primaryDark} />}
              title="Availability"
              value={selectedStation.availability}
            />

            <StationInfoRow
              icon={<Zap size={16} color="#EAA43B" />}
              title="Connectors"
              value={selectedStation.connectors}
            />

            <StationInfoRow
              icon={<Building2 size={16} color={COLORS.primaryDark} />}
              title="Charging points"
              value={String(selectedStation.points)}
            />
          </PageCard>

          <PageCard>
            <Text style={styles.stationSectionTitle}>
              Station Performance
            </Text>

            <View style={styles.performanceRow}>
              {[
                {
                  value: selectedStation.sessions,
                  label: "Sessions",
                },
                {
                  value: selectedStation.revenue,
                  label: "Revenue",
                },
              ].map((item) => (
                <View key={item.label} style={styles.performanceCard}>
                  <Text style={styles.performanceValue}>
                    {item.value}
                  </Text>
                  <Text style={styles.performanceLabel}>
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          </PageCard>

          <PageCard>
            <Text style={styles.stationSectionTitle}>
              Station Contact
            </Text>

            <StationInfoRow
              icon={<UserRound size={17} color={COLORS.primaryDark} />}
              title="Manager"
              value={selectedStation.manager}
            />

            <StationInfoRow
              icon={<Phone size={17} color={COLORS.primaryDark} />}
              title="Phone"
              value={selectedStation.managerPhone}
            />

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                if (selectedStation.managerPhone === "Not provided") {
                  Alert.alert(
                    "Contact Unavailable",
                    "Station manager contact details have not been provided."
                  );
                } else {
                  Alert.alert(
                    "Station Manager",
                    `Contact ${selectedStation.manager} at ${selectedStation.managerPhone}`
                  );
                }
              }}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>
                Contact Station Manager
              </Text>
            </TouchableOpacity>
          </PageCard>
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* PROFILE CARD */}

          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Building2 size={34} color={COLORS.primaryDark} />
            </View>

            <Text style={styles.supplierName}>
              {supplier.name}
            </Text>

            <Text style={styles.supplierId}>
              Supplier ID: {supplier.id}
            </Text>

            <View style={styles.verifiedBadge}>
              <ShieldCheck size={14} color={COLORS.primaryDark} />
              <Text style={styles.verifiedText}>
                Verified Supplier
              </Text>
            </View>

            <Text style={styles.profileDescription}>
              Manage your supplier account and business information
            </Text>
          </View>

          {/* ACCOUNT OVERVIEW */}

          <View style={styles.overviewCard}>
            <View style={styles.overviewItem}>
              <View style={styles.overviewIcon}>
                <Building2 size={19} color={COLORS.primaryDark} />
              </View>
              <Text style={styles.overviewValue}>
                {totalStations}
              </Text>
              <Text style={styles.overviewLabel}>Stations</Text>
            </View>

            <View style={styles.overviewDivider} />

            <View style={styles.overviewItem}>
              <View style={styles.overviewIcon}>
                <CalendarDays size={19} color={COLORS.primaryDark} />
              </View>
              <Text style={styles.overviewValue}>28</Text>
              <Text style={styles.overviewLabel}>Bookings</Text>
            </View>

            <View style={styles.overviewDivider} />

            <View style={styles.overviewItem}>
              <View style={styles.overviewIcon}>
                <CreditCard size={19} color={COLORS.primaryDark} />
              </View>
              <Text style={styles.overviewValue}>Active</Text>
              <Text style={styles.overviewLabel}>Account</Text>
            </View>
          </View>

          {/* CONTACT INFORMATION */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Contact Information
            </Text>

            <View style={styles.sectionCard}>
              <ProfileItem
                icon={<Mail size={18} color={COLORS.primaryDark} />}
                title="Email Address"
                value={savedEmail}
              />

              <View style={styles.separator} />

              <ProfileItem
                icon={<Phone size={18} color={COLORS.primaryDark} />}
                title="Mobile Number"
                value={savedPhone}
              />

              <View style={styles.separator} />

              <ProfileItem
                icon={<MapPin size={18} color={COLORS.primaryDark} />}
                title="Business Address"
                value={supplier.address}
              />
            </View>
          </View>

          {/* BUSINESS INFORMATION */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Business Information
            </Text>

            <View style={styles.sectionCard}>
              <ProfileItem
                icon={<Building2 size={18} color={COLORS.primaryDark} />}
                title="Business Type"
                value={supplier.businessType}
              />

              <View style={styles.separator} />

              <ProfileItem
                icon={<CalendarDays size={18} color={COLORS.primaryDark} />}
                title="Registered Since"
                value={supplier.registrationDate}
              />
            </View>
          </View>

          {/* BANK ACCOUNT DETAILS */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Bank Account Details
            </Text>

            <View style={styles.sectionCard}>
              <ProfileItem
                icon={<Building2 size={18} color={COLORS.primaryDark} />}
                title="Bank Name"
                value={supplier.bankName}
              />

              <View style={styles.separator} />

              <ProfileItem
                icon={<CreditCard size={18} color={COLORS.primaryDark} />}
                title="Account Number"
                value={supplier.accountNumber}
              />

              <TouchableOpacity
                style={styles.manageBankButton}
                activeOpacity={0.75}
                onPress={() => setActiveScreen("bankDetails")}
              >
                <Text style={styles.manageBankText}>
                  Manage Bank Details
                </Text>

                <ChevronRight
                  size={17}
                  color={COLORS.primaryDark}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* STATION MANAGEMENT */}

          <View style={styles.section}>
            <View style={styles.stationManagementCard}>
              <View style={styles.stationManagementHeader}>
                <View style={styles.stationManagementTitleRow}>
                  <View style={styles.stationManagementIcon}>
                    <Zap size={21} color={COLORS.primaryDark} />
                  </View>

                  <Text style={styles.stationManagementTitle}>
                    Station Management
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setActiveScreen("stationOverview")}
                  style={styles.stationManagementView}
                >
                  <Text style={styles.stationManagementViewText}>
                    View
                  </Text>

                  <ChevronRight
                    size={17}
                    color={COLORS.primaryDark}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.stationManagementDescription}>
                View your charging stations, charging points
                and station operations.
              </Text>
            </View>
          </View>

          {/* ACCOUNT & SUPPORT */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Account & Support
            </Text>

            <View style={styles.sectionCard}>
              <MenuItem
                icon={<UserRound size={19} color={COLORS.primaryDark} />}
                title="Personal Information"
                subtitle="View and update your supplier details"
                onPress={() => setActiveScreen("personalInformation")}
              />

              <View style={styles.separator} />

              <MenuItem
                icon={<ShieldCheck size={19} color={COLORS.primaryDark} />}
                title="Account Settings & Security"
                subtitle="Manage password and account security"
                onPress={() => setActiveScreen("accountSettings")}
              />

              <View style={styles.separator} />

              <MenuItem
                icon={<Bell size={19} color={COLORS.primaryDark} />}
                title="Notifications"
                subtitle="Booking, payment and station alerts"
                onPress={() => setActiveScreen("notifications")}
              />

              <View style={styles.separator} />

              <MenuItem
                icon={<Headphones size={19} color={COLORS.primaryDark} />}
                title="Help & Support"
                subtitle="FAQs and supplier assistance"
                onPress={() => setActiveScreen("helpSupport")}
              />

              <View style={styles.separator} />

              <MenuItem
                icon={<FileText size={19} color={COLORS.primaryDark} />}
                title="Terms & Privacy"
                subtitle="View terms and privacy information"
                onPress={() => setActiveScreen("termsPrivacy")}
              />

              <View style={styles.separator} />

              <MenuItem
                icon={<PlayCircle size={19} color={COLORS.primaryDark} />}
                title="Supplier Training Videos"
                subtitle="Watch registration, login & process guides"
                onPress={() => router.push("/Supplier/training-videos" as any)}
              />
            </View>
          </View>

          {/* LOGOUT BUTTON */}

          <TouchableOpacity
            style={styles.logoutButton}
            activeOpacity={0.8}
            onPress={handleLogout}
          >
            <LogOut size={19} color={COLORS.danger} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>
            EV Connect Supplier App · Demo Version 1.0
          </Text>

          <View style={styles.spacer} />
        </ScrollView>
      )}

      {/* CUSTOM LOGOUT CONFIRMATION POPUP */}

      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={cancelLogout}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 25,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 360,
              backgroundColor: COLORS.white,
              borderRadius: 20,
              padding: 25,
              alignItems: "center",
              elevation: 10,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.2,
              shadowRadius: 8,
            }}
          >
            {/* LOGOUT ICON */}

            <View
              style={{
                width: 65,
                height: 65,
                borderRadius: 35,
                backgroundColor: COLORS.dangerBg,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 17,
              }}
            >
              <LogOut size={30} color={COLORS.danger} />
            </View>

            {/* POPUP TITLE */}

            <Text
              style={{
                fontSize: 21,
                fontWeight: "700",
                color: COLORS.text,
                marginBottom: 10,
              }}
            >
              Logout
            </Text>

            {/* POPUP MESSAGE */}

            <Text
              style={{
                fontSize: 15,
                color: COLORS.secondary,
                textAlign: "center",
                lineHeight: 23,
                marginBottom: 25,
              }}
            >
              Are you sure you want to logout from your supplier account?
            </Text>

            {/* POPUP BUTTONS */}

            <View
              style={{
                flexDirection: "row",
                width: "100%",
                gap: 12,
              }}
            >
              {/* CANCEL BUTTON */}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={cancelLogout}
                style={{
                  flex: 1,
                  height: 48,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: COLORS.white,
                }}
              >
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "600",
                    color: COLORS.text,
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>

              {/* LOGOUT CONFIRM BUTTON */}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  void confirmLogout();
                }}
                style={{
                  flex: 1,
                  height: 48,
                  borderRadius: 12,
                  backgroundColor: COLORS.danger,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "700",
                    color: COLORS.white,
                  }}
                >
                  Logout
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}