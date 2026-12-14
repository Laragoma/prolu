
import React, { useEffect, useState } from "react";
import { getMyStatus } from "../services/api/supplier";
import {
  Alert,
  BackHandler,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  Building2,
  MapPin,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  CircleCheck,
  Circle,
  Headphones,
  LogOut,
} from "lucide-react-native";
import { performSafeLogout } from "../services/api/logoutHelper";
import { styles } from "./SupplierAppStatusScreen.styles";

type ApplicationStatus = "Pending" | "Under Review" | "Approved" | "Rejected" | "Suspended";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "Pending",
  "Under Review",
  "Approved",
];

const STATUS_INFO = {
  Pending: {
    title: "Application Submitted!",
    subtitle:
      "Your supplier registration has been successfully submitted. Our team will review your application.",
    label: "Pending Verification",
    color: "#D99128",
    background: "#FFF5E4",
    progress: 1,
  },
  "Under Review": {
    title: "Application Under Review",
    subtitle:
      "Your documents and station information are currently being verified by our team.",
    label: "Under Review",
    color: "#438BCB",
    background: "#EAF4FF",
    progress: 2,
  },
  Rejected: {
    title: "Application Not Approved",
    subtitle:
      "Your supplier application was not approved. Please contact support to find out why.",
    label: "Rejected",
    color: "#C94A4A",
    background: "#FDECEC",
    progress: 2,
  },
  Suspended: {
    title: "Account Suspended",
    subtitle:
      "Your supplier account is not active. Please contact support for help.",
    label: "Suspended",
    color: "#C94A4A",
    background: "#FDECEC",
    progress: 2,
  },
  Approved: {
    title: "Application Approved!",
    subtitle:
      "Congratulations! Your supplier application has been approved. You can now proceed with your supplier account.",
    label: "Approved",
    color: "#39A85A",
    background: "#EAF8ED",
    progress: 3,
  },
};

