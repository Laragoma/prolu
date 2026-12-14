import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  UserRound,
  SquarePen,
  Camera,
  CheckCircle2,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Check,
  Mars,
  Venus,
  User,
} from "lucide-react-native";
import { router, useFocusEffect } from "expo-router";
import { getStoredAuthSession } from "../../services/api/auth";
import {
  EvUserProfileResponse,
  getMyEvUserProfile,
} from "../../services/api/evUsers";
import {styles} from "./PersonalInformationScreen.styles";

const GREEN_BRIGHT = "#39EF75";
const GREEN_NEON = "#55FFA0";
const BG_DARK = "#05140F";
const CARD_BG = "rgba(11, 36, 27, 0.78)";
const INPUT_BG = "rgba(5, 22, 16, 0.88)";
const BORDER_GLOW = "rgba(57, 239, 117, 0.55)";

export interface RegisteredUserInfo {
  displayName: string;
  memberTier: string;
  isVerified: boolean;
  fullName: string;
  email: string;
  mobile: string;
  dob: string;
  gender: string;
  city: string;
  pinCode: string;
  currentAddress: string;
  permanentAddress: string;
}

const EMPTY_REGISTERED_USER: RegisteredUserInfo = {
  displayName: "",
  memberTier: "EV Connect Member",
  isVerified: false,
  fullName: "",
  email: "",
  mobile: "",
  dob: "",
  gender: "",
  city: "",
  pinCode: "",
  currentAddress: "",
  permanentAddress: "",
};

const GENDER_OPTIONS = ["Male", "Female", "Other", "Prefer not to say"] as const;

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDateWithoutTimezoneShift(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const trimmed = isoDate.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const monthIndex = Number(match[2]) - 1;
  const monthLabel = MONTHS[monthIndex] ?? match[2];
  return `${match[3]} ${monthLabel} ${match[1]}`;
}

function mapApiProfileToUi(data: EvUserProfileResponse): RegisteredUserInfo {
  const verifiedContact = data.user.verifiedContactType?.trim() || "";
  return {
    displayName: data.user.name?.trim() || "",
    memberTier: "EV Connect Member",
    isVerified: verifiedContact === "mobile" || verifiedContact === "email",
    fullName: data.user.name?.trim() || "",
    email: data.user.email?.trim() || "",
    mobile: data.user.mobile?.trim() || "",
    dob: formatDateWithoutTimezoneShift(data.profile?.dateOfBirth),
    gender: data.profile?.gender?.trim() || "",
    city: data.profile?.city?.trim() || "",
    pinCode: data.profile?.pinCode?.trim() || "",
    currentAddress: data.profile?.currentAddress?.trim() || "",
    permanentAddress: data.profile?.permanentAddress?.trim() || "",
  };
}

function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

interface Props {
  userData?: RegisteredUserInfo;
  onSaveUpdated?: (updated: RegisteredUserInfo) => void;
}

