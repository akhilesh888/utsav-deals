import { useState } from "react";

function CartCounter({ addToCart }) {
  const [quantity, setQuantity] = useState(0);

  return (
    <div>
      <p>Cart quantity: {quantity}</p>

      <button onClick={addToCart}>Add one</button>
    </div>
  );
}
export default CartCounter;
