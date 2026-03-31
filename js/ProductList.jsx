import { useState } from "react";
import "./ProductList.css";

export const PRODUCTS = [
  {
    productId: "1",
    name: "Apple AirPods Pro (2nd Generation)",
    price: { currency: "USD", amount: 249.99 },
    availableQuantity: 7,
    maxOrderQuantity: 5,
  },
  {
    productId: "2",
    name: "Sony WH-1000XM5 Headphones",
    price: { currency: "USD", amount: 349.99 },
    availableQuantity: 3,
    maxOrderQuantity: 2,
  },
  {
    productId: "3",
    name: "Samsung Galaxy Buds2 Pro",
    price: { currency: "USD", amount: 149.99 },
    availableQuantity: 10,
    maxOrderQuantity: 4,
  },
  {
    productId: "4",
    name: "Bose QuietComfort 45",
    price: { currency: "USD", amount: 279.99 },
    availableQuantity: 2,
    maxOrderQuantity: 2,
  },
];

function getMaxQuantity(product) {
  return Math.min(product.maxOrderQuantity, product.availableQuantity);
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.currency,
  }).format(price.amount);
}

function ProductItem({ product, cartQuantity, onAdd, onIncrement, onDecrement }) {
  const maxQuantity = getMaxQuantity(product);
  const inCart = cartQuantity > 0;
  const atMax = cartQuantity >= maxQuantity;

  return (
    <div className={`product-card${inCart ? " in-cart" : ""}`}>
      <h3 className="product-name">{product.name}</h3>
      <p className="product-price">{formatPrice(product.price)}</p>
      <p className="product-availability">
        In stock: {product.availableQuantity} &mdash; Max order: {product.maxOrderQuantity}
      </p>

      {inCart ? (
        <div className="cart-controls">
          <button
            className="btn-qty"
            onClick={() => onDecrement(product.productId)}
            aria-label="Decrease quantity"
          >
            -
          </button>
          <span className="quantity-display">{cartQuantity}</span>
          <button
            className="btn-qty"
            onClick={() => onIncrement(product.productId, maxQuantity)}
            disabled={atMax}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      ) : (
        <button
          className="btn-add"
          onClick={() => onAdd(product.productId, maxQuantity)}
          disabled={maxQuantity === 0}
        >
          {maxQuantity === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      )}
    </div>
  );
}

export default function ProductList() {
  const [cart, setCart] = useState({});

  const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  function handleAdd(productId, maxQuantity) {
    if (maxQuantity === 0) return;
    setCart((prev) => ({ ...prev, [productId]: 1 }));
  }

  function handleIncrement(productId, maxQuantity) {
    setCart((prev) => {
      const current = prev[productId] ?? 0;
      if (current >= maxQuantity) return prev;
      return { ...prev, [productId]: current + 1 };
    });
  }

  function handleDecrement(productId) {
    setCart((prev) => {
      const current = prev[productId] ?? 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: current - 1 };
    });
  }

  return (
    <div className="product-list-container">
      <div className="cart-summary">
        Cart: <strong>{totalItems}</strong> {totalItems === 1 ? "item" : "items"}
      </div>

      <ul className="products-grid">
        {PRODUCTS.map((product) => (
          <li key={product.productId}>
            <ProductItem
              product={product}
              cartQuantity={cart[product.productId] ?? 0}
              onAdd={handleAdd}
              onIncrement={handleIncrement}
              onDecrement={handleDecrement}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
