import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./StationScreen.styles";

type FormProps = {
  form: any;
  page: "add" | "edit" | string;
  isTablet?: boolean;
  error: string;
  onBack: () => void;
  onUpdateForm: (key: string, value: string) => void;
  onSave: () => void;
  saving?: boolean;
};

const GREEN = "#55B96B";

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  multiline = false,
  editable = true,
}: any) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={String(value ?? "")}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#91A398"
        keyboardType={keyboardType}
        multiline={multiline}
        editable={editable}
        style={[
          styles.fieldInput,
          multiline && styles.fieldMultiline,
          !editable && styles.fieldDisabled,
        ]}
      />
    </View>
  );
}

function ChoiceField({ label, value, options, onChange }: any) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.formGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TouchableOpacity style={styles.choiceField} onPress={() => setVisible(true)} activeOpacity={0.8}>
        <Text style={styles.choiceValue}>{value}</Text>
        <Ionicons name="chevron-down" size={18} color={GREEN} />
      </TouchableOpacity>
      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setVisible(false)}>
          <Pressable style={styles.choiceSheet} onPress={() => undefined}>
            <Text style={styles.filterTitle}>{label}</Text>
            <ScrollView>
              {options.map((option: string) => (
                <TouchableOpacity key={option} style={styles.filterOption} onPress={() => { onChange(option); setVisible(false); }}>
                  <Text style={styles.filterOptionText}>{option}</Text>
                  {value === option && <Ionicons name="checkmark-circle" size={20} color={GREEN} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

export default function AddStationScreen({
  form,
  page,
  error,
  onBack,
  onUpdateForm,
  onSave,
  saving = false,
}: FormProps) {
  return (
    <View style={styles.formScreen}>
      <TouchableOpacity style={styles.backLink} onPress={onBack}>
        <Ionicons name="arrow-back" size={20} color="#286B3B" />
        <Text style={styles.backLinkText}>Back to stations</Text>
      </TouchableOpacity>

      <Text style={styles.pageTitle}>{page === "edit" ? "Edit station" : "Add a station"}</Text>
      <Text style={styles.pageSubtitle}>Enter the location and charging details below.</Text>

      <View style={styles.formCard}>
        <Text style={styles.formSectionTitle}>Station information</Text>
        <Field label="Station name *" value={form.name} onChangeText={(v: string) => onUpdateForm("name", v)} placeholder="e.g. Green Energy Hub" />
        <Field label="Supplier ID" value={form.supplier} editable={false} placeholder="Provided by your account" />
        <Field label="Full address *" value={form.location} onChangeText={(v: string) => onUpdateForm("location", v)} placeholder="Street, area, city" multiline />
        <Field label="Contact number *" value={form.contact} onChangeText={(v: string) => onUpdateForm("contact", v)} placeholder="Enter contact number" keyboardType="phone-pad" />

        <Text style={[styles.formSectionTitle, { marginTop: 12 }]}>Charging configuration</Text>
        <ChoiceField label="Charger type *" value={form.type} options={["AC", "DC"]} onChange={(v: string) => onUpdateForm("type", v)} />
        <Field label="Charging capacity (kW) *" value={form.capacity} onChangeText={(v: string) => onUpdateForm("capacity", v)} placeholder="e.g. 60" keyboardType="decimal-pad" />
        <View style={styles.fieldPair}>
          <View style={{ flex: 1 }}>
            <Field label="Total chargers *" value={form.total} onChangeText={(v: string) => onUpdateForm("total", v)} placeholder="e.g. 8" keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Available *" value={form.available} onChangeText={(v: string) => onUpdateForm("available", v)} placeholder="e.g. 6" keyboardType="number-pad" />
          </View>
        </View>
        <Field label="Price per kWh (₹) *" value={form.price} onChangeText={(v: string) => onUpdateForm("price", v)} placeholder="e.g. 12.50" keyboardType="decimal-pad" />

        <Text style={[styles.formSectionTitle, { marginTop: 12 }]}>Operations</Text>
        <ChoiceField label="Operating hours" value={form.hours} options={["24/7", "6 AM - 10 PM", "8 AM - 8 PM"]} onChange={(v: string) => onUpdateForm("hours", v)} />
        <ChoiceField label="Station status" value={form.status} options={["Active", "Inactive", "Maintenance"]} onChange={(v: string) => onUpdateForm("status", v)} />

        <Text style={styles.formSectionTitle}>Optional map coordinates</Text>
        <View style={styles.fieldPair}>
          <View style={{ flex: 1 }}>
            <Field label="Latitude" value={form.latitude} onChangeText={(v: string) => onUpdateForm("latitude", v)} placeholder="e.g. 17.3850" keyboardType="decimal-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Longitude" value={form.longitude} onChangeText={(v: string) => onUpdateForm("longitude", v)} placeholder="e.g. 78.4867" keyboardType="decimal-pad" />
          </View>
        </View>

        {!!error && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={19} color="#B54747" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.formButtons}>
          <TouchableOpacity style={styles.secondaryButton} onPress={onBack} disabled={saving}>
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.primaryButton, saving && { opacity: 0.65 }]} onPress={onSave} disabled={saving}>
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <Ionicons name="checkmark" size={19} color="#FFFFFF" />}
            <Text style={styles.primaryButtonText}>{saving ? "Saving..." : page === "edit" ? "Update station" : "Save station"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
