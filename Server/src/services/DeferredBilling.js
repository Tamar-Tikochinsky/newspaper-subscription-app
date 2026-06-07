// Deferred billing support has been removed.
// This file is kept only for compatibility and no longer contains active edition or billing schedule logic.

export const allocateSlot = async () => {
  throw new Error("Deferred edition billing is disabled.");
};

export const createBillingEntryForPurchase = async () => {
  throw new Error("Deferred edition billing is disabled.");
};

export const processPendingCharges = async () => {
  throw new Error("Deferred edition billing is disabled.");
};

export const getEditionBillingStatus = async () => {
  throw new Error("Deferred edition billing is disabled.");
};

export const cancelUserCharges = async () => {
  throw new Error("Deferred edition billing is disabled.");
};

