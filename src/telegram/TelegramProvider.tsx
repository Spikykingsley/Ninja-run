import React, { createContext, useContext, useEffect, useMemo } from "react";
import { initTelegramMiniApp, getTelegramInitData, getTelegramUserUnsafe } from "./telegram";

type TelegramContextValue = {
  insideTelegram: boolean;
  initData: string;
  displayUser: ReturnType<typeof getTelegramUserUnsafe>;
};
const Context = createContext<TelegramContextValue>({
  insideTelegram: false, initData: "", displayUser: null
});

export function TelegramProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => { initTelegramMiniApp(); }, []);
  const value = useMemo(() => ({
    insideTelegram: Boolean(getTelegramInitData()),
    initData: getTelegramInitData(),
    displayUser: getTelegramUserUnsafe()
  }), []);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useTelegram = () => useContext(Context);
