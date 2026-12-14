
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {styles} from "./SavedAddresses.styles";

import { getStoredAuthSession } from "../../services/api/auth";
import {
  SavedAddress,
  listMySavedAddresses,
  createSavedAddress,
  updateSavedAddress,
  deleteSavedAddress,
  setDefaultSavedAddress,
} from "../../services/api/evUsers";

const COLORS = {
  background: "#0A0F0D",
  backgroundLight: "#121815",
  card: "rgba(20, 30, 26, 0.75)",
  green: "#00FF88",
  greenDark: "#00E676",
  white: "#FFFFFF",
  muted: "#B0BEC5",
  border: "#00A85A",
  input: "#101A15",
};

export default function SavedAddressesScreen() {
  const router = useRouter();

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [makeDefault, setMakeDefault] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyAddressId, setBusyAddressId] = useState<number | null>(null);

  const isMountedRef = useRef(true);
  const activeSessionRef = useRef<{ userId: number; accessToken: string } | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const resetForm = useCallback(() => {
    setName("");
    setPhone("");
    setAddress("");
    setCity("");
    setPincode("");
    setMakeDefault(false);
    setEditingId(null);
    setShowForm(false);
  }, []);

  const clearAccountAddressState = useCallback(
    (errorMessage: string | null = null) => {
      activeSessionRef.current = null;
      setAddresses([]);
      resetForm();
      setLoadError(errorMessage);
      setLoading(false);
    },
    [resetForm]
  );

  const loadAddresses = useCallback(
    async (options: { silent?: boolean } = {}) => {
      const seq = ++requestSeqRef.current;
      const session = await getStoredAuthSession();
      if (!isMountedRef.current || seq !== requestSeqRef.current) {
        return;
      }

      if (!session) {
        clearAccountAddressState("Your session has expired. Please log in again.");
        return;
      }

      if (
        activeSessionRef.current &&
        (activeSessionRef.current.userId !== session.user.id ||
          activeSessionRef.current.accessToken !== session.accessToken)
      ) {
        setAddresses([]);
        resetForm();
        setLoadError(null);
      }
      activeSessionRef.current = {
        userId: session.user.id,
        accessToken: session.accessToken,
      };

      if (!options.silent) {
        setLoading(true);
      }
      setLoadError(null);

      try {
        const data = await listMySavedAddresses();
        const latestSession = await getStoredAuthSession();
        if (
          !isMountedRef.current ||
          seq !== requestSeqRef.current ||
          !latestSession ||
          latestSession.user.id !== session.user.id ||
          latestSession.accessToken !== session.accessToken
        ) {
          return;
        }
        setAddresses(data);
        setLoadError(null);
      } catch (err: any) {
        const latestSession = await getStoredAuthSession();
        if (!isMountedRef.current || seq !== requestSeqRef.current) {
          return;
        }
        if (
          latestSession &&
          (latestSession.user.id !== session.user.id ||
            latestSession.accessToken !== session.accessToken)
        ) {
          return;
        }
        if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
          clearAccountAddressState(
            err?.message || "Your session has expired. Please log in again."
          );
          return;
        }
        setLoadError(
          err?.message || "Unable to load your saved addresses. Please try again."
        );
      } finally {
        if (isMountedRef.current && seq === requestSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [clearAccountAddressState, resetForm]
  );

  useFocusEffect(
    useCallback(() => {
      loadAddresses();
      return () => {
        requestSeqRef.current += 1;
      };
    }, [loadAddresses])
  );

  const openAddForm = () => {
    resetForm();
    setMakeDefault(addresses.length === 0);
    setShowForm(true);
  };

  const openEditForm = (item: SavedAddress) => {
    setName(item.name);
    setPhone(item.phone);
    setAddress(item.address);
    setCity(item.city);
    setPincode(item.pincode);
    setMakeDefault(item.isDefault);
    setEditingId(item.id);
    setShowForm(true);
  };
const handleBack = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/Users/Shop/profile" as any);
  }
};
  const handleSave = async () => {
  if (
    !name.trim() ||
    !phone.trim() ||
    !address.trim() ||
    !city.trim() ||
    !pincode.trim()
  ) {
    Alert.alert("Missing Details", "Please complete all address fields.");
    return;
  }

  if (!/^[6-9]\d{9}$/.test(phone.trim())) {
    Alert.alert("Invalid Phone", "Enter a valid 10-digit mobile number.");
    return;
  }

  if (!/^\d{6}$/.test(pincode.trim())) {
    Alert.alert("Invalid PIN Code", "Enter a valid 6-digit PIN code.");
    return;
  }

  if (saving || busyAddressId !== null) return;

  const sessionBeforeRequest = await getStoredAuthSession();
  if (!sessionBeforeRequest) {
    clearAccountAddressState("Your session has expired. Please log in again.");
    Alert.alert("Session Expired", "Please log in again.");
    return;
  }

  setSaving(true);
  const wasEditing = editingId !== null;
  const targetEditId = editingId;

  try {
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      isDefault: makeDefault || addresses.length === 0,
    };

    if (targetEditId !== null) {
      await updateSavedAddress(targetEditId, payload);
    } else {
      await createSavedAddress(payload);
    }

    const latestSession = await getStoredAuthSession();
    if (
      !isMountedRef.current ||
      !latestSession ||
      latestSession.user.id !== sessionBeforeRequest.user.id ||
      latestSession.accessToken !== sessionBeforeRequest.accessToken
    ) {
      return;
    }

    await loadAddresses({ silent: true });
    if (!isMountedRef.current) {
      return;
    }

    resetForm();

    Alert.alert(
      "Success",
      wasEditing
        ? "Address updated successfully."
        : "Address saved successfully."
    );

  } catch (error: any) {
    const latestSession = await getStoredAuthSession();
    if (
      latestSession &&
      (latestSession.user.id !== sessionBeforeRequest.user.id ||
        latestSession.accessToken !== sessionBeforeRequest.accessToken)
    ) {
      return;
    }
    if (error && typeof error === "object" && (error.status === 401 || error.status === 403)) {
      clearAccountAddressState(
        error?.message || "Your session has expired. Please log in again."
      );
    }
    Alert.alert(
      "Save Failed",
      error?.message || "Unable to save your address. Please try again."
    );
  } finally {
    if (isMountedRef.current) {
      setSaving(false);
    }
  }
};
  const handleDelete = (id: number) => {
    if (saving || busyAddressId !== null) return;
    Alert.alert(
      "Delete Address",
      "Are you sure you want to delete this address?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (saving || busyAddressId !== null) return;
            const sessionBeforeRequest = await getStoredAuthSession();
            if (!sessionBeforeRequest) {
              clearAccountAddressState("Your session has expired. Please log in again.");
              Alert.alert("Session Expired", "Please log in again.");
              return;
            }
            setBusyAddressId(id);
            try {
              await deleteSavedAddress(id);
              const latestSession = await getStoredAuthSession();
              if (
                !isMountedRef.current ||
                !latestSession ||
                latestSession.user.id !== sessionBeforeRequest.user.id ||
                latestSession.accessToken !== sessionBeforeRequest.accessToken
              ) {
                return;
              }
              await loadAddresses({ silent: true });
              if (editingId === id) {
                resetForm();
              }
            } catch (error: any) {
              const latestSession = await getStoredAuthSession();
              if (
                latestSession &&
                (latestSession.user.id !== sessionBeforeRequest.user.id ||
                  latestSession.accessToken !== sessionBeforeRequest.accessToken)
              ) {
                return;
              }
              if (error && typeof error === "object" && (error.status === 401 || error.status === 403)) {
                clearAccountAddressState(
                  error?.message || "Your session has expired. Please log in again."
                );
              }
              Alert.alert("Error", error?.message || "Unable to delete this address.");
            } finally {
              if (isMountedRef.current) {
                setBusyAddressId(null);
              }
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (id: number) => {
    if (saving || busyAddressId !== null) return;
    const sessionBeforeRequest = await getStoredAuthSession();
    if (!sessionBeforeRequest) {
      clearAccountAddressState("Your session has expired. Please log in again.");
      Alert.alert("Session Expired", "Please log in again.");
      return;
    }
    setBusyAddressId(id);
    try {
      await setDefaultSavedAddress(id);
      const latestSession = await getStoredAuthSession();
      if (
        !isMountedRef.current ||
        !latestSession ||
        latestSession.user.id !== sessionBeforeRequest.user.id ||
        latestSession.accessToken !== sessionBeforeRequest.accessToken
      ) {
        return;
      }
      await loadAddresses({ silent: true });
    } catch (error: any) {
      const latestSession = await getStoredAuthSession();
      if (
        latestSession &&
        (latestSession.user.id !== sessionBeforeRequest.user.id ||
          latestSession.accessToken !== sessionBeforeRequest.accessToken)
      ) {
        return;
      }
      if (error && typeof error === "object" && (error.status === 401 || error.status === 403)) {
        clearAccountAddressState(
          error?.message || "Your session has expired. Please log in again."
        );
      }
      Alert.alert("Error", error?.message || "Unable to update default address.");
    } finally {
      if (isMountedRef.current) {
        setBusyAddressId(null);
      }
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    placeholder: string,
    options: {
      keyboardType?: "default" | "phone-pad" | "number-pad";
      maxLength?: number;
      multiline?: boolean;
    } = {}
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          options.multiline && styles.multilineInput,
        ]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={options.keyboardType || "default"}
        maxLength={options.maxLength}
        multiline={options.multiline}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.headerButton}
          onPress={handleBack}
          hitSlop={10}
        >
          <Ionicons name="arrow-back" size={23} color={COLORS.white} />
        </Pressable>

        <Text style={styles.headerTitle}>Saved Addresses</Text>

        <Pressable
          style={styles.headerButton}
          onPress={openAddForm}
          hitSlop={10}
        >
          <Ionicons name="add" size={26} color={COLORS.green} />
        </Pressable>
      </View>

      <Text style={styles.subtitle}>
        Manage your delivery locations
      </Text>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {showForm && (
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <Text style={styles.formTitle}>
                  {editingId ? "Edit Address" : "Add New Address"}
                </Text>

                <Pressable onPress={resetForm}>
                  <Ionicons name="close" size={24} color={COLORS.muted} />
                </Pressable>
              </View>

              {renderInput("Full Name", name, setName, "Enter full name")}

              {renderInput(
                "Mobile Number",
                phone,
                setPhone,
                "10-digit mobile number",
                { keyboardType: "phone-pad", maxLength: 10 }
              )}

              {renderInput(
                "Delivery Address",
                address,
                setAddress,
                "House number, street, area",
                { multiline: true }
              )}

              {renderInput("City", city, setCity, "Enter city")}

              {renderInput(
                "PIN Code",
                pincode,
                setPincode,
                "6-digit PIN code",
                { keyboardType: "number-pad", maxLength: 6 }
              )}

              <Pressable
                style={styles.defaultToggle}
                onPress={() => setMakeDefault(!makeDefault)}
              >
                <Ionicons
                  name={makeDefault ? "checkbox" : "square-outline"}
                  size={22}
                  color={COLORS.green}
                />
                <Text style={styles.defaultToggleText}>
                  Set as default address
                </Text>
              </Pressable>

              <Pressable
  style={[
    styles.saveButton,
    saving && { opacity: 0.6 },
  ]}
  onPress={handleSave}
  disabled={saving}
>
  <Text style={styles.saveButtonText}>
    {saving
      ? "Saving..."
      : editingId
      ? "Update Address"
      : "Save Address"}
  </Text>
</Pressable>
            </View>
          )}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Addresses</Text>
            <Text style={styles.countText}>
              {addresses.length} saved
            </Text>
          </View>

          {loading && addresses.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <ActivityIndicator size="small" color={COLORS.green} />
              </View>

              <Text style={styles.emptyTitle}>Loading addresses...</Text>

              <Text style={styles.emptyText}>
                Fetching your saved delivery locations.
              </Text>
            </View>
          ) : loadError && addresses.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="alert-circle-outline"
                  size={34}
                  color="#FF7777"
                />
              </View>

              <Text style={styles.emptyTitle}>Unable to load addresses</Text>

              <Text style={styles.emptyText}>{loadError}</Text>

              <Pressable
                style={styles.addButton}
                onPress={() => loadAddresses()}
              >
                <Ionicons name="refresh" size={18} color="#06120C" />
                <Text style={styles.addButtonText}>Retry</Text>
              </Pressable>
            </View>
          ) : addresses.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="location-outline"
                  size={34}
                  color={COLORS.green}
                />
              </View>

              <Text style={styles.emptyTitle}>No addresses saved</Text>

              <Text style={styles.emptyText}>
                Add your delivery address to make future checkouts faster.
              </Text>

              {/* <Pressable style={styles.addButton} onPress={openAddForm}>
                <Ionicons name="add" size={20} color="#06120C" />
                <Text style={styles.addButtonText}>Add Address</Text>
              </Pressable> */}
            </View>
          ) : (
            addresses.map((item) => (
              <View key={String(item.id)} style={styles.addressCard}>
                <View style={styles.cardTop}>
                  <View style={styles.locationIcon}>
                    <Ionicons
                      name="location"
                      size={22}
                      color={COLORS.green}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.personName}>{item.name}</Text>
                    <Text style={styles.phone}>{item.phone}</Text>
                  </View>

                  {item.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.addressText}>
                  {item.address}
                </Text>

                <Text style={styles.addressText}>
                  {item.city} - {item.pincode}
                </Text>

                <View style={styles.cardDivider} />

                <View style={styles.cardActions}>
                  {!item.isDefault ? (
                    <Pressable
                      style={[
                        styles.actionButton,
                        busyAddressId === item.id && { opacity: 0.5 },
                      ]}
                      onPress={() => handleSetDefault(item.id)}
                      disabled={saving || busyAddressId !== null}
                    >
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={17}
                        color={COLORS.green}
                      />
                      <Text style={styles.actionText}>
                        {busyAddressId === item.id ? "Updating..." : "Set Default"}
                      </Text>
                    </Pressable>
                  ) : (
                    <View style={styles.actionButton}>
                      <Ionicons
                        name="checkmark-circle"
                        size={17}
                        color={COLORS.green}
                      />
                      <Text style={styles.actionText}>Default Address</Text>
                    </View>
                  )}

                  <View style={styles.rightActions}>
                    <Pressable
                      style={[
                        styles.iconAction,
                        (saving || busyAddressId !== null) && { opacity: 0.5 },
                      ]}
                      onPress={() => openEditForm(item)}
                      disabled={saving || busyAddressId !== null}
                      hitSlop={8}
                    >
                      <Ionicons
                        name="create-outline"
                        size={19}
                        color={COLORS.white}
                      />
                    </Pressable>

                    <Pressable
                      style={[
                        styles.iconAction,
                        (saving || busyAddressId !== null) && { opacity: 0.5 },
                      ]}
                      onPress={() => handleDelete(item.id)}
                      disabled={saving || busyAddressId !== null}
                      hitSlop={8}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={19}
                        color="#FF7777"
                      />
                    </Pressable>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
