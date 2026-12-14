
import React, { useState } from "react";
import { setDocument } from "../../src/services/api/documents";
import {
  clearPendingBankAccounts,
  setPendingBankAccounts,
} from "../../src/services/api/supplierBankState";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import * as DocumentPicker from "expo-document-picker";

const GREEN = "#00F58A";
const TEAL = "#00C6B7";
const DARK = "#071311";
const CARD = "#0C2420";
const WHITE = "#FFFFFF";
const MUTED = "#9DB5AE";
const BORDER = "#23443C";

type BankAccount = {
  id: number;
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  panNumber: string;
  panDocument: DocumentPicker.DocumentPickerAsset | null;
};

export default function BankDetailsScreen() {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    {
      id: 1,
      bankName: "",
      accountNumber: "",
      confirmAccountNumber: "",
      ifscCode: "",
      panNumber: "",
      panDocument: null,
    },
  ]);

  const [paymentMethods, setPaymentMethods] = useState<string[]>([]);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [showAllErrors, setShowAllErrors] = useState(false);
  const [submissionModalVisible, setSubmissionModalVisible] = useState(false);

  const paymentOptions = [
    "Bank Transfer",
    "Credit / Debit Card",
    "UPI",
  ];

  // UPDATE BANK ACCOUNT FIELD
  const updateBankAccount = (
    id: number,
    field: keyof BankAccount,
    value: any
  ) => {
    setTouchedFields((previous) => ({
      ...previous,
      [`${id}-${String(field)}`]: true,
    }));

    // Normalize PAN number before saving it in state
    const updatedValue =
      field === "panNumber"
        ? String(value)
            .replace(/[^a-zA-Z0-9]/g, "")
            .toUpperCase()
            .slice(0, 10)
        : value;

    setBankAccounts((previous) =>
      previous.map((account) =>
        account.id === id
          ? { ...account, [field]: updatedValue }
          : account
      )
    );
  };

  // VALIDATE A FIELD WHILE THE USER TYPES
  const getFieldError = (
    account: BankAccount,
    field:
      | "bankName"
      | "accountNumber"
      | "confirmAccountNumber"
      | "ifscCode"
      | "panNumber"
  ): string => {
    const value =
      field === "panNumber"
        ? String(account.panNumber ?? "")
            .replace(/[^a-zA-Z0-9]/g, "")
            .toUpperCase()
            .trim()
        : String(account[field] || "").trim();

    if (field === "bankName") {
      if (!value) return "Bank name is required.";
      if (!/^[A-Za-z][A-Za-z0-9 .&'-]{1,}$/.test(value)) {
        return "Enter a valid bank name.";
      }
    }

    if (field === "accountNumber") {
      if (!value) return "Account number is required.";
      if (!/^[0-9]{9,18}$/.test(value)) {
        return "Enter 9 to 18 digits only.";
      }
    }

    if (field === "confirmAccountNumber") {
      if (!value) return "Please re-enter your account number.";
      if (value !== account.accountNumber.trim()) {
        return "Account numbers do not match.";
      }
    }

    if (field === "ifscCode") {
      if (!value) return "IFSC code is required.";
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value.toUpperCase())) {
        return "Enter a valid 11-character IFSC code.";
      }
    }

    // PAN VALIDATION
    if (field === "panNumber") {
      if (!value) return "PAN number is required.";

      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value)) {
        return "Enter a valid 10-character PAN (e.g. ABCDE1234F).";
      }
    }

    return "";
  };

  const shouldShowFieldError = (
    id: number,
    field: keyof BankAccount
  ) =>
    showAllErrors || !!touchedFields[`${id}-${String(field)}`];

  // ADD ANOTHER BANK ACCOUNT
  const addBankAccount = () => {
    const newAccount: BankAccount = {
      id: Date.now(),
      bankName: "",
      accountNumber: "",
      confirmAccountNumber: "",
      ifscCode: "",
      panNumber: "",
      panDocument: null,
    };

    setBankAccounts((previous) => [...previous, newAccount]);
  };

  // REMOVE ADDITIONAL ACCOUNT
  const removeBankAccount = (id: number) => {
    setBankAccounts((previous) =>
      previous.filter((account) => account.id !== id)
    );
  };

  // PAN DOCUMENT PICKER
  const pickPANDocument = async (id: number) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets.length > 0) {
        updateBankAccount(
          id,
          "panDocument",
          result.assets[0]
        );
      }
    } catch (error) {
      Alert.alert("Error", "Unable to select document.");
    }
  };

  // FILE SIZE FORMAT
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Size unavailable";

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // PAYMENT METHOD SELECTION
  const togglePaymentMethod = (method: string) => {
    setPaymentMethods((previous) =>
      previous.includes(method)
        ? previous.filter((item) => item !== method)
        : [...previous, method]
    );
  };

  const params = useLocalSearchParams();

  // SUBMIT FUNCTION
  const handleSubmit = () => {
    setShowAllErrors(true);

    for (let i = 0; i < bankAccounts.length; i++) {
      const account = bankAccounts[i];

      const formattedAccount = account.accountNumber.trim();
      const formattedConfirmAccount =
        account.confirmAccountNumber.trim();
      const formattedIFSC = account.ifscCode.trim().toUpperCase();

      const formattedPAN = String(account.panNumber ?? "")
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .trim();

      const accountLabel =
        bankAccounts.length > 1
          ? `Bank Account ${i + 1}`
          : "Bank Details";

      if (
        !account.bankName.trim() ||
        !formattedAccount ||
        !formattedConfirmAccount ||
        !formattedIFSC ||
        !formattedPAN ||
        !account.panDocument
      ) {
        Alert.alert(
          "Missing Details",
          `Please fill in all details and upload PAN document for ${accountLabel}.`
        );
        return;
      }

      if (!/^[0-9]{9,18}$/.test(formattedAccount)) {
        Alert.alert(
          "Invalid Account Number",
          `Please enter a valid 9 to 18 digit account number for ${accountLabel}.`
        );
        return;
      }

      if (formattedAccount !== formattedConfirmAccount) {
        Alert.alert(
          "Account Number Mismatch",
          `Account number and re-entered account number do not match in ${accountLabel}.`
        );
        return;
      }

      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formattedIFSC)) {
        Alert.alert(
          "Invalid IFSC Code",
          `Please enter a valid IFSC code for ${accountLabel}.`
        );
        return;
      }

      // FINAL PAN VALIDATION
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formattedPAN)) {
        Alert.alert(
          "Invalid PAN Number",
          `Please enter a valid 10-character PAN number for ${accountLabel}.`
        );
        return;
      }
    }

    // PAYMENT METHOD VALIDATION
    if (paymentMethods.length === 0) {
      Alert.alert(
        "Payment Method",
        "Please select at least one payment method."
      );
      return;
    }

    // SHOW SUCCESS POPUP
    setSubmissionModalVisible(true);
  };

  // REUSABLE INPUT WITH LIVE ERROR INDICATORS
  const renderInput = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    placeholder: string,
    options: {
      keyboardType?: any;
      autoCapitalize?: any;
      maxLength?: number;
      error?: string;
      valid?: boolean;
    } = {}
  ) => {
    const showError = !!options.error;
    const showValid = !!options.valid && !showError;

    return (
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{label}</Text>

        <View style={styles.inputWithStatus}>
          <TextInput
            style={[
              styles.input,
              showError && styles.inputError,
              showValid && styles.inputValid,
            ]}
            placeholder={placeholder}
            placeholderTextColor="#78918A"
            value={value}
            onChangeText={onChangeText}
            keyboardType={options.keyboardType || "default"}
            autoCapitalize={options.autoCapitalize || "none"}
            maxLength={options.maxLength}
          />

          {showValid && (
            <Text style={styles.inputValidIcon}>✓</Text>
          )}

          {showError && (
            <Text style={styles.inputErrorIcon}>!</Text>
          )}
        </View>

        {showError && (
          <Text style={styles.fieldErrorText}>
            {options.error}
          </Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                clearPendingBankAccounts();
                router.back();
              }}
            >
              <Text style={styles.backArrow}>‹</Text>
            </TouchableOpacity>

            <View style={styles.headerText}>
              <Text style={styles.title}>Bank Details</Text>
              <Text style={styles.subtitle}>
                Complete your payment information
              </Text>
            </View>
          </View>

          {/* STEP INDICATOR */}
          <View style={styles.stepContainer}>
            <View style={styles.stepLineActive} />
            <View style={styles.stepLineActive} />
            <View style={styles.stepLineActive} />
          </View>

          <Text style={styles.stepText}>STEP 3 OF 3</Text>

          {/* BANK INFORMATION HEADER + ADD BUTTON */}
          <View style={styles.bankSectionHeader}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Text style={styles.iconText}>₹</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>
                  Bank Information
                </Text>
                <Text style={styles.sectionSubtitle}>
                  Enter your bank account details
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.addButton}
              onPress={addBankAccount}
              activeOpacity={0.8}
            >
              <Text style={styles.addButtonText}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {/* MULTIPLE BANK ACCOUNTS */}
          {bankAccounts.map((account, index) => {
            return (
              <View key={account.id} style={styles.card}>
                {/* ACCOUNT TITLE */}
                <View style={styles.accountTitleRow}>
                  <Text style={styles.accountTitle}>
                    {bankAccounts.length > 1
                      ? `Bank Account ${index + 1}`
                      : "Bank Account"}
                  </Text>

                  {index > 0 && (
                    <TouchableOpacity
                      onPress={() => removeBankAccount(account.id)}
                      style={styles.removeAccountButton}
                    >
                      <Text style={styles.removeAccountText}>
                        Remove
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* BANK NAME */}
                {renderInput(
                  "Bank Name",
                  account.bankName,
                  (value) =>
                    updateBankAccount(account.id, "bankName", value),
                  "Enter bank name",
                  {
                    error: shouldShowFieldError(account.id, "bankName")
                      ? getFieldError(account, "bankName")
                      : "",
                    valid:
                      account.bankName.trim().length > 1 &&
                      !getFieldError(account, "bankName"),
                  }
                )}

                {/* ACCOUNT NUMBER */}
                {renderInput(
                  "Account Number",
                  account.accountNumber,
                  (value) =>
                    updateBankAccount(account.id, "accountNumber", value),
                  "Enter account number",
                  {
                    keyboardType: "numeric",
                    maxLength: 18,
                    error: shouldShowFieldError(account.id, "accountNumber")
                      ? getFieldError(account, "accountNumber")
                      : "",
                    valid:
                      !!account.accountNumber &&
                      !getFieldError(account, "accountNumber"),
                  }
                )}

                {/* CONFIRM ACCOUNT NUMBER */}
                {renderInput(
                  "Re-enter Account Number",
                  account.confirmAccountNumber,
                  (value) =>
                    updateBankAccount(
                      account.id,
                      "confirmAccountNumber",
                      value
                    ),
                  "Re-enter account number",
                  {
                    keyboardType: "numeric",
                    maxLength: 18,
                    error: shouldShowFieldError(
                      account.id,
                      "confirmAccountNumber"
                    )
                      ? getFieldError(account, "confirmAccountNumber")
                      : "",
                    valid:
                      !!account.confirmAccountNumber &&
                      !getFieldError(account, "confirmAccountNumber"),
                  }
                )}

                {/* IFSC */}
                {renderInput(
                  "IFSC Code",
                  account.ifscCode,
                  (value) =>
                    updateBankAccount(
                      account.id,
                      "ifscCode",
                      value.toUpperCase()
                    ),
                  "Enter IFSC code",
                  {
                    autoCapitalize: "characters",
                    maxLength: 11,
                    error: shouldShowFieldError(account.id, "ifscCode")
                      ? getFieldError(account, "ifscCode")
                      : "",
                    valid:
                      !!account.ifscCode &&
                      !getFieldError(account, "ifscCode"),
                  }
                )}

                {/* PAN NUMBER */}
                {renderInput(
                  "PAN Card Number",
                  account.panNumber,
                  (value) => {
                    const formattedPAN = value
                      .replace(/[^a-zA-Z0-9]/g, "")
                      .toUpperCase()
                      .slice(0, 10);

                    updateBankAccount(
                      account.id,
                      "panNumber",
                      formattedPAN
                    );
                  },
                  "Enter PAN number",
                  {
                    autoCapitalize: "characters",
                    maxLength: 10,
                    error: shouldShowFieldError(account.id, "panNumber")
                      ? getFieldError(account, "panNumber")
                      : "",
                    valid:
                      !!account.panNumber &&
                      !getFieldError(account, "panNumber"),
                  }
                )}

                {/* PAN DOCUMENT UPLOAD */}
                <Text style={styles.label}>
                  Upload PAN Card
                </Text>

                <TouchableOpacity
                  style={styles.smallUploadBox}
                  onPress={() => pickPANDocument(account.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.smallUploadContent}>
                    <View style={styles.uploadIconCircle}>
                      <Text style={styles.uploadIcon}>↑</Text>
                    </View>

                    <View style={styles.uploadInfo}>
                      <Text style={styles.uploadTitle}>
                        {account.panDocument
                          ? "Document Selected"
                          : "Upload PAN Card"}
                      </Text>

                      <Text
                        style={styles.uploadSubtitle}
                        numberOfLines={2}
                      >
                        {account.panDocument
                          ? account.panDocument.name
                          : "Tap here to select image or PDF"}
                      </Text>

                      {account.panDocument && (
                        <Text style={styles.fileSizeText}>
                          {formatFileSize(account.panDocument.size)}
                        </Text>
                      )}

                      {!account.panDocument && (
                        <Text style={styles.uploadFormats}>
                          JPG, PNG or PDF
                        </Text>
                      )}
                    </View>
                  </View>

                  {account.panDocument && (
                    <Text style={styles.uploadedMark}>✓</Text>
                  )}
                </TouchableOpacity>

                {!account.panDocument && showAllErrors && (
                  <Text style={styles.fieldErrorText}>
                    Please upload your PAN card document.
                  </Text>
                )}

                {account.panDocument && (
                  <Text style={styles.fieldSuccessText}>
                    PAN document selected ✓
                  </Text>
                )}

                {/* REMOVE PAN DOCUMENT */}
                {account.panDocument && (
                  <TouchableOpacity
                    style={styles.removeDocument}
                    onPress={() =>
                      updateBankAccount(
                        account.id,
                        "panDocument",
                        null
                      )
                    }
                  >
                    <Text style={styles.removeText}>
                      Remove selected document
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}

          {/* AVAILABLE TRANSACTIONS */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Text style={styles.iconText}>⇄</Text>
            </View>

            <View>
              <Text style={styles.sectionTitle}>
                Available Transactions
              </Text>
              <Text style={styles.sectionSubtitle}>
                Select the payment methods you accept
              </Text>
            </View>
          </View>

          <View style={styles.paymentCard}>
            {paymentOptions.map((method) => {
              const selected = paymentMethods.includes(method);

              return (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.paymentOption,
                    selected && styles.paymentOptionSelected,
                  ]}
                  onPress={() => togglePaymentMethod(method)}
                  activeOpacity={0.8}
                >
                  <View style={styles.paymentLeft}>
                    <View
                      style={[
                        styles.checkbox,
                        selected && styles.checkboxSelected,
                      ]}
                    >
                      {selected && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </View>

                    <Text
                      style={[
                        styles.paymentText,
                        selected && styles.paymentTextSelected,
                      ]}
                    >
                      {method}
                    </Text>
                  </View>

                  <Text style={styles.paymentArrow}>›</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {showAllErrors && paymentMethods.length === 0 && (
            <Text style={styles.fieldErrorText}>
              Please select at least one payment method.
            </Text>
          )}

          {/* SUBMIT BUTTON */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.7}
          >
            <Text style={styles.submitText}>Submit</Text>
            <Text style={styles.submitArrow}>→</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Please verify all your details before submitting.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* SUCCESS POPUP */}
      <Modal
        visible={submissionModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSubmissionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successModal}>
            <View style={styles.modalSuccessCircle}>
              <Text style={styles.modalCheck}>✓</Text>
            </View>

            <Text style={styles.modalTitle}>
              Registration Successfully Completed!
            </Text>

            <Text style={styles.modalSubtitle}>
              All details are successfully submitted.
            </Text>

            <View style={styles.submissionSummary}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryCheckCircle}>
                  <Text style={styles.summaryCheck}>✓</Text>
                </View>

                <Text style={styles.summaryText}>
                  Personal Information
                </Text>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryRow}>
                <View style={styles.summaryCheckCircle}>
                  <Text style={styles.summaryCheck}>✓</Text>
                </View>

                <Text style={styles.summaryText}>
                  Station Details
                </Text>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryRow}>
                <View style={styles.summaryCheckCircle}>
                  <Text style={styles.summaryCheck}>✓</Text>
                </View>

                <Text style={styles.summaryText}>
                  Bank Details
                </Text>
              </View>
            </View>

            {/* OK BUTTON - NAVIGATE TO SUPPLIER SUCCESS PAGE */}
            <TouchableOpacity
              style={styles.modalButton}
              activeOpacity={0.85}
              onPress={() => {
                setSubmissionModalVisible(false);
                setPendingBankAccounts(
                  bankAccounts.map((account, index) => ({
                    bankName: account.bankName.trim(),
                    accountNumber: account.accountNumber.trim(),
                    confirmAccountNumber: account.confirmAccountNumber.trim(),
                    ifscCode: account.ifscCode.trim().toUpperCase(),
                    panNumber: String(account.panNumber ?? "")
                      .replace(/[^a-zA-Z0-9]/g, "")
                      .toUpperCase()
                      .trim(),
                    isPrimary: index === 0,
                  }))
                );
                for (let i = 1; i <= 9; i++) {
                  setDocument(`pan_${i}`, bankAccounts[i - 1]?.panDocument ?? null);
                }
                router.replace({
                  pathname: "/Supplier/supplier-success",
                  params: {
                    ...params,
                    verificationToken: Array.isArray(params.verificationToken)
                      ? params.verificationToken[0] || ""
                      : String(params.verificationToken || ""),
                    paymentMethods: paymentMethods.join(", "),
                  },
                });
              }}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DARK,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 20,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
  },

  backArrow: {
    color: WHITE,
    fontSize: 30,
    marginTop: -3,
  },

  headerText: {
    marginLeft: 14,
  },

  title: {
    fontSize: 24,
    fontWeight: "800",
    color: WHITE,
  },

  subtitle: {
    color: MUTED,
    fontSize: 12,
    marginTop: 4,
  },

  stepContainer: {
    flexDirection: "row",
    gap: 7,
    marginTop: 5,
  },

  stepLineActive: {
    flex: 1,
    height: 5,
    borderRadius: 10,
    backgroundColor: GREEN,
  },

  stepText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginTop: 12,
    marginBottom: 25,
  },

  bankSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    marginTop: 10,
    flex: 1,
  },

  addButton: {
    backgroundColor: "#123B30",
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginLeft: 8,
    marginBottom: 5,
  },

  addButtonText: {
    color: GREEN,
    fontSize: 13,
    fontWeight: "800",
  },

  accountTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  accountTitle: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "800",
  },

  removeAccountButton: {
    backgroundColor: "#3A2020",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  removeAccountText: {
    color: "#FF7C7C",
    fontSize: 12,
    fontWeight: "700",
  },

  sectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#123B30",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  iconText: {
    color: GREEN,
    fontSize: 22,
    fontWeight: "800",
  },

  sectionTitle: {
    color: WHITE,
    fontSize: 16,
    fontWeight: "700",
  },

  sectionSubtitle: {
    color: MUTED,
    fontSize: 11,
    marginTop: 4,
  },

  card: {
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 22,
  },

  inputGroup: {
    marginBottom: 16,
  },

  label: {
    color: "#D6E6E0",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },

  input: {
    height: 52,
    backgroundColor: DARK,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    paddingHorizontal: 14,
    color: WHITE,
    fontSize: 14,
  },

  inputWithStatus: {
    position: "relative",
    justifyContent: "center",
  },

  inputError: {
    borderColor: "#FF5555",
    borderWidth: 1.5,
    paddingRight: 42,
  },

  inputValid: {
    borderColor: GREEN,
    borderWidth: 1.5,
    paddingRight: 42,
  },

  inputValidIcon: {
    position: "absolute",
    right: 14,
    color: GREEN,
    fontSize: 19,
    fontWeight: "900",
  },

  inputErrorIcon: {
    position: "absolute",
    right: 16,
    color: "#FF5555",
    fontSize: 17,
    fontWeight: "900",
  },

  fieldErrorText: {
    color: "#FF6666",
    fontSize: 11,
    fontWeight: "600",
    marginTop:  8,
    marginBottom: 12,
  },

  fieldSuccessText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 6,
  },

  mismatchText: {
    color: "#FF5555",
    fontSize: 12,
    fontWeight: "600",
    marginTop: -10,
    marginBottom: 16,
  },

  matchText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "600",
    marginTop: -10,
    marginBottom: 16,
  },

  smallUploadBox: {
    minHeight: 100,
    backgroundColor: DARK,
    borderWidth: 1.5,
    borderColor: TEAL,
    borderStyle: "dashed",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  smallUploadContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  uploadIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#123B30",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  uploadIcon: {
    color: GREEN,
    fontSize: 24,
    fontWeight: "800",
  },

  uploadInfo: {
    flex: 1,
  },

  uploadTitle: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "700",
  },

  uploadSubtitle: {
    color: MUTED,
    fontSize: 11,
    marginTop: 4,
  },

  fileSizeText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 5,
  },

  uploadFormats: {
    color: "#78918A",
    fontSize: 10,
    marginTop: 5,
  },

  uploadedMark: {
    color: GREEN,
    fontSize: 18,
    fontWeight: "900",
    marginLeft: 8,
  },

  removeDocument: {
    alignSelf: "flex-start",
    paddingTop: 10,
  },

  removeText: {
    color: "#FF7C7C",
    fontSize: 12,
    fontWeight: "600",
  },

  paymentCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 18,
    padding: 12,
    marginBottom: 25,
  },

  paymentOption: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    marginVertical: 5,
    backgroundColor: DARK,
  },

  paymentOptionSelected: {
    borderColor: GREEN,
    backgroundColor: "#12372D",
  },

  paymentLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: MUTED,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxSelected: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },

  checkmark: {
    color: DARK,
    fontSize: 14,
    fontWeight: "900",
  },

  paymentText: {
    color: "#D6E6E0",
    fontSize: 14,
    fontWeight: "600",
  },

  paymentTextSelected: {
    color: GREEN,
  },

  paymentArrow: {
    color: MUTED,
    fontSize: 24,
  },

  submitButton: {
    height: 58,
    backgroundColor: GREEN,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
    shadowColor: GREEN,
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },

  submitText: {
    color: DARK,
    fontSize: 16,
    fontWeight: "900",
  },

  submitArrow: {
    color: DARK,
    fontSize: 23,
    fontWeight: "800",
    marginLeft: 12,
  },

  footerText: {
    color: MUTED,
    textAlign: "center",
    fontSize: 11,
    marginTop: 16,
  },

  // SUCCESS POPUP STYLES
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },

  successModal: {
    width: "100%",
    backgroundColor: CARD,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: GREEN,
    alignItems: "center",
  },

  modalSuccessCircle: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: "#103B2A",
    borderWidth: 2,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
    shadowColor: GREEN,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },

  modalCheck: {
    color: GREEN,
    fontSize: 48,
    fontWeight: "900",
  },

  modalTitle: {
    color: WHITE,
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 10,
  },

  modalSubtitle: {
    color: MUTED,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 22,
  },

  submissionSummary: {
    width: "100%",
    backgroundColor: DARK,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginBottom: 22,
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },

  summaryCheckCircle: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: "#123B30",
    borderWidth: 1,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  summaryCheck: {
    color: GREEN,
    fontSize: 16,
    fontWeight: "900",
  },

  summaryText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "700",
  },

  summaryDivider: {
    height: 1,
    backgroundColor: BORDER,
    marginLeft: 37,
  },

  modalButton: {
    width: "100%",
    height: 52,
    backgroundColor: GREEN,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },

  modalButtonText: {
    color: DARK,
    fontSize: 16,
    fontWeight: "900",
  },
});
