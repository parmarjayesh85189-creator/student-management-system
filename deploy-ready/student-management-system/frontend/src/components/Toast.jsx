import { createContext, useContext, useState } from "react";

const ToastContext = createContext();
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && <div className={"toast " + toast.type}>{toast.msg}</div>}
    </ToastContext.Provider>
  );
}
