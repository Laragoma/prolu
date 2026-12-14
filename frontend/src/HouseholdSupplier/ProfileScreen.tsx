// frontend/src/HouseholdSupplier/ProfileScreen.tsx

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
  StyleSheet,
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
  Lock,
  Eye,
  EyeOff,
  HelpCircle,
  Shield,
  CheckCircle2,
  AlertCircle,
} from "lucide-react-native";

import {
  getMyProfile,
  listMyBankDetails,
  type BankDetail,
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

type Screen =
  | "profile"
  | "bankDetails"
  | "personalInformation"
  | "accountSettings"
  | "notifications"
  | "helpSupport"
  | "termsPrivacy";

export default function ProfileScreen() {
  const [account, setAccount] = useState<SupplierProfile | null>(null);
  const [bank, setBank] = useState<BankDetail | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [activeScreen, setActiveScreen] = useState<Screen>("profile");

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [savedPhone, setSavedPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [bookingNotifications, setBookingNotifications] = useState(true);
  const [paymentNotifications, setPaymentNotifications] = useState(true);
  const [systemNotifications, setSystemNotifications] = useState(true);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const missing = "Not provided";

  const household = {
    name: account?.name ?? "...",
    id: account?.supplierId ?? "",
    email: account?.email ?? "",
    phone: account?.mobile ?? "",
    address:
      account?.currentAddress ||
      account?.permanentAddress ||
      account?.city ||
      missing,
    registrationDate: account
      ? new Date(account.registeredAt * 1000).toLocaleDateString(
          "en-IN",
          {
            day: "numeric",
            month: "long",
            year: "numeric",
          }
        )
      : "",
    bankName: bank?.bankName ?? missing,
    accountNumber: bank?.accountNumberMasked ?? missing,
    ifscCode: bank?.ifscCode ?? missing,
    settlement: "Starts when payments are added",
    verification: bank?.verificationStatus ?? missing,
  };

  useEffect(() => {
    getMyProfile()
      .then((data) => {
        setAccount(data);
        setEmail(data.email ?? "");
        setPhone(data.mobile ?? "");
        setSavedEmail(data.email ?? "");
        setSavedPhone(data.mobile ?? "");
      })
      .catch((error) => {
        Alert.alert(
          "Profile",
          error?.message ?? "Unable to load your profile."
        );
      });

    listMyBankDetails()
      .then((rows) => setBank(rows[0] ?? null))
      .catch(() => {});
  }, []);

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
        errors.join("\n\n")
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
        errors.join("\n\n")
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

  const handleBack = () => {
    if (isEditing) {
      setEmail(savedEmail);
      setPhone(savedPhone);
      setIsEditing(false);
      return;
    }

    if (activeScreen !== "profile") {
      setActiveScreen("profile");
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/HouseholdSupplier" as any);
    }
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);

    await performSafeLogout(() => {
      router.replace("/login" as any);
    });
  };

  const handleEmailSupport = () => {
    Linking.openURL(
      "mailto:support@evconnect.com?subject=Household%20Support"
    ).catch(() => {
      Alert.alert(
        "Email Unavailable",
        "Unable to open your email application."
      );
    });
  };

  const handleCallSupport = () => {
    Linking.openURL("tel:+911800123456").catch(() => {
      Alert.alert(
        "Call Unavailable",
        "Unable to open the phone application."
      );
    });
  };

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
      <View style={styles.infoIcon}>{icon}</View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{title}</Text>
        <Text style={styles.infoValue}>{value || missing}</Text>
      </View>
    </View>
  );

  const MenuItem = ({
    icon,
    title,
    subtitle,
    onPress,
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.menuItem}
    >
      <View style={styles.menuIcon}>{icon}</View>

      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <ChevronRight size={19} color={COLORS.secondary} />
    </TouchableOpacity>
  );

  const PageCard = ({
    children,
  }: {
    children: React.ReactNode;
  }) => <View style={styles.pageCard}>{children}</View>;

  const PageDescription = ({
    children,
  }: {
    children: string;
  }) => <Text style={styles.pageDescription}>{children}</Text>;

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
        <Text style={styles.notificationTitle}>{title}</Text>
        <Text style={styles.notificationSubtitle}>{subtitle}</Text>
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

  const screenTitle = isEditing
    ? "Edit Profile"
    : activeScreen === "bankDetails"
    ? "Bank Details"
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
            Your household account details are displayed below.
            Account information is masked for security.
          </PageDescription>

          <PageCard>
            <ProfileItem
              icon={<Building2 size={20} color={COLORS.primaryDark} />}
              title="Bank Name"
              value={household.bankName}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<CreditCard size={20} color={COLORS.primaryDark} />}
              title="Account Number"
              value={household.accountNumber}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<FileText size={20} color={COLORS.primaryDark} />}
              title="IFSC Code"
              value={household.ifscCode}
            />
          </PageCard>

          <Text style={styles.sectionTitle}>Payment Information</Text>

          <PageCard>
            <View style={styles.infoRow}>
              <Clock size={17} color={COLORS.primaryDark} />
              <Text style={styles.infoRowText}>
                Payment Cycle: {household.settlement}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <ShieldCheck size={17} color={COLORS.primaryDark} />
              <Text style={styles.infoRowText}>
                Verification: {household.verification}
              </Text>
            </View>
          </PageCard>

          <View style={styles.noticeBox}>
            <ShieldCheck size={19} color={COLORS.primaryDark} />
            <Text style={styles.noticeText}>
              Your bank information is kept confidential and used
              only for authorized payment purposes.
            </Text>
          </View>
        </ScrollView>
      ) : activeScreen === "personalInformation" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            View your registered household account information.
          </PageDescription>

          <PageCard>
            <ProfileItem
              icon={<UserRound size={19} color={COLORS.primaryDark} />}
              title="Household Name"
              value={household.name}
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
              icon={<MapPin size={19} color={COLORS.primaryDark} />}
              title="Household Address"
              value={household.address}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<CalendarDays size={19} color={COLORS.primaryDark} />}
              title="Registration Date"
              value={household.registrationDate}
            />

            <View style={styles.separator} />

            <ProfileItem
              icon={<ShieldCheck size={19} color={COLORS.primaryDark} />}
              title="Household ID"
              value={household.id}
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
            Manage your household account security and login settings.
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
                  Your household account details are registered.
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
          </PageCard>

          <PageCard>
            <Text style={styles.securityHeadingText}>
              Change Password
            </Text>

            <Text style={styles.editFieldLabel}>Current Password</Text>
            <View style={styles.editInputContainer}>
              <Lock size={18} color={COLORS.primaryDark} />
              <TextInput
                style={styles.editInput}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={!showCurrentPassword}
                placeholder="Enter current password"
                placeholderTextColor="#9AA99C"
              />
              <TouchableOpacity
                onPress={() =>
                  setShowCurrentPassword(!showCurrentPassword)
                }
              >
                {showCurrentPassword ? (
                  <EyeOff size={19} color={COLORS.secondary} />
                ) : (
                  <Eye size={19} color={COLORS.secondary} />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.editFieldLabel}>New Password</Text>
            <View style={styles.editInputContainer}>
              <Lock size={18} color={COLORS.primaryDark} />
              <TextInput
                style={styles.editInput}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNewPassword}
                placeholder="Enter new password"
                placeholderTextColor="#9AA99C"
              />
              <TouchableOpacity
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? (
                  <EyeOff size={19} color={COLORS.secondary} />
                ) : (
                  <Eye size={19} color={COLORS.secondary} />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.editFieldLabel}>
              Confirm New Password
            </Text>
            <View style={styles.editInputContainer}>
              <Lock size={18} color={COLORS.primaryDark} />
              <TextInput
                style={styles.editInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                placeholder="Confirm new password"
                placeholderTextColor="#9AA99C"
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
            Receive updates about bookings, payments and important
            household account information.
          </PageDescription>

          <Text style={styles.sectionTitle}>
            Notification Preferences
          </Text>

          <PageCard>
            <NotificationRow
              title="Booking Notifications"
              subtitle="Get alerts when you make a booking."
              value={bookingNotifications}
              onChange={setBookingNotifications}
            />

            <View style={styles.separator} />

            <NotificationRow
              title="Payment Notifications"
              subtitle="Receive payment and transaction updates."
              value={paymentNotifications}
              onChange={setPaymentNotifications}
            />

            <View style={styles.separator} />

            <NotificationRow
              title="System Notifications"
              subtitle="Receive important EV Connect announcements."
              value={systemNotifications}
              onChange={setSystemNotifications}
            />
          </PageCard>

          <Text style={styles.sectionTitle}>
            Recent Household Notifications
          </Text>

          <PageCard>
            <View style={styles.recentNotificationRow}>
              <View style={styles.notificationIcon}>
                <CalendarDays size={19} color={COLORS.primaryDark} />
              </View>
              <View style={styles.recentNotificationContent}>
                <Text style={styles.notificationTitle}>
                  Booking Update
                </Text>
                <Text style={styles.notificationSubtitle}>
                  Your booking information has been updated.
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
                <Text style={styles.notificationTitle}>
                  Payment Update
                </Text>
                <Text style={styles.notificationSubtitle}>
                  Your payment information has been updated.
                </Text>
                <Text style={styles.notificationTime}>
                  Yesterday · 04:15 PM
                </Text>
              </View>
            </View>
          </PageCard>

          <Text style={styles.smallNote}>
            Sample notifications are displayed for demonstration.
            Live notifications require backend integration.
          </Text>
        </ScrollView>
      ) : activeScreen === "helpSupport" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <PageDescription>
            Need assistance with your household account, bookings
            or payments? We are here to help.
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
                  Contact our customer support team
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
                question: "How do I receive booking notifications?",
                answer:
                  "Open Notifications and enable Booking Notifications to receive booking alerts.",
              },
              {
                question: "Where can I view my bank details?",
                answer:
                  "Open Bank Account Details on your profile and select Manage Bank Details.",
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
                  onPress={() =>
                    Alert.alert(item.question, item.answer)
                  }
                  style={styles.faqRow}
                >
                  <HelpCircle size={19} color={COLORS.primaryDark} />
                  <Text style={styles.faqQuestion}>
                    {item.question}
                  </Text>
                  <ChevronRight size={18} color={COLORS.secondary} />
                </TouchableOpacity>

                {index !== 3 && <View style={styles.separator} />}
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
            Information about using the EV Connect household application.
          </PageDescription>

          <PageCard>
            <View style={styles.policyHeading}>
              <FileText size={20} color={COLORS.primaryDark} />
              <Text style={styles.policyTitle}>Terms & Conditions</Text>
            </View>

            <Text style={styles.policyText}>
              Users are responsible for maintaining accurate
              household and contact information in the EV Connect
              application.
            </Text>

            <Text style={styles.policyText}>
              Users should keep their account and contact information
              updated.
            </Text>

            <Text style={styles.policyText}>
              Booking and payment information should be reviewed
              regularly through the household account.
            </Text>

            <View style={styles.separator} />

            <View style={styles.policyHeading}>
              <ShieldCheck size={20} color={COLORS.primaryDark} />
              <Text style={styles.policyTitle}>Privacy Policy</Text>
            </View>

            <Text style={styles.policyText}>
              Household contact and account information should be
              used only for providing EV Connect services.
            </Text>

            <Text style={styles.policyText}>
              Account information should be kept confidential.
              Users should not share their login credentials.
            </Text>

            <Text style={styles.policyText}>
              Personal information should be handled securely and
              accessed only for authorized purposes.
            </Text>
          </PageCard>

          <View style={styles.noticeBox}>
            <AlertCircle size={19} color={COLORS.primaryDark} />
            <Text style={styles.noticeText}>
              This is sample policy content for your demo application.
              Replace it with your approved legal terms and privacy
              policy before publishing.
            </Text>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <UserRound size={34} color={COLORS.primaryDark} />
            </View>

            <Text style={styles.profileName}>{household.name}</Text>

            <Text style={styles.profileId}>
              Household ID: {household.id}
            </Text>

            <View style={styles.verifiedBadge}>
              <ShieldCheck size={14} color={COLORS.primaryDark} />
              <Text style={styles.verifiedText}>
                Household Account
              </Text>
            </View>

            <Text style={styles.profileDescription}>
              Manage your household account and personal information
            </Text>
          </View>

          <View style={styles.overviewCard}>
            <View style={styles.overviewItem}>
              <View style={styles.overviewIcon}>
                <UserRound size={19} color={COLORS.primaryDark} />
              </View>
              <Text style={styles.overviewValue}>Active</Text>
              <Text style={styles.overviewLabel}>Profile</Text>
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

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact Information</Text>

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
                title="Household Address"
                value={household.address}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account Information</Text>

            <View style={styles.sectionCard}>
              <ProfileItem
                icon={<UserRound size={18} color={COLORS.primaryDark} />}
                title="Account Type"
                value="Household Account"
              />

              <View style={styles.separator} />

              <ProfileItem
                icon={<CalendarDays size={18} color={COLORS.primaryDark} />}
                title="Registered Since"
                value={household.registrationDate}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bank Account Details</Text>

            <View style={styles.sectionCard}>
              <ProfileItem
                icon={<Building2 size={18} color={COLORS.primaryDark} />}
                title="Bank Name"
                value={household.bankName}
              />

              <View style={styles.separator} />

              <ProfileItem
                icon={<CreditCard size={18} color={COLORS.primaryDark} />}
                title="Account Number"
                value={household.accountNumber}
              />

              <TouchableOpacity
                style={styles.manageBankButton}
                activeOpacity={0.75}
                onPress={() => setActiveScreen("bankDetails")}
              >
                <Text style={styles.manageBankText}>
                  Manage Bank Details
                </Text>
                <ChevronRight size={17} color={COLORS.primaryDark} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account & Support</Text>

            <View style={styles.sectionCard}>
              <MenuItem
                icon={<UserRound size={19} color={COLORS.primaryDark} />}
                title="Personal Information"
                subtitle="View and update your household details"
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
                subtitle="Booking and payment alerts"
                onPress={() => setActiveScreen("notifications")}
              />

              <View style={styles.separator} />

              <MenuItem
                icon={<Headphones size={19} color={COLORS.primaryDark} />}
                title="Help & Support"
                subtitle="FAQs and household assistance"
                onPress={() => setActiveScreen("helpSupport")}
              />

              <View style={styles.separator} />

              <MenuItem
                icon={<FileText size={19} color={COLORS.primaryDark} />}
                title="Terms & Privacy"
                subtitle="View terms and privacy information"
                onPress={() => setActiveScreen("termsPrivacy")}
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            activeOpacity={0.8}
            onPress={() => setShowLogoutModal(true)}
          >
            <LogOut size={19} color={COLORS.danger} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>
            EV Connect Household App · Demo Version 1.0
          </Text>

          <View style={styles.spacer} />
        </ScrollView>
      )}

      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIcon}>
              <LogOut size={30} color={COLORS.danger} />
            </View>

            <Text style={styles.modalTitle}>Logout</Text>

            <Text style={styles.modalMessage}>
              Are you sure you want to logout from your household account?
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setShowLogoutModal(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  void confirmLogout();
                }}
                style={styles.confirmButton}
              >
                <Text style={styles.confirmButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    backgroundColor: COLORS.background,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  rightHeaderSpacer: {
    width: 40,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 25,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 22,
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  profileName: {
    fontSize: 19,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
  },
  profileId: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 6,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 12,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.primaryDark,
    marginLeft: 5,
  },
  profileDescription: {
    fontSize: 12,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 13,
    lineHeight: 19,
  },
  overviewCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 17,
    marginBottom: 22,
  },
  overviewItem: {
    flex: 1,
    alignItems: "center",
  },
  overviewIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  overviewValue: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.text,
  },
  overviewLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 4,
  },
  overviewDivider: {
    width: 1,
    height: 55,
    backgroundColor: COLORS.border,
  },
  section: {
    marginBottom: 21,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.text,
    marginBottom: 12,
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },
  menuSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },
  pageCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
  },
  pageDescription: {
    fontSize: 13,
    color: COLORS.secondary,
    lineHeight: 21,
    marginBottom: 18,
  },
  editScrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  editContent: {
    paddingTop: 18,
  },
  editFieldLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 10,
  },
  editInputContainer: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 24,
  },
  editInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: COLORS.text,
  },
  saveButton: {
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.white,
  },
  primaryButton: {
    minHeight: 52,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 10,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
    gap: 10,
  },
  infoRowText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "600",
  },
  noticeBox: {
    backgroundColor: COLORS.softGreen,
    borderRadius: 13,
    padding: 15,
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  noticeText: {
    flex: 1,
    marginLeft: 10,
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
  },
  securityHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  securityHeadingText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },
  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  securityRowContent: {
    flex: 1,
  },
  securityRowTitle: {
    color: COLORS.text,
    fontWeight: "700",
  },
  securityRowSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },
  notificationRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  notificationContent: {
    flex: 1,
    paddingRight: 10,
  },
  notificationTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },
  notificationSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
    lineHeight: 18,
  },
  recentNotificationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  notificationIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  recentNotificationContent: {
    flex: 1,
  },
  notificationTime: {
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 7,
  },
  smallNote: {
    color: COLORS.secondary,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
  },
  supportRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  supportIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  supportContent: {
    flex: 1,
  },
  supportTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
  },
  supportSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 5,
  },
  faqRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 10,
  },
  faqQuestion: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  policyHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 5,
  },
  policyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
    marginLeft: 10,
  },
  policyText: {
    fontSize: 12,
    color: COLORS.secondary,
    lineHeight: 21,
    marginBottom: 12,
  },
  logoutButton: {
    height: 51,
    backgroundColor: COLORS.dangerBg,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },
  logoutText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: "800",
    marginLeft: 9,
  },
  versionText: {
    color: COLORS.secondary,
    fontSize: 10,
    textAlign: "center",
    marginTop: 17,
  },
  spacer: {
    height: 25,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },
  modalCard: {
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
  },
  modalIcon: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: COLORS.dangerBg,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 15,
    color: COLORS.secondary,
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 25,
  },
  modalButtons: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },
  confirmButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.danger,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.white,
  },
});