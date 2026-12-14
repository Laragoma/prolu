
import React, { useEffect, useMemo, useState } from "react";
import { createTicket, listFaqs } from "../../services/api/evFeatures";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import styles from "./helpsupportscreen.styles";

type FAQ = {
  id: string;
  category: string;
  question: string;
  answer: string;
};

const FAQS: FAQ[] = [
  {
    id: "1",
    category: "Charging",
    question: "How do I find a nearby charging station?",
    answer:
      "Open the Chargers or station discovery section in EV Connect. Browse available stations and open a station to view its location and charger information.",
  },
  {
    id: "2",
    category: "Charging",
    question: "How can I book a charging slot?",
    answer:
      "Choose a charging station, open its details, select an available time slot and follow the booking steps shown in the app.",
  },
  {
    id: "3",
    category: "Bookings",
    question: "Where can I view my bookings?",
    answer:
      "Open the Book Slot or Trips section to review booking information. The exact details depend on the booking features enabled in your app.",
  },
  {
    id: "4",
    category: "Payments",
    question: "Where can I check my wallet balance?",
    answer:
      "Open the Wallet section from the bottom navigation to view the wallet information currently available in your account.",
  },
  {
    id: "5",
    category: "Vehicles",
    question: "How do I add my electric vehicle?",
    answer:
      "Go to Profile, open My Vehicles and enter your vehicle registration, brand, model, battery capacity and connector details.",
  },
  {
    id: "6",
    category: "Orders",
    question: "How can I track my shop order?",
    answer:
      "Open Profile and select My Orders to view your available order information and order status.",
  },
];

const CATEGORIES = ["All", "Charging", "Bookings", "Payments", "Vehicles", "Orders"];

