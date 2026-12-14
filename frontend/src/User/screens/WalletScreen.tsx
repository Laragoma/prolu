import React, { useState } from "react";
import { useRouter } from "expo-router";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import { styles } from "./WalletScreen.styles";

import {
  ArrowLeft,
  ArrowRight,
  ArrowDownUp,
  Plus,
  FileText,
  Percent,
  ChevronDown,
  SlidersHorizontal,
  Zap,
  CalendarDays,
  CreditCard,
  Landmark,
  Wallet,
  Smartphone,
  LockKeyhole,
  RefreshCw,
  Clock,
} from "lucide-react-native";

// ==========================================
// TYPES
// ==========================================

type Page = "wallet" | "add" | "history" | "summary";

type Transaction = {
  id: number;
  title: string;
  subtitle: string;
  date: string;
  time: string;
  amount: number;
  type: "credit" | "debit";
  icon: "zap" | "plus" | "offer";
};

// ==========================================
// CURRENCY FORMAT
// ==========================================

const money = (value: number) =>
  `₹${value.toLocaleString("en-IN")}`;

// ==========================================
// TRANSACTIONS
// ==========================================

const initialTransactions: Transaction[] = [
  {
    id: 1,
    title: "EV Charging",
    subtitle: "MSR Cosmos",
    date: "Today",
    time: "06:20 PM",
    amount: 350,
    type: "debit",
    icon: "zap",
  },
  {
    id: 2,
    title: "Wallet Recharge",
    subtitle: "Via UPI",
    date: "Today",
    time: "04:10 PM",
    amount: 1000,
    type: "credit",
    icon: "plus",
  },
  {
    id: 3,
    title: "EV Charging",
    subtitle: "Hyderabad",
    date: "Nov 12, 2026",
    time: "11:30 AM",
    amount: 200,
    type: "debit",
    icon: "zap",
  },
  {
    id: 4,
    title: "Promotional Credit",
    subtitle: "20% Offer",
    date: "Nov 10, 2026",
    time: "09:00 AM",
    amount: 250,
    type: "credit",
    icon: "offer",
  },
];

// ==========================================
// PAYMENT METHODS
// ==========================================

const paymentMethods = [
  {
    name: "UPI",
    icon: Smartphone,
    subtitle: "Google Pay, PhonePe, Paytm",
  },
  {
    name: "Card",
    icon: CreditCard,
    subtitle: "Credit or Debit Card",
  },
  {
    name: "Net Banking",
    icon: Landmark,
    subtitle: "All major banks",
  },
  {
    name: "Wallet",
    icon: Wallet,
    subtitle: "Other supported wallets",
  },
];

// ==========================================
// MAIN WALLET SCREEN
// ==========================================