export default function SupplierApplicationStatus() {
  const [status, setStatus] =
    useState<ApplicationStatus>("Pending");

  const [showDetails, setShowDetails] = useState(false);
  const [reference, setReference] = useState("");

  // Ask the server for the real status, and open the dashboard once approved.
  useEffect(() => {
    let active = true;

    const check = async () => {
      try {
        const me = await getMyStatus();
        if (!active) return;
        setReference(`SUP-${String(me.id).padStart(3, "0")}`);

        if (me.approvalStatus === "approved") {
          router.replace("/Supplier/(tabs)" as any);
        } else if (me.approvalStatus === "rejected") {
          setStatus("Rejected");
        } else if (me.approvalStatus === "suspended") {
          setStatus("Suspended");
        } else {
          setStatus("Pending");
        }
      } catch (e: any) {
        // Not logged in, or the session ended.
        if (active && e?.status === 401) router.replace("/login" as any);
      }
    };

    check();
    const timer = setInterval(check, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const goToLogin = async () => {
    await performSafeLogout(() => {
      router.replace("/login" as any);
    });
  };

  const current = STATUS_INFO[status];

  const steps = [
    {
      title: "Registration Submitted",
      description: "Your supplier details have been received.",
      completed: true,
    },
    {
      title: "Document Verification",
      description:
        status === "Pending"
          ? "Waiting for verification to begin."
          : "Your submitted documents are being checked.",
      completed: status !== "Pending",
    },
    {
      title: "Application Approval",
      description:
        status === "Approved"
          ? "Your supplier account has been approved."
          : "Approval will be updated after verification.",
      completed: status === "Approved",
    },
  ];

  const handleSupport = () => {
    Linking.openURL("mailto:support@evconnect.com");
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/login" as any);
    }
  };

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (router.canGoBack()) {
        return false;
      }
      router.replace("/login" as any);
      return true;
    });
    return () => sub.remove();
  }, []);

  const performLogout = async () => {
    await performSafeLogout(() => {
      router.replace("/welcome" as any);
    });
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      void performLogout();
      return;
    }
    Alert.alert(
      "Logout",
      "Are you sure you want to logout from your supplier account?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            void performLogout();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
      />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color="#26352A" />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Application Status</Text>
          <Text style={styles.headerSubtitle}>
            Supplier registration
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <FileText size={21} color="#42A95E" />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Main Status Card */}

        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.successIcon}>
              {status === "Approved" ? (
                <ShieldCheck size={36} color="#FFFFFF" />
              ) : (
                <CheckCircle2 size={36} color="#FFFFFF" />
              )}
            </View>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: current.background },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: current.color },
                ]}
              />
              <Text
                style={[
                  styles.statusBadgeText,
                  { color: current.color },
                ]}
              >
                {current.label}
              </Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>{current.title}</Text>

          <Text style={styles.heroDescription}>
            {current.subtitle}
          </Text>

          <View style={styles.referenceBox}>
            <View>
              <Text style={styles.referenceLabel}>
                APPLICATION REFERENCE
              </Text>
              <Text style={styles.referenceNumber}>
                {reference || "-"}
              </Text>
            </View>

            <FileText size={22} color="#55B96B" />
          </View>
        </View>

        {/* Progress Timeline */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Application Progress
          </Text>

          <Text style={styles.sectionSubtitle}>
            Track the progress of your supplier registration.
          </Text>

          <View style={styles.timelineCard}>
            {steps.map((step, index) => {
              const isLast = index === steps.length - 1;

              return (
                <View style={styles.timelineRow} key={step.title}>
                  <View style={styles.timelineVisual}>
                    {step.completed ? (
                      <View style={styles.completedCircle}>
                        <CheckCircle2
                          size={23}
                          color="#55B96B"
                          fill="#EAF7EC"
                        />
                      </View>
                    ) : (
                      <View style={styles.pendingCircle}>
                        <Circle
                          size={22}
                          color="#B8C9BC"
                        />
                      </View>
                    )}

                    {!isLast && (
                      <View
                        style={[
                          styles.timelineLine,
                          step.completed &&
                            steps[index + 1].completed &&
                            styles.timelineLineCompleted,
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.timelineContent}>
                    <Text
                      style={[
                        styles.timelineTitle,
                        step.completed &&
                          styles.timelineTitleActive,
                      ]}
                    >
                      {step.title}
                    </Text>

                    <Text style={styles.timelineDescription}>
                      {step.description}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Submitted Details */}

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.detailsHeader}
            onPress={() => setShowDetails(!showDetails)}
            activeOpacity={0.8}
          >
            <View style={styles.detailsHeaderLeft}>
              <View style={styles.detailsIcon}>
                <Building2 size={21} color="#42A95E" />
              </View>

              <View>
                <Text style={styles.sectionTitle}>
                  Submitted Station Details
                </Text>
                <Text style={styles.sectionSubtitle}>
                  View your registration information
                </Text>
              </View>
            </View>

            {showDetails ? (
              <ChevronUp size={22} color="#55B96B" />
            ) : (
              <ChevronDown size={22} color="#55B96B" />
            )}
          </TouchableOpacity>

          {showDetails && (
            <View style={styles.detailsCard}>
              <DetailRow
                label="Station Name"
                value="EVConnect Charging Hub"
              />

              <DetailRow
                label="Station Type"
                value="Public"
              />

              <DetailRow
                label="Location"
                value="Hyderabad, Telangana"
              />

              <DetailRow
                label="Total Chargers"
                value="04"
              />

              <DetailRow
                label="Charger Type"
                value="DC Fast Charging"
              />

              <DetailRow
                label="Contact Person"
                value="Supplier Representative"
                last
              />

              <Text style={styles.demoNote}>
                * Sample information for frontend demonstration.
              </Text>
            </View>
          )}
        </View>

        {/* Information Card */}

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Clock3 size={22} color="#55B96B" />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              What happens next?
            </Text>

            <Text style={styles.infoDescription}>
              Our team will review your registration and
              documents. You will receive an update through
              your registered email or mobile number.
            </Text>
          </View>
        </View>

        {/* Support */}

        <View style={styles.supportCard}>
          <View style={styles.supportIcon}>
            <Headphones size={23} color="#42A95E" />
          </View>

          <View style={styles.supportContent}>
            <Text style={styles.supportTitle}>
              Need Help?
            </Text>
            <Text style={styles.supportDescription}>
              Contact our supplier support team for assistance.
            </Text>

            <TouchableOpacity
              onPress={handleSupport}
              style={styles.supportButton}
              activeOpacity={0.8}
            >
              <Mail size={15} color="#FFFFFF" />
              <Text style={styles.supportButtonText}>
                Contact Support
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          style={styles.logoutButton}
          activeOpacity={0.8}
        >
          <LogOut size={18} color="#D45A5A" />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          EVConnect Supplier Portal
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.detailRow,
        last && styles.detailRowLast,
      ]}
    >
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}


