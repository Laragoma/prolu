export type PendingBankAccount = {
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  panNumber: string;
  isPrimary?: boolean;
};

// Keep sensitive bank inputs strictly in transient module memory—never URL params,
// AsyncStorage, or console logs. Cleared right after registration or cancellation.
let pendingBankAccounts: PendingBankAccount[] = [];

export function setPendingBankAccounts(accounts: PendingBankAccount[]): void {
  pendingBankAccounts = accounts.map((account, index) => ({
    bankName: String(account.bankName ?? ""),
    accountNumber: String(account.accountNumber ?? ""),
    confirmAccountNumber: String(account.confirmAccountNumber ?? ""),
    ifscCode: String(account.ifscCode ?? ""),
    panNumber: String(account.panNumber ?? ""),
    isPrimary: account.isPrimary ?? index === 0,
  }));
}

export function getPendingBankAccounts(): PendingBankAccount[] {
  return pendingBankAccounts.map((account) => ({ ...account }));
}

export function hasPendingBankAccounts(): boolean {
  return pendingBankAccounts.length > 0;
}

export function clearPendingBankAccounts(): void {
  pendingBankAccounts = [];
}