export default function WalletScreen() {
  const router = useRouter();

  const [page, setPage] = useState<Page>("wallet");

  const [balance, setBalance] = useState(2450);

  const [amount, setAmount] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState("UPI");

  const [filter, setFilter] = useState("All");

  const [period, setPeriod] =
    useState("Last 30 Days");

  const [showPeriodOptions, setShowPeriodOptions] =
    useState(false);

  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);

  const [totalCredits, setTotalCredits] =
    useState(3700);

  const [totalSpent] = useState(1800);

  const [transactionCount, setTransactionCount] =
    useState(7);

  // ========================================
  // BACK NAVIGATION
  // ========================================

  const goBack = () => {
    if (page === "add") {
      setPage("wallet");
      return;
    }

    if (page === "history") {
      setPage("wallet");
      return;
    }

    if (page === "summary") {
      setPage("history");
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      Alert.alert(
        "Navigation",
        "No previous page is available."
      );
    }
  };

  // ========================================
  // ADD MONEY
  // ========================================

  const addMoney = () => {
    const value = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(value) ||
      value <= 0
    ) {
      Alert.alert(
        "Invalid amount",
        "Please enter a valid amount."
      );

      return;
    }

    // Demo wallet recharge.
    // Connect payment API for real transactions.

    setBalance((old) => old + value);

    setTotalCredits((old) => old + value);

    setTransactionCount((old) => old + 1);

    const newTransaction: Transaction = {
      id: Date.now(),
      title: "Wallet Recharge",
      subtitle: `Via ${paymentMethod}`,
      date: "Today",
      time: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      amount: value,
      type: "credit",
      icon: "plus",
    };

    setTransactions((old) => [
      newTransaction,
      ...old,
    ]);

    setAmount("");

    setPage("history");
  };

  // ========================================
  // TRANSACTION FILTER
  // ========================================

  const visibleTransactions = transactions.filter(
    (item) => {
      if (filter === "Credits") {
        return item.type === "credit";
      }

      if (filter === "Debits") {
        return item.type === "debit";
      }

      return true;
    }
  );

  // ========================================
  // COMMON HEADER FOR ALL WALLET PAGES
  // NO TIME, NETWORK OR BATTERY ICONS
  // NO GIFT ICON
  // REDUCED HEADER HEIGHT
  // ========================================

  const Header = ({
    title,
    rightIcon,
    onRightPress,
  }: {
    title: string;
    rightIcon?: React.ReactNode;
    onRightPress?: () => void;
  }) => (
    <LinearGradient
      colors={["#003F27", "#006B3B", "#00A94F"]}
      locations={[0, 0.65, 1]}
      style={[
        styles.topBackground,
        updatedStyles.compactHeader,
      ]}
    >
      <View style={updatedStyles.headerRow}>
        <TouchableOpacity
          onPress={goBack}
          style={updatedStyles.headerButton}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ArrowLeft color="#FFFFFF" size={24} />
        </TouchableOpacity>

        <Text
          style={updatedStyles.headerTitle}
          numberOfLines={1}
        >
          {title}
        </Text>

        {rightIcon ? (
          <TouchableOpacity
            onPress={onRightPress}
            style={updatedStyles.headerButton}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Reset transaction filter"
          >
            {rightIcon}
          </TouchableOpacity>
        ) : (
          <View style={updatedStyles.headerButton} />
        )}
      </View>
    </LinearGradient>
  );

  // ========================================
  // PRIMARY BUTTON
  // ========================================

  const PrimaryButton = ({
    title,
    onPress,
  }: {
    title: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
    >
      <LinearGradient
        colors={["#75F05A", "#00CC55"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.primaryButton}
      >
        <Text style={styles.primaryButtonText}>
          {title}
        </Text>

        <ArrowRight
          color="#003D20"
          size={23}
        />
      </LinearGradient>
    </TouchableOpacity>
  );

  // ========================================
  // PAGE 1: WALLET
  // ========================================

  const renderWallet = () => (
    <>
      <Header title="Wallet" />

      <View
        style={[
          styles.contentPanel,
          updatedStyles.contentPanel,
        ]}
      >
        {/* WALLET BALANCE */}

        <View style={styles.balanceCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.balanceLabel}>
              Wallet Balance
            </Text>

            <Text style={styles.balanceAmount}>
              {money(balance)}
            </Text>

            <Text style={styles.balanceSubtitle}>
              Ready for your next EV charge
            </Text>
          </View>

          <View style={styles.walletIllustration}>
            <Wallet
              size={56}
              color="#008C42"
              strokeWidth={2.4}
            />
          </View>
        </View>

        {/* QUICK ACTIONS */}

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => setPage("add")}
          >
            <View style={styles.actionIcon}>
              <Plus
                color="#008B40"
                size={26}
              />
            </View>

            <Text style={styles.actionText}>
              Add{"\n"}Money
            </Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() =>
              Alert.alert(
                "Transfer",
                "Transfer feature coming soon."
              )
            }
          >
            <View style={styles.actionIcon}>
              <ArrowDownUp
                color="#008B40"
                size={25}
              />
            </View>

            <Text style={styles.actionText}>
              Transfer
            </Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => setPage("history")}
          >
            <View style={styles.actionIcon}>
              <FileText
                color="#008B40"
                size={25}
              />
            </View>

            <Text style={styles.actionText}>
              History
            </Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() =>
              Alert.alert(
                "Offers",
                "Flat 20% off on your first 3 charging sessions."
              )
            }
          >
            <View style={styles.actionIcon}>
              <Percent
                color="#008B40"
                size={25}
              />
            </View>

            <Text style={styles.actionText}>
              Offers
            </Text>
          </TouchableOpacity>
        </View>

        {/* OFFER CARD */}

        <TouchableOpacity
          style={styles.offerCard}
          onPress={() =>
            Alert.alert(
              "Special Offer",
              "Get flat 20% off on your first 3 charging sessions."
            )
          }
        >
          <Zap
            color="#21B84D"
            size={32}
            fill="#21B84D"
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.offerTitle}>
              Flat 20% Off
            </Text>

            <Text style={styles.offerSubtitle}>
              on your first 3 charging sessions
            </Text>
          </View>

          <ArrowRight
            color="#006A35"
            size={23}
          />
        </TouchableOpacity>

        {/* QUICK ADD MONEY */}

        <Text style={styles.sectionTitle}>
          Quick Add Money
        </Text>

        <View style={styles.quickAmountRow}>
          {[500, 1000, 2000, 5000].map((value) => (
            <TouchableOpacity
              key={value}
              style={styles.quickAmount}
              onPress={() => {
                setAmount(String(value));
                setPage("add");
              }}
            >
              <Text style={styles.quickAmountText}>
                {money(value)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.walletButton}>
          <PrimaryButton
            title="Add Money"
            onPress={() => setPage("add")}
          />
        </View>
      </View>
    </>
  );

  // ========================================
  // PAGE 2: ADD MONEY
  // ========================================

  const renderAddMoney = () => (
    <>
      <Header title="Add Money" />

      <View
        style={[
          styles.contentPanel,
          updatedStyles.contentPanel,
        ]}
      >
        <Text style={styles.pageSectionTitle}>
          Enter Amount
        </Text>

        <View style={styles.amountInputBox}>
          <Text style={styles.rupee}>₹</Text>

          <TextInput
            style={styles.amountInput}
            placeholder="Enter amount"
            placeholderTextColor="#8B9690"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        {/* QUICK AMOUNTS */}

        <View style={styles.quickAmountRow}>
          {[500, 1000, 2000, 5000].map((value) => (
            <TouchableOpacity
              key={value}
              style={[
                styles.quickAmount,
                amount === String(value) &&
                  styles.quickAmountSelected,
              ]}
              onPress={() =>
                setAmount(String(value))
              }
            >
              <Text
                style={[
                  styles.quickAmountText,
                  amount === String(value) &&
                    styles.selectedAmountText,
                ]}
              >
                {money(value)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* PAYMENT METHOD */}

        <Text style={styles.pageSectionTitle}>
          Payment Method
        </Text>

        <View style={styles.paymentList}>
          {paymentMethods.map((method) => {
            const Icon = method.icon;

            const selected =
              paymentMethod === method.name;

            return (
              <TouchableOpacity
                key={method.name}
                style={styles.paymentItem}
                onPress={() =>
                  setPaymentMethod(method.name)
                }
              >
                <Icon
                  size={23}
                  color="#08753D"
                />

                <View style={{ flex: 1 }}>
                  <Text style={styles.paymentName}>
                    {method.name}
                  </Text>

                  <Text
                    style={styles.paymentSubtitle}
                  >
                    {method.subtitle}
                  </Text>
                </View>

                <View style={styles.radioOuter}>
                  {selected && (
                    <View
                      style={styles.radioInner}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.addMoneyButton}>
          <PrimaryButton
            title="Add Money"
            onPress={addMoney}
          />
        </View>

        <View style={styles.securePayment}>
          <LockKeyhole
            size={16}
            color="#155D37"
          />

          <Text style={styles.secureText}>
            Demo Payment · No real money is charged
          </Text>
        </View>
      </View>
    </>
  );

  // ========================================
  // TRANSACTION ICON
  // GIFT ICON REPLACED WITH PERCENT ICON
  // ========================================

  const TransactionIcon = ({
    type,
  }: {
    type: Transaction["icon"];
  }) => {
    if (type === "zap") {
      return (
        <Zap
          size={23}
          color="#16A34A"
          fill="#16A34A"
        />
      );
    }

    if (type === "offer") {
      return (
        <Percent
          size={23}
          color="#16A34A"
        />
      );
    }

    return (
      <Plus
        size={25}
        color="#16A34A"
      />
    );
  };

  // ========================================
  // PAGE 3: TRANSACTION HISTORY
  // ========================================

  const renderHistory = () => (
    <>
      <Header
        title="Transaction History"
        rightIcon={
          <SlidersHorizontal
            color="#FFFFFF"
            size={22}
          />
        }
        onRightPress={() => setFilter("All")}
      />

      <View
        style={[
          styles.contentPanel,
          updatedStyles.contentPanel,
        ]}
      >
        {/* FILTER BUTTONS */}

        <View style={styles.filterRow}>
          {["All", "Credits", "Debits"].map(
            (item) => (
              <TouchableOpacity
                key={item}
                onPress={() => setFilter(item)}
                style={[
                  styles.filterButton,
                  filter === item &&
                    styles.filterButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === item &&
                      styles.filterTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {/* TRANSACTION LIST */}

        <View style={styles.transactionList}>
          {visibleTransactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Clock
                color="#8A9B91"
                size={32}
              />

              <Text style={styles.emptyText}>
                No transactions found
              </Text>
            </View>
          ) : (
            visibleTransactions.map(
              (item, index) => {
                const showDate =
                  index === 0 ||
                  visibleTransactions[index - 1]
                    .date !== item.date;

                return (
                  <View key={item.id}>
                    {showDate && (
                      <Text
                        style={styles.dateHeading}
                      >
                        {item.date}
                      </Text>
                    )}

                    <View
                      style={styles.transactionItem}
                    >
                      <View
                        style={
                          styles.transactionIcon
                        }
                      >
                        <TransactionIcon
                          type={item.icon}
                        />
                      </View>

                      <View
                        style={
                          styles.transactionInfo
                        }
                      >
                        <Text
                          style={
                            styles.transactionTitle
                          }
                        >
                          {item.title}
                        </Text>

                        <Text
                          style={
                            styles.transactionSubtitle
                          }
                        >
                          {item.subtitle}
                        </Text>

                        <Text
                          style={
                            styles.transactionTime
                          }
                        >
                          {item.time}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.transactionAmount,
                          item.type === "credit"
                            ? styles.creditAmount
                            : styles.debitAmount,
                        ]}
                      >
                        {item.type === "credit"
                          ? "+ "
                          : "- "}

                        {money(item.amount)}
                      </Text>
                    </View>
                  </View>
                );
              }
            )
          )}
        </View>

        {/* WALLET SUMMARY BUTTON */}

        <TouchableOpacity
          style={styles.historySummaryLink}
          onPress={() => setPage("summary")}
        >
          <Text
            style={styles.historySummaryLinkText}
          >
            View Wallet Summary
          </Text>

          <ArrowRight
            color="#08753D"
            size={18}
          />
        </TouchableOpacity>
      </View>
    </>
  );

  // ========================================
  // PAGE 4: WALLET SUMMARY
  // ========================================

  const renderSummary = () => (
    <>
      <Header title="Wallet Summary" />

      <View
        style={[
          styles.contentPanel,
          updatedStyles.contentPanel,
        ]}
      >
        {/* PERIOD SELECTOR */}

        <TouchableOpacity
          style={styles.periodSelector}
          onPress={() =>
            setShowPeriodOptions((old) => !old)
          }
        >
          <CalendarDays
            color="#17683B"
            size={21}
          />

          <Text style={styles.periodText}>
            {period}
          </Text>

          <ChevronDown
            color="#17251D"
            size={21}
          />
        </TouchableOpacity>

        {showPeriodOptions && (
          <View style={styles.periodOptions}>
            {[
              "Last 7 Days",
              "Last 30 Days",
              "Last 90 Days",
              "This Year",
            ].map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.periodOption}
                onPress={() => {
                  setPeriod(item);
                  setShowPeriodOptions(false);
                }}
              >
                <Text
                  style={styles.periodOptionText}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* EXPENSE CHART */}

        <View style={styles.chartContainer}>
          <Svg
            width={205}
            height={205}
            viewBox="0 0 205 205"
          >
            <Circle
              cx="102.5"
              cy="102.5"
              r="83"
              stroke="#E5F5E9"
              strokeWidth="19"
              fill="none"
            />

            <Circle
              cx="102.5"
              cy="102.5"
              r="83"
              stroke="#009C48"
              strokeWidth="19"
              fill="none"
              strokeDasharray={`${
                2 * Math.PI * 83 * 0.86
              } ${2 * Math.PI * 83 * 0.14}`}
              strokeLinecap="butt"
              rotation="-90"
              origin="102.5, 102.5"
            />

            <Circle
              cx="102.5"
              cy="102.5"
              r="83"
              stroke="#8CEB60"
              strokeWidth="19"
              fill="none"
              strokeDasharray={`${
                2 * Math.PI * 83 * 0.14
              } ${2 * Math.PI * 83 * 0.86}`}
              strokeDashoffset={
                -2 * Math.PI * 83 * 0.86
              }
              rotation="-90"
              origin="102.5, 102.5"
            />
          </Svg>

          <View style={styles.chartCenter}>
            <Text style={styles.chartAmount}>
              {money(totalSpent)}
            </Text>

            <Text style={styles.chartLabel}>
              Total Spent
            </Text>
          </View>
        </View>

        {/* CHARGING EXPENSES */}

        <View style={styles.expenseRow}>
          <View style={styles.expenseLeft}>
            <Zap
              size={19}
              color="#19A84D"
              fill="#19A84D"
            />

            <Text style={styles.expenseLabel}>
              Charging Expenses
            </Text>
          </View>

          <View style={styles.expenseRight}>
            <Text style={styles.expenseAmount}>
              {money(
                Math.round(totalSpent * 0.86)
              )}
            </Text>

            <Text style={styles.expensePercentage}>
              86%
            </Text>
          </View>
        </View>

        {/* OTHER PAYMENTS */}
        {/* GIFT ICON REPLACED WITH CREDIT CARD */}

        <View style={styles.expenseRow}>
          <View style={styles.expenseLeft}>
            <CreditCard
              size={19}
              color="#19A84D"
            />

            <Text style={styles.expenseLabel}>
              Other Payments
            </Text>
          </View>

          <View style={styles.expenseRight}>
            <Text style={styles.expenseAmount}>
              {money(
                totalSpent -
                  Math.round(totalSpent * 0.86)
              )}
            </Text>

            <Text style={styles.expensePercentage}>
              14%
            </Text>
          </View>
        </View>

        {/* SUMMARY CARDS */}

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Wallet
              size={25}
              color="#087D3B"
            />

            <Text style={styles.summaryCardAmount}>
              {money(totalCredits)}
            </Text>

            <Text style={styles.summaryCardLabel}>
              Total Credits
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Zap
              size={25}
              color="#16A34A"
              fill="#16A34A"
            />

            <Text style={styles.summaryCardAmount}>
              {money(totalSpent)}
            </Text>

            <Text style={styles.summaryCardLabel}>
              Total Spent
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <RefreshCw
              size={25}
              color="#087D3B"
            />

            <Text style={styles.summaryCardAmount}>
              {transactionCount}
            </Text>

            <Text style={styles.summaryCardLabel}>
              Transactions
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Wallet
              size={25}
              color="#087D3B"
            />

            <Text style={styles.summaryCardAmount}>
              {money(balance)}
            </Text>

            <Text style={styles.summaryCardLabel}>
              Current Balance
            </Text>
          </View>
        </View>

        {/* BACK TO WALLET */}

        <TouchableOpacity
          style={styles.historySummaryLink}
          onPress={() => setPage("wallet")}
        >
          <Text
            style={styles.historySummaryLinkText}
          >
            Back to Wallet
          </Text>

          <ArrowRight
            color="#08753D"
            size={18}
          />
        </TouchableOpacity>
      </View>
    </>
  );

  // ========================================
  // MAIN SCREEN RENDER
  // ========================================

  return (
    <View style={styles.screen}>
      <ScrollView
        key={page}
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        horizontal={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.mobileContainer}>
          {page === "wallet" && renderWallet()}

          {page === "add" && renderAddMoney()}

          {page === "history" && renderHistory()}

          {page === "summary" && renderSummary()}
        </View>
      </ScrollView>
    </View>
  );
}

// ==========================================
// UPDATED HEADER STYLES
// APPLIED TO ALL FOUR WALLET PAGES
// ==========================================

const updatedStyles = StyleSheet.create({
  compactHeader: {
    height: 80,
    minHeight: 80,
    maxHeight: 80,
    width: "100%",
    paddingTop: 0,
    paddingBottom: 0,
    paddingHorizontal: 14,
    marginTop: 0,
    marginBottom: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    justifyContent: "center",
    flexGrow: 0,
    flexShrink: 0,
    overflow: "hidden",
  },

  headerRow: {
    width: "100%",
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
  },

  headerTitle: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    textAlign: "center",
  },

  contentPanel: {
    marginTop: 12,
    top: 0,
    paddingTop: 12,
    position: "relative",
  },
});