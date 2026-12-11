function calculateCartTotals(cartItems = []) {
  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const deliveryCharge =
    subtotal >= 500 || subtotal === 0 ? 0 : 40;

  const grandTotal = subtotal + deliveryCharge;

  return {
    subtotal,
    deliveryCharge,
    grandTotal,
  };
}

export default calculateCartTotals;