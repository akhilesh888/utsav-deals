import { createContext, useContext, useEffect, useState } from "react";

import customerAuthApi from "../services/api/customerAuthApi.js";

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing customer session when the app starts.
  useEffect(() => {
    let mounted = true;

    async function verifyCustomer() {
      try {
        const customerData = await customerAuthApi.verify();

        if (mounted) {
          setCustomer(customerData);
        }
      } catch (error) {
        if (mounted) {
          setCustomer(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    verifyCustomer();

    return () => {
      mounted = false;
    };
  }, []);

  // Customer registration.
  const register = async (customerData) => {
    const response = await customerAuthApi.register(customerData);

    setCustomer(response.customer);

    // Verify native WordPress authentication and obtain a fresh REST nonce.
    await customerAuthApi.verifyNative();

    return response.customer;
  };

  // Customer login.
  const login = async (credentials) => {
    const response = await customerAuthApi.login(credentials);

    setCustomer(response.customer);

    // Refresh native WordPress authentication and REST nonce after login.
    await customerAuthApi.verifyNative();

    return response.customer;
  };

  // Customer logout.
  const logout = async () => {
    await customerAuthApi.logout();

    setCustomer(null);
  };
  // Refresh customer details after a successful order.
  const refreshCustomer = async () => {
    const customerData = await customerAuthApi.verify();

    setCustomer(customerData);

    return customerData;
  };
  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        loading,
        register,
        login,
        logout,
        refreshCustomer,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const context = useContext(CustomerAuthContext);

  if (!context) {
    throw new Error(
      "useCustomerAuth must be used inside CustomerAuthProvider.",
    );
  }

  return context;
}
