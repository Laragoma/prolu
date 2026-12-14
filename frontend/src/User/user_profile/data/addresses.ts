
import AsyncStorage from "@react-native-async-storage/async-storage";

export type SavedAddress = {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  isDefault: boolean;
};

const ADDRESS_KEY = "@ev_connect_saved_addresses";

export async function getAddresses(): Promise<SavedAddress[]> {
  try {
    const data = await AsyncStorage.getItem(ADDRESS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.log("Error loading addresses:", error);
    return [];
  }
}

export async function saveAddresses(
  addresses: SavedAddress[]
): Promise<void> {
  await AsyncStorage.setItem(ADDRESS_KEY, JSON.stringify(addresses));
}

export async function addAddress(
  address: SavedAddress
): Promise<void> {
  const addresses = await getAddresses();

  let updated = [...addresses];

  if (address.isDefault || updated.length === 0) {
    updated = updated.map((item) => ({
      ...item,
      isDefault: false,
    }));
    address.isDefault = true;
  }

  updated.push(address);
  await saveAddresses(updated);
}

export async function updateAddress(
  updatedAddress: SavedAddress
): Promise<void> {
  let addresses = await getAddresses();

  if (updatedAddress.isDefault) {
    addresses = addresses.map((item) => ({
      ...item,
      isDefault: false,
    }));
  }

  addresses = addresses.map((item) =>
    item.id === updatedAddress.id ? updatedAddress : item
  );

  await saveAddresses(addresses);
}

export async function deleteAddress(id: string): Promise<void> {
  const addresses = await getAddresses();
  const updated = addresses.filter((item) => item.id !== id);

  if (updated.length > 0 && !updated.some((item) => item.isDefault)) {
    updated[0].isDefault = true;
  }

  await saveAddresses(updated);
}

export async function setDefaultAddress(id: string): Promise<void> {
  const addresses = await getAddresses();

  const updated = addresses.map((item) => ({
    ...item,
    isDefault: item.id === id,
  }));

  await saveAddresses(updated);
}