export default function PersonalInformationScreen({
  userData,
  onSaveUpdated,
}: Props) {
  const [serverProfile, setServerProfile] = useState<RegisteredUserInfo | null>(
    userData ?? null
  );
  const [profile, setProfile] = useState<RegisteredUserInfo>(
    userData ?? EMPTY_REGISTERED_USER
  );
  const [hasProfileRow, setHasProfileRow] = useState(true);
  const [loading, setLoading] = useState(!userData);
  const [loadError, setLoadError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const activeSessionUserId = useRef<number | null>(null);

  const loadProfile = useCallback(async (isMounted?: () => boolean) => {
    if (userData) return;
    const canUpdate = () => (isMounted ? isMounted() : true);
    setLoadError("");

    const session = await getStoredAuthSession();
    if (!canUpdate()) return;

    if (!session) {
      activeSessionUserId.current = null;
      setServerProfile(null);
      setProfile(EMPTY_REGISTERED_USER);
      setLoading(false);
      router.replace("/login" as any);
      return;
    }

    if (activeSessionUserId.current !== session.user.id) {
      activeSessionUserId.current = session.user.id;
      setServerProfile(null);
      setProfile(EMPTY_REGISTERED_USER);
      setIsEditing(false);
      setLoading(true);
    }

    try {
      const data = await getMyEvUserProfile();
      if (!canUpdate()) return;
      const mapped = mapApiProfileToUi(data);
      setHasProfileRow(data.profile !== null);
      setServerProfile(mapped);
      setProfile(mapped);
    } catch (err: any) {
      if (!canUpdate()) return;
      if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
        activeSessionUserId.current = null;
        setServerProfile(null);
        setProfile(EMPTY_REGISTERED_USER);
        router.replace("/login" as any);
        return;
      }
      setLoadError(err?.message || "Unable to load your personal information.");
    } finally {
      if (canUpdate()) {
        setLoading(false);
      }
    }
  }, [userData]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void loadProfile(() => active);
      return () => {
        active = false;
      };
    }, [loadProfile])
  );

  const toggleEditMode = () => {
    if (loading || !serverProfile) return;
    if (isEditing) {
      // Cancel edits and restore registered values
      setProfile(serverProfile);
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  };

  const handleSaveChanges = () => {
    setIsEditing(false);
    if (onSaveUpdated) {
      onSaveUpdated(profile);
      return;
    }
    Alert.alert(
      "Local Preview Only",
      "Saving profile updates to the server is not enabled yet. Reloading will restore your registered details."
    );
  };

  const renderGenderIcon = () => {
    if (profile.gender === "Female") {
      return <Venus size={18} color={GREEN_BRIGHT} strokeWidth={2} />;
    }
    if (profile.gender === "Male") {
      return <Mars size={18} color={GREEN_BRIGHT} strokeWidth={2} />;
    }
    return <User size={18} color={GREEN_BRIGHT} strokeWidth={2} />;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={BG_DARK} />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <TouchableOpacity
  style={styles.topIconBtn}
  activeOpacity={0.75}
  onPress={() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/Shop/profile" as any);
    }
  }}
>
  <ArrowLeft size={20} color={GREEN_BRIGHT} strokeWidth={2.2} />
