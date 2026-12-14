
import React, { useEffect, useMemo, useRef, useState } from "react";
import { listOffers } from "../services/api/evFeatures";
import {
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  Check,
  ChevronRight,
  Clock3,
  Gift,
  Leaf,
  Search,
  Tag,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react-native";
import { router } from "expo-router";
import styles from "./OffersScreen.styles";

type OfferCategory = "All" | "Charging" | "Wallet" | "Rewards" | "Referral";

type Offer = {
  id: string;
  category: Exclude<OfferCategory, "All">;
  eyebrow: string;
  title: string;
  description: string;
  benefit: string;
  code: string;
  validity: string;
  eligibility: string;
  accent: "green" | "blue" | "peach" | "purple";
};

const categories: { label: OfferCategory; icon: typeof Zap }[] = [
  { label: "All", icon: Tag },
  { label: "Charging", icon: BatteryCharging },
  { label: "Wallet", icon: Wallet },
  { label: "Rewards", icon: Gift },
  { label: "Referral", icon: Users },
];

// UI preview data only. Replace with active offers from FastAPI.
const previewOffers: Offer[] = [
  {
    id: "offer-1",
    category: "Charging",
    eyebrow: "WELCOME BENEFIT",
    title: "Your first charge, for less",
    description: "A special welcome deal on your first eligible charging session.",
    benefit: "FIRST CHARGE DEAL",
    code: "EVWELCOME",
    validity: "Validity will be provided by the offers service",
    eligibility: "New EV Connect users. Subject to eligible stations and backend validation.",
    accent: "green",
  },
  {
    id: "offer-2",
    category: "Wallet",
    eyebrow: "WALLET PERK",
    title: "A little extra in your wallet",
    description: "Discover rewards on eligible wallet top-ups.",
    benefit: "WALLET REWARD",
    code: "WALLETDEAL",
    validity: "Validity will be provided by the offers service",
    eligibility: "Eligible wallet transactions only. Reward amount and limits are subject to backend rules.",
    accent: "blue",
  },
  {
    id: "offer-3",
    category: "Rewards",
    eyebrow: "GREEN MILESTONE",
    title: "Every charge moves you forward",
    description: "Build your EV rewards journey with eligible charging sessions.",
    benefit: "EV REWARDS",
    code: "GREENMILES",
    validity: "Programme dates will be provided by the rewards service",
    eligibility: "Rewards are subject to programme rules and qualifying sessions.",
    accent: "purple",
  },
  {
    id: "offer-4",
    category: "Referral",
    eyebrow: "SHARE THE CHARGE",
    title: "Bring a friend along",
    description: "Invite friends to EV Connect and discover referral benefits.",
    benefit: "REFER & EARN",
    code: "INVITEFRIEND",
    validity: "Referral programme dates will be announced",
    eligibility: "Referral rewards apply only after the referred user completes qualifying actions.",
    accent: "peach",
  },
];

const accentColors = {
  green: {
    background: "#E5F3E7",
    foreground: "#286B3B",
    tag: "#D5EBD9",
  },
  blue: {
    background: "#E8F1F8",
    foreground: "#47779B",
    tag: "#DCEAF5",
  },
  peach: {
    background: "#FFF0E7",
    foreground: "#B66A3C",
    tag: "#FBE3D5",
  },
  purple: {
    background: "#F0EBF8",
    foreground: "#7657A5",
    tag: "#E7DFF3",
  },
};

export default function OffersScreen() {
  const [selectedCategory, setSelectedCategory] =
    useState<OfferCategory>("All");

  const [search, setSearch] = useState("");
  // Server offers, with the sample ones until the server has some
  const [offers, setOffers] = useState<Offer[]>(previewOffers);

  useEffect(() => {
    listOffers()
      .then((rows) => {
        if (rows.length) setOffers(rows as Offer[]);
      })
      .catch(() => {});
  }, []);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  // Reference to the main vertical ScrollView.
  const scrollRef = useRef<ScrollView>(null);

  // Position of the Featured Offers section.
  const [offersSectionY, setOffersSectionY] = useState(0);

  const visibleOffers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return offers.filter((offer) => {
      const matchesCategory =
        selectedCategory === "All" ||
        offer.category === selectedCategory;

      const matchesSearch =
        !query ||
        offer.title.toLowerCase().includes(query) ||
        offer.description.toLowerCase().includes(query) ||
        offer.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, search, offers]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/(tabs)" as any);
    }
  };

  const exploreOffers = () => {
    scrollRef.current?.scrollTo({
      y: Math.max(offersSectionY - 10, 0),
      animated: true,
    });
  };

  const showPreviewNotice = () => {
    Alert.alert(
      "Offer preview",
      "These are sample offers for the screen design. Connect the offers API and validate eligibility at checkout before activating them."
    );
  };

  const copyCode = (code: string) => {
    Alert.alert(
      "Coupon code",
      `${code}\n\nClipboard integration can be added with the offers API.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F1F8F2" />

      <ScrollView
        ref={scrollRef}
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={goBack}
            activeOpacity={0.8}
          >
            <ArrowLeft size={21} color="#26352A" />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.pageTitle}>Offers & Rewards</Text>
            <Text style={styles.pageSubtitle}>
              Little perks for every greener journey.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Gift size={21} color="#398B50" />
          </View>
        </View>

        {/* HERO BANNER */}
        <LinearGradient
          colors={["#347C45", "#286B3B", "#1F5931"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroTop}>
            <View style={styles.heroPill}>
              <Leaf size={12} color="#DDF3E0" />
              <Text style={styles.heroPillText}>
                THE GREENER WAY TO SAVE
              </Text>
            </View>

            <Zap size={27} color="#B9E7C1" />
          </View>

          <Text style={styles.heroTitle}>
            Good journeys.{"\n"}Better rewards.
          </Text>

          <Text style={styles.heroDescription}>
            Explore charging deals, wallet perks and rewards made for your EV life.
          </Text>

          <TouchableOpacity
            style={styles.heroButton}
            onPress={exploreOffers}
            activeOpacity={0.85}
          >
            <Text style={styles.heroButtonText}>Explore offers</Text>
            <ArrowRight size={16} color="#286B3B" />
          </TouchableOpacity>

          <View style={styles.heroDecorOne} />
          <View style={styles.heroDecorTwo} />

          <View style={styles.heroLeaf}>
            <Leaf size={54} color="rgba(220,245,224,0.28)" />
          </View>
        </LinearGradient>

        {/* CATEGORY HEADING */}
        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              Find your kind of offer
            </Text>
            <Text style={styles.sectionSubtitle}>
              Choose what you want to save on.
            </Text>
          </View>

          <View style={styles.countPill}>
            <Text style={styles.countText}>
              {visibleOffers.length} offers
            </Text>
          </View>
        </View>

        {/* CATEGORY FILTERS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map(({ label, icon: Icon }) => {
            const active = selectedCategory === label;

            return (
              <TouchableOpacity
                key={label}
                style={[
                  styles.categoryChip,
                  active && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(label)}
                activeOpacity={0.85}
              >
                <Icon
                  size={15}
                  color={active ? "#FFFFFF" : "#52705A"}
                />

                <Text
                  style={[
                    styles.categoryText,
                    active && styles.categoryTextActive,
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Search size={18} color="#829487" />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search offers..."
            placeholderTextColor="#91A095"
            style={styles.searchInput}
            returnKeyType="search"
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <X size={17} color="#718174" />
            </TouchableOpacity>
          )}
        </View>

        {/* FEATURED OFFERS HEADING */}
        <View
          style={styles.featuredHeading}
          onLayout={(event) => {
            setOffersSectionY(event.nativeEvent.layout.y);
          }}
        >
          <View>
            <Text style={styles.sectionTitle}>
              Picked for your journey
            </Text>
            <Text style={styles.sectionSubtitle}>
              Explore benefits across EV Connect.
            </Text>
          </View>

          <View style={styles.sparkleIcon}>
            <Gift size={17} color="#398B50" />
          </View>
        </View>

        {/* OFFER CARDS */}
        {visibleOffers.map((offer) => {
          const colors = accentColors[offer.accent];

          return (
            <TouchableOpacity
              key={offer.id}
              style={styles.offerCard}
              onPress={() => setSelectedOffer(offer)}
              activeOpacity={0.88}
            >
              <View
                style={[
                  styles.offerIconWrap,
                  { backgroundColor: colors.background },
                ]}
              >
                {offer.category === "Charging" && (
                  <BatteryCharging
                    size={25}
                    color={colors.foreground}
                  />
                )}

                {offer.category === "Wallet" && (
                  <Wallet size={25} color={colors.foreground} />
                )}

                {offer.category === "Rewards" && (
                  <Gift size={25} color={colors.foreground} />
                )}

                {offer.category === "Referral" && (
                  <Users size={25} color={colors.foreground} />
                )}
              </View>

              <View style={styles.offerBody}>
                <View style={styles.offerTopLine}>
                  <Text style={styles.offerEyebrow}>
                    {offer.eyebrow}
                  </Text>

                  <View
                    style={[
                      styles.offerCategoryTag,
                      { backgroundColor: colors.tag },
                    ]}
                  >
                    <Text
                      style={[
                        styles.offerCategoryText,
                        { color: colors.foreground },
                      ]}
                    >
                      {offer.category}
                    </Text>
                  </View>
                </View>

                <Text style={styles.offerTitle}>
                  {offer.title}
                </Text>

                <Text
                  style={styles.offerDescription}
                  numberOfLines={2}
                >
                  {offer.description}
                </Text>

                <View style={styles.offerBottomLine}>
                  <Text style={styles.offerBenefit}>
                    {offer.benefit}
                  </Text>

                  <View style={styles.detailsLink}>
                    <Text style={styles.detailsText}>Details</Text>
                    <ChevronRight size={15} color="#398B50" />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* EMPTY STATE */}
        {visibleOffers.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Search size={24} color="#398B50" />
            </View>

            <Text style={styles.emptyTitle}>No offers found</Text>

            <Text style={styles.emptyDescription}>
              Try another category or search term.
            </Text>

            <TouchableOpacity
              style={styles.resetButton}
              onPress={() => {
                setSelectedCategory("All");
                setSearch("");
              }}
            >
              <Text style={styles.resetButtonText}>
                Show all offers
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* REFERRAL CARD */}
        <LinearGradient
          colors={["#E4F2E6", "#F4FAF4"]}
          style={styles.referralCard}
        >
          <View style={styles.referralIcon}>
            <Users size={22} color="#286B3B" />
          </View>

          <View style={styles.referralText}>
            <Text style={styles.referralTitle}>
              Share the charge
            </Text>

            <Text style={styles.referralDescription}>
              Invite friends to discover a cleaner way to travel.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.referralArrow}
            onPress={() => {
              const referral = previewOffers.find(
                (offer) => offer.category === "Referral"
              );

              if (referral) setSelectedOffer(referral);
            }}
          >
            <ArrowRight size={18} color="#286B3B" />
          </TouchableOpacity>
        </LinearGradient>

        {/* FOOTER */}
        <View style={styles.footerNote}>
          <Leaf size={14} color="#7EA987" />

          <Text style={styles.footerText}>
            Offers are subject to eligibility, availability and applicable terms.
          </Text>
        </View>
      </ScrollView>

      {/* OFFER DETAILS MODAL */}
      <Modal
        visible={!!selectedOffer}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedOffer(null)}
      >
        {selectedOffer && (
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHandle} />

              <View style={styles.modalHeader}>
                <Text style={styles.modalEyebrow}>
                  {selectedOffer.eyebrow}
                </Text>

                <TouchableOpacity
                  style={styles.modalClose}
                  onPress={() => setSelectedOffer(null)}
                >
                  <X size={19} color="#526B57" />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalTitle}>
                {selectedOffer.title}
              </Text>

              <Text style={styles.modalDescription}>
                {selectedOffer.description}
              </Text>

              <View style={styles.modalBenefit}>
                <Gift size={19} color="#286B3B" />
                <Text style={styles.modalBenefitText}>
                  {selectedOffer.benefit}
                </Text>
              </View>

              <Text style={styles.modalSectionTitle}>
                Coupon code preview
              </Text>

              <View style={styles.couponBox}>
                <Text style={styles.couponCode}>
                  {selectedOffer.code}
                </Text>

                <TouchableOpacity
                  style={styles.copyButton}
                  onPress={() => copyCode(selectedOffer.code)}
                >
                  <Text style={styles.copyButtonText}>
                    Copy code
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalSectionTitle}>
                Offer details
              </Text>

              <View style={styles.detailRow}>
                <Clock3 size={16} color="#718174" />
                <Text style={styles.detailText}>
                  {selectedOffer.validity}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Check size={16} color="#718174" />
                <Text style={styles.detailText}>
                  {selectedOffer.eligibility}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.modalAction}
                onPress={showPreviewNotice}
                activeOpacity={0.85}
              >
                <Text style={styles.modalActionText}>
                  Continue
                </Text>
                <ArrowRight size={17} color="#FFFFFF" />
              </TouchableOpacity>

              <Text style={styles.modalDisclaimer}>
                Preview only. No discount is applied until an active offer is connected and validated by the server.
              </Text>
            </View>
          </View>
        )}
      </Modal>
    </SafeAreaView>
  );
}
