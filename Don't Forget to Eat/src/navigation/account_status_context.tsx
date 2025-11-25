import React, { createContext, useContext } from 'react';

export interface AccountStatusValue {
  needsSignup: boolean;
  checking: boolean;
  recheck: () => Promise<void>;
}

export const AccountStatusContext = createContext<AccountStatusValue | undefined>(undefined);

export function useAccountStatus(): AccountStatusValue {
  const ctx = useContext(AccountStatusContext);
  if (!ctx) throw new Error('useAccountStatus must be used within AccountStatusContext provider');
  return ctx;
}