</TouchableOpacity>

        <Text style={styles.topTitle}>Personal Information</Text>

        <TouchableOpacity
          style={[styles.topIconBtn, isEditing && styles.topIconBtnActive]}
          activeOpacity={0.75}
          onPress={toggleEditMode}
        >
          <SquarePen size={19} color={GREEN_BRIGHT} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {loading && !serverProfile ? (
          <View
            style={[
              styles.cardBox,
              { alignItems: "center", justifyContent: "center", paddingVertical: 36, marginTop: 12 },
            ]}
          >
            <ActivityIndicator size="large" color={GREEN_BRIGHT} />
            <Text style={[styles.sectionSubtitle, { marginTop: 12, color: "#CFE0D7" }]}>
              Loading your personal information...
            </Text>
          </View>
        ) : loadError && !serverProfile ? (
          <View
            style={[
              styles.cardBox,
              { alignItems: "center", justifyContent: "center", paddingVertical: 28, marginTop: 12 },
            ]}
          >
            <Text style={[styles.sectionTitle, { textAlign: "center", marginBottom: 6 }]}>
              Could not load profile
            </Text>
            <Text style={[styles.sectionSubtitle, { textAlign: "center", marginBottom: 16 }]}>
              {loadError}
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => void loadProfile()}
              style={{
                backgroundColor: GREEN_BRIGHT,
                paddingHorizontal: 24,
                paddingVertical: 11,
                borderRadius: 22,
              }}
            >
              <Text style={styles.saveButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {loadError ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => void loadProfile()}
                style={[styles.cardBox, { marginBottom: 12 }]}
              >
                <Text style={{ color: "#FFD166", fontSize: 13 }}>
                  {loadError} Tap to retry.
                </Text>
              </TouchableOpacity>
            ) : null}

            {!hasProfileRow ? (
              <View style={[styles.cardBox, { marginBottom: 12 }]}>
                <Text style={styles.sectionSubtitle}>
                  Additional registration details are not set yet.
                </Text>
              </View>
            ) : null}

        {/* PROFILE BANNER CARD */}
        <LinearGradient
          colors={["rgba(18, 68, 46, 0.9)", "rgba(6, 24, 18, 0.96)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.bannerCard}
        >
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarRing}>
              <UserRound
                size={46}
                color={GREEN_BRIGHT}
                fill={GREEN_BRIGHT}
                strokeWidth={1.8}
              />
            </View>
            <TouchableOpacity
              style={styles.cameraBadge}
              activeOpacity={0.8}
              onPress={() => {}}
            >
              <Camera size={14} color="#FFFFFF" strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          <View style={styles.bannerTextCol}>
            <Text style={styles.bannerName} numberOfLines={1}>
              {displayOrDash(profile.displayName || profile.fullName)}
            </Text>
            <Text style={styles.bannerSubtitle}>{profile.memberTier}</Text>
            {profile.isVerified && (
              <View style={styles.verifiedPill}>
                <CheckCircle2
                  size={13}
                  color={GREEN_BRIGHT}
                  strokeWidth={2.3}
                />
                <Text style={styles.verifiedText}>Verified Account</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* SECTION 1: PERSONAL DETAILS */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionIconBox}>
            <UserRound size={20} color={GREEN_BRIGHT} strokeWidth={2.2} />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Personal Details</Text>
            <Text style={styles.sectionSubtitle}>Your basic information</Text>
          </View>
        </View>

        <View style={styles.cardBox}>
          {isEditing ? (
            <>
              <Text style={styles.editLabel}>Full Name</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={profile.fullName}
                  onChangeText={(text) =>
                    setProfile((prev) => ({ ...prev, fullName: text }))
                  }
                  placeholderTextColor="#7C9489"
                />
              </View>

              <Text style={styles.editLabel}>Email Address</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={profile.email}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  onChangeText={(text) =>
                    setProfile((prev) => ({ ...prev, email: text }))
                  }
                  placeholderTextColor="#7C9489"
                />
              </View>

              <Text style={styles.editLabel}>Mobile Number</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={profile.mobile}
                  keyboardType="phone-pad"
                  onChangeText={(text) =>
                    setProfile((prev) => ({ ...prev, mobile: text }))
                  }
                  placeholderTextColor="#7C9489"
                />
              </View>
            </>
          ) : (
            <>
              <View style={[styles.detailRow, styles.rowDivider]}>
                <View style={styles.detailLeft}>
                  <UserRound size={18} color={GREEN_BRIGHT} strokeWidth={2} />
                  <Text style={styles.detailLabel}>Full Name</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue} numberOfLines={1}>
                  {displayOrDash(profile.fullName)}
                </Text>
              </View>

              <View style={[styles.detailRow, styles.rowDivider]}>
                <View style={styles.detailLeft}>
                  <Mail size={18} color={GREEN_BRIGHT} strokeWidth={2} />
                  <Text style={styles.detailLabel}>Email Address</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue} numberOfLines={1}>
                  {displayOrDash(profile.email)}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  <Phone size={18} color={GREEN_BRIGHT} strokeWidth={2} />
                  <Text style={styles.detailLabel}>Mobile Number</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue} numberOfLines={1}>
                  {displayOrDash(profile.mobile)}
                </Text>
              </View>
            </>
          )}
        </View>

        {/* SECTION 2: ADDITIONAL DETAILS */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionIconBox}>
            <Calendar size={20} color={GREEN_BRIGHT} strokeWidth={2.2} />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Additional Details</Text>
            <Text style={styles.sectionSubtitle}>More about you</Text>
          </View>
        </View>

        <View style={styles.cardBox}>
          {isEditing ? (
            <>
              <Text style={styles.editLabel}>Date of Birth</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={profile.dob}
                  onChangeText={(text) =>
                    setProfile((prev) => ({ ...prev, dob: text }))
                  }
                  placeholderTextColor="#7C9489"
                />
              </View>

              <Text style={styles.editLabel}>Gender</Text>
              <View style={[styles.genderRow, { flexWrap: "wrap" }]}>
                {GENDER_OPTIONS.map((option) => {
                  const selected = profile.gender === option;
                  return (
                    <TouchableOpacity
                      key={option}
                      activeOpacity={0.8}
                      onPress={() =>
                        setProfile((prev) => ({ ...prev, gender: option }))
                      }
                      style={[
                        styles.genderChip,
                        { minWidth: "45%" },
                        selected && styles.genderChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.genderText,
                          selected && styles.genderTextActive,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          ) : (
            <>
              <View style={[styles.detailRow, styles.rowDivider]}>
                <View style={styles.detailLeft}>
                  <Calendar size={18} color={GREEN_BRIGHT} strokeWidth={2} />
                  <Text style={styles.detailLabel}>Date of Birth</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue}>{displayOrDash(profile.dob)}</Text>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  {renderGenderIcon()}
                  <Text style={styles.detailLabel}>Gender</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue}>{displayOrDash(profile.gender)}</Text>
              </View>
            </>
          )}
        </View>

        {/* SECTION 3: ADDRESS DETAILS */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionIconBox}>
            <MapPin size={20} color={GREEN_BRIGHT} strokeWidth={2.2} />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Address Details</Text>
            <Text style={styles.sectionSubtitle}>Your location</Text>
          </View>
        </View>

        <View style={styles.cardBox}>
          {isEditing ? (
            <>
              <Text style={styles.editLabel}>City</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={profile.city}
                  onChangeText={(text) =>
                    setProfile((prev) => ({ ...prev, city: text }))
                  }
                  placeholderTextColor="#7C9489"
                />
              </View>

              <Text style={styles.editLabel}>PIN Code</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={profile.pinCode}
                  keyboardType="numeric"
                  maxLength={6}
                  onChangeText={(text) =>
                    setProfile((prev) => ({ ...prev, pinCode: text }))
                  }
                  placeholderTextColor="#7C9489"
                />
              </View>

              <Text style={styles.editLabel}>Current Address</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={profile.currentAddress}
                  onChangeText={(text) =>
                    setProfile((prev) => ({ ...prev, currentAddress: text }))
                  }
                  placeholderTextColor="#7C9489"
                />
              </View>

              <Text style={styles.editLabel}>Permanent Address</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={profile.permanentAddress}
                  onChangeText={(text) =>
                    setProfile((prev) => ({ ...prev, permanentAddress: text }))
                  }
                  placeholderTextColor="#7C9489"
                />
              </View>
            </>
          ) : (
            <>
              <View style={[styles.detailRow, styles.rowDivider]}>
                <View style={styles.detailLeft}>
                  <MapPin size={18} color={GREEN_BRIGHT} strokeWidth={2} />
                  <Text style={styles.detailLabel}>City</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue}>{displayOrDash(profile.city)}</Text>
              </View>

              <View style={[styles.detailRow, styles.rowDivider]}>
                <View style={styles.detailLeft}>
                  <Text style={styles.detailLabel}>PIN Code</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue}>{displayOrDash(profile.pinCode)}</Text>
              </View>

              <View style={[styles.detailRow, styles.rowDivider]}>
                <View style={styles.detailLeft}>
                  <Text style={styles.detailLabel}>Current Address</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue}>{displayOrDash(profile.currentAddress)}</Text>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  <Text style={styles.detailLabel}>Permanent Address</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.detailValue}>{displayOrDash(profile.permanentAddress)}</Text>
              </View>
            </>
          )}
        </View>

        {/* BOTTOM CTA PILL BUTTON */}
        {isEditing ? (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleSaveChanges}
            style={styles.saveWrapper}
          >
            <LinearGradient
              colors={[GREEN_NEON, GREEN_BRIGHT, "#16C95B"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButton}
            >
              <Check size={20} color="#081A12" strokeWidth={2.8} />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