export default function HelpSupportScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [issueTitle, setIssueTitle] = useState("");
  const [issueDescription, setIssueDescription] = useState("");

  // Server FAQs, with the built-in ones until the server has some
  const [faqs, setFaqs] = useState<FAQ[]>(FAQS);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    listFaqs()
      .then((rows) => {
        if (rows.length) setFaqs(rows.map((f) => ({ ...f, id: String(f.id) })));
      })
      .catch(() => {});
  }, []);

  const filteredFAQs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return faqs.filter((faq) => {
      const matchesCategory =
        category === "All" || faq.category === category;
      const matchesSearch =
        !query ||
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, category, faqs]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/profile" as any);
    }
  };

  const submitIssue = () => {
    if (issueTitle.trim().length < 3 || issueDescription.trim().length < 10) {
      setNotice("Enter a title (3+ letters) and a description (10+ letters).");
      return;
    }

    setNotice("Sending...");
    createTicket({ title: issueTitle.trim(), description: issueDescription.trim() })
      .then((ticket) => {
        setIssueTitle("");
        setIssueDescription("");
        setNotice(`Sent. Your ticket number is ${ticket.ticketId}.`);
      })
      .catch((error) => setNotice(error?.message ?? "Unable to send your issue."));
  };

  const openContactNotice = (method: string) => {
    Alert.alert(
      method,
      "Support contact details have not been configured yet. Add your official EV Connect support email or phone number to enable this option."
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0F0D" />

      <LinearGradient
        colors={["#0A0F0D", "#111B15", "#07100C"]}
        style={styles.background}
      >
        <View style={styles.glowTop} />
        <View style={styles.glowBottom} />

        <View style={styles.header}>
          <Pressable onPress={goBack} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Help & Support</Text>
            <Text style={styles.headerSubtitle}>We're here to help you</Text>
          </View>

          <View style={styles.headerButton}>
            <Ionicons name="headset-outline" size={22} color="#00FF88" />
          </View>
        </View>

        <KeyboardAvoidingView
          style={styles.keyboardArea}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            <LinearGradient
              colors={["rgba(0,255,136,0.19)", "rgba(12,29,20,0.92)"]}
              style={styles.heroBorder}
            >
              <BlurView intensity={25} tint="dark" style={styles.heroCard}>
                <View style={styles.heroIcon}>
                  <Ionicons name="chatbubbles" size={31} color="#00FF88" />
                </View>
                <View style={styles.heroText}>
                  <Text style={styles.heroTitle}>How can we help?</Text>
                  <Text style={styles.heroDescription}>
                    Find answers, explore FAQs or tell us about a problem.
                  </Text>
                </View>
                <Ionicons name="sparkles" size={22} color="#00FF88" />
              </BlurView>
            </LinearGradient>

            <Text style={styles.sectionTitle}>QUICK SUPPORT</Text>

            <View style={styles.quickGrid}>
              <Pressable
                style={styles.quickCard}
                onPress={() => openContactNotice("Email Support")}
              >
                <View style={styles.quickIcon}>
                  <Ionicons name="mail-outline" size={24} color="#00FF88" />
                </View>
                <Text style={styles.quickTitle}>Email Us</Text>
                <Text style={styles.quickDescription}>Send a message</Text>
              </Pressable>

              <Pressable
                style={styles.quickCard}
                onPress={() => openContactNotice("Phone Support")}
              >
                <View style={styles.quickIcon}>
                  <Ionicons name="call-outline" size={24} color="#00FF88" />
                </View>
                <Text style={styles.quickTitle}>Call Us</Text>
                <Text style={styles.quickDescription}>Talk to support</Text>
              </Pressable>

              <Pressable
                style={styles.quickCard}
                onPress={() => {
                  setSearch("");
                  setCategory("All");
                  setExpandedFAQ(null);
                }}
              >
                <View style={styles.quickIcon}>
                  <Ionicons name="help-circle-outline" size={24} color="#00FF88" />
                </View>
                <Text style={styles.quickTitle}>FAQs</Text>
                <Text style={styles.quickDescription}>Find answers</Text>
              </Pressable>
            </View>

            <View style={styles.faqHeading}>
              <View>
                <Text style={styles.sectionTitle}>FREQUENTLY ASKED QUESTIONS</Text>
                <Text style={styles.sectionSubtitle}>
                  Find quick answers about EV Connect
                </Text>
              </View>
              <Ionicons name="help-circle" size={25} color="#00FF88" />
            </View>

            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={20} color="#00FF88" />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search your question..."
                placeholderTextColor="#71847A"
                style={styles.searchInput}
                returnKeyType="search"
              />
              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")}>
                  <Ionicons name="close-circle" size={19} color="#91A49A" />
                </Pressable>
              )}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
            >
              {CATEGORIES.map((item) => {
                const selected = category === item;

                return (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    style={[
                      styles.categoryChip,
                      selected && styles.categoryChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        selected && styles.categoryTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.faqList}>
              {filteredFAQs.map((faq) => {
                const expanded = expandedFAQ === faq.id;

                return (
                  <Pressable
                    key={faq.id}
                    style={styles.faqCard}
                    onPress={() =>
                      setExpandedFAQ(expanded ? null : faq.id)
                    }
                  >
                    <View style={styles.faqTop}>
                      <View style={styles.faqIcon}>
                        <Ionicons
                          name="help-outline"
                          size={19}
                          color="#00FF88"
                        />
                      </View>
                      <View style={styles.faqQuestionWrap}>
                        <Text style={styles.faqCategory}>{faq.category}</Text>
                        <Text style={styles.faqQuestion}>{faq.question}</Text>
                      </View>
                      <Ionicons
                        name={expanded ? "chevron-up" : "chevron-down"}
                        size={19}
                        color="#00FF88"
                      />
                    </View>

                    {expanded && (
                      <View style={styles.answerWrap}>
                        <View style={styles.answerDivider} />
                        <Text style={styles.faqAnswer}>{faq.answer}</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}

              {filteredFAQs.length === 0 && (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="search-outline"
                    size={32}
                    color="#00FF88"
                  />
                  <Text style={styles.emptyTitle}>No matching questions</Text>
                  <Text style={styles.emptyDescription}>
                    Try another search term or select a different category.
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.sectionTitle}>REPORT AN ISSUE</Text>

            <BlurView intensity={22} tint="dark" style={styles.issueCard}>
              <View style={styles.issueHeading}>
                <View style={styles.quickIcon}>
                  <Ionicons name="alert-circle-outline" size={24} color="#00FF88" />
                </View>
                <View style={styles.issueHeadingText}>
                  <Text style={styles.issueTitle}>Something not working?</Text>
                  <Text style={styles.issueSubtitle}>
                    Describe the problem you are facing.
                  </Text>
                </View>
              </View>

              <Text style={styles.fieldLabel}>ISSUE TITLE</Text>
              <TextInput
                value={issueTitle}
                onChangeText={setIssueTitle}
                placeholder="e.g. Unable to book a charging slot"
                placeholderTextColor="#71847A"
                style={styles.issueInput}
              />

              <Text style={styles.fieldLabel}>DESCRIPTION</Text>
              <TextInput
                value={issueDescription}
                onChangeText={setIssueDescription}
                placeholder="Explain what happened..."
                placeholderTextColor="#71847A"
                style={[styles.issueInput, styles.descriptionInput]}
                multiline
                textAlignVertical="top"
              />

            {notice ? (
              <Text style={{ color: "#00FF88", marginBottom: 8 }}>{notice}</Text>
            ) : null}
              <Pressable onPress={submitIssue} style={styles.submitButton}>
                <LinearGradient
                  colors={["#00FF88", "#00D977"]}
                  style={styles.submitGradient}
                >
                  <Ionicons name="send" size={17} color="#052719" />
                  <Text style={styles.submitText}>Submit Issue</Text>
                </LinearGradient>
              </Pressable>
            </BlurView>

            <View style={styles.aboutCard}>
              <Ionicons name="leaf-outline" size={21} color="#00FF88" />
              <View style={styles.aboutText}>
                <Text style={styles.aboutTitle}>EV Connect</Text>
                <Text style={styles.aboutDescription}>
                  Smart charging. Connected journeys.
                </Text>
                <Text style={styles.versionText}>App version 1.0.0 · Demo</Text>
              </View>
            </View>

            <Text style={styles.footerText}>
              Thank you for being part of EV Connect.
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}
