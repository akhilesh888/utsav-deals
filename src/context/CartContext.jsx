import { createContext, useContext, useState, useEffect, useRef } from "react";
const CartContext = createContext();
import apiClient from "../services/api/apiClient.js";

let cartToken = sessionStorage.getItem("utsavdeals-cart-token");

async function wooCartRequest(endpoint, options = {}) {
  const result = await apiClient(endpoint, {
    ...options,
    returnResponse: true,
    headers: {
      ...(options.headers || {}),
      ...(cartToken ? { "Cart-Token": cartToken } : {}),
    },
  });

  const newToken = result.headers.get("Cart-Token");
  console.log("Token received inside helper:", newToken);
  if (newToken) {
    cartToken = newToken;
    sessionStorage.setItem("utsavdeals-cart-token", newToken);
  }

  console.log(
    "Token saved:",
    sessionStorage.getItem("utsavdeals-cart-token") ? "YES" : "NO",
  );
  return result.data;
}

function mapWooCartItem(item) {
  const currencyUnit = 10 ** (item.prices?.currency_minor_unit ?? 2);

  return {
    id: item.id,
    name: item.name,
    price: Number(item.prices?.price || 0) / currencyUnit,
    originalPrice: Number(item.prices?.regular_price || 0) / currencyUnit,
    image: item.images?.[0]?.thumbnail || item.images?.[0]?.src || "",
    quantity: item.quantity,
    inStock: true,
    sku: item.sku,
    cartKey: item.key,
    maxQuantity: item.quantity_limits?.maximum ?? null,
  };
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("utsavdeals-cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const [lastAddedProduct, setLastAddedProduct] = useState(null);
  const [apiError, setApiError] = useState(null);
  const quantityRequests = useRef({});

  useEffect(() => {
    async function loadWooCart() {
      try {
        const wooCart = await wooCartRequest("/cart");

        const mappedItems = wooCart.items.map(mapWooCartItem);

        setCartItems(mappedItems);

        console.log("React Cart Items:", mappedItems);
      } catch (error) {
        console.error("Quantity update failed:", error.message);
        setApiError({
          message: "Unable to update product quantity. Please try again.",
          statusCode: error.statusCode || null,
        });
      }
    }

    loadWooCart();
  }, []);

  useEffect(() => {
    localStorage.setItem("utsavdeals-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  async function addToCart(product, quantity = 1, options = {}) {
    if (
      !product ||
      product.id == null ||
      !product.name ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      Number(product.price) < 0 ||
      !product.inStock
    ) {
      return false;
    }

    try {
      const wooCart = await wooCartRequest("/cart/add-item", {
        method: "POST",
        body: {
          id: Number(product.id),
          quantity,
          ...(product.variationId
            ? {
                variation: product.variationAttributes.map((attribute) => ({
                  attribute: attribute.name,
                  value: attribute.value,
                })),
              }
            : {}),
        },
      });

      // Update React cart using WooCommerce response
      const mappedItems = wooCart.items.map(mapWooCartItem);

      setCartItems(mappedItems);
      setLastAddedProduct(product);

      if (options.openMiniCart === false) {
        setIsMiniCartOpen(false);
      } else {
        setIsMiniCartOpen(true);
      }
      console.log("Product added to WooCommerce:", product.name);
      console.log("Updated cart:", mappedItems);
      return true;
    } catch (error) {
      console.error("Add to Cart failed:", error.message);

      setApiError({
        message:
          "Unable to add product to cart. Please check your internet/Database connection  and try again.",
        statusCode: error.statusCode || null,
      });

      return false;
    }
  }

  async function updateQuantity(productId, change) {
    const item = cartItems.find((item) => item.id === productId);

    if (!item || !item.inStock || !item.cartKey) return;

    const requestKey = item.cartKey;

    // Use the latest requested quantity if another click is already pending.
    const currentQuantity =
      quantityRequests.current[requestKey]?.quantity ?? item.quantity;

    const newQuantity = currentQuantity + change;

    if (newQuantity < 1) return;

    if (
      item.maxQuantity !== null &&
      item.maxQuantity !== undefined &&
      newQuantity > item.maxQuantity
    ) {
      return;
    }

    quantityRequests.current[requestKey] = {
      quantity: newQuantity,
    };

    // Update the displayed quantity immediately.
    setCartItems((previousItems) =>
      previousItems.map((cartItem) =>
        cartItem.cartKey === requestKey
          ? { ...cartItem, quantity: newQuantity }
          : cartItem,
      ),
    );

    try {
      const wooCart = await wooCartRequest("/cart/update-item", {
        method: "POST",
        body: {
          key: requestKey,
          quantity: newQuantity,
        },
      });

      // Apply WooCommerce's confirmed cart response.
      const mappedItems = wooCart.items.map(mapWooCartItem);

      setCartItems((previousItems) => {
        // Don't overwrite a newer click while this request was running.
        if (quantityRequests.current[requestKey]?.quantity !== newQuantity) {
          return previousItems;
        }

        return mappedItems;
      });
    } catch (error) {
      console.error("Quantity update failed:", error.message);

      // Restore the server-confirmed cart if the latest request fails.
      if (quantityRequests.current[requestKey]?.quantity === newQuantity) {
        try {
          const wooCart = await wooCartRequest("/cart");

          setCartItems(wooCart.items.map(mapWooCartItem));
        } catch (refreshError) {
          console.error("Cart refresh failed:", refreshError.message);
          setApiError({
            message: "Unable to update product quantity. Please try again.",
            statusCode: refreshError.statusCode || null,
          });
        }
      }
    } finally {
      if (quantityRequests.current[requestKey]?.quantity === newQuantity) {
        delete quantityRequests.current[requestKey];
      }
    }
  }

  function increaseQuantity(productId) {
    return updateQuantity(productId, 1);
  }

  function decreaseQuantity(productId) {
    return updateQuantity(productId, -1);
  }

  async function removeFromCart(productId, variationId = null) {
    const item = cartItems.find(
      (item) =>
        item.id === productId && (item.variationId ?? null) === variationId,
    );

    if (!item || !item.cartKey) return;

    try {
      const wooCart = await wooCartRequest("/cart/remove-item", {
        method: "POST",
        body: {
          key: item.cartKey,
        },
      });

      const mappedItems = wooCart.items.map(mapWooCartItem);
      setCartItems(mappedItems);

      console.log("Product removed from WooCommerce:", item.name);
      console.log("Updated cart:", mappedItems);
    } catch (error) {
      console.error("Remove from Cart failed:", error.message);
      setApiError({
        message: "Unable to remove product from cart. Please try again.",
        statusCode: error.statusCode || null,
      });
    }
  }

  function closeMiniCart() {
    setIsMiniCartOpen(false);
  }

  async function placeWooOrder(checkoutData) {
    const order = await wooCartRequest("/checkout", {
      method: "POST",
      body: checkoutData,
    });

    // Clear React cart only after WooCommerce confirms order creation
    if (!order?.order_id) {
      throw new Error("WooCommerce did not return a valid order ID.");
    }

    setCartItems([]);
    setLastAddedProduct(null);
    setIsMiniCartOpen(false);

    return order;
  }

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        placeWooOrder,
        setCartItems,
        apiError,
        setApiError,
        isMiniCartOpen,
        lastAddedProduct,
        closeMiniCart,
        setIsMiniCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
export function useCart() {
  return useContext(CartContext);
}
