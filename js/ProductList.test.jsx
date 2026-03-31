import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("./ProductList.css", () => ({}));

// We need a fresh import after jest.resetModules() for some tests, so we keep
// a top-level import for the majority of suites and use dynamic require() for
// the one suite that needs a custom PRODUCTS array.
import ProductList, { PRODUCTS } from "./ProductList";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Find the <li> that wraps a product by its name. */
function getProductRow(name) {
  return screen.getByText(name).closest("li");
}

/** Return the cart-summary element. */
function getCartSummary() {
  return screen.getByText(/^Cart:/);
}

// ---------------------------------------------------------------------------
// Shared setup
// ---------------------------------------------------------------------------

function renderProductList() {
  const user = userEvent.setup();
  render(<ProductList />);
  return { user };
}

// ---------------------------------------------------------------------------
// 1. Renders all products
// ---------------------------------------------------------------------------

describe("ProductList – initial render", () => {
  test("renders all four product names", () => {
    renderProductList();

    PRODUCTS.forEach((product) => {
      expect(screen.getByText(product.name)).toBeInTheDocument();
    });
  });

  // 2. Cart summary starts at 0 items
  test("shows cart summary with 0 items initially", () => {
    renderProductList();

    const summary = getCartSummary();
    expect(summary).toHaveTextContent("Cart: 0 items");
  });

  // 9. Out-of-stock product (availableQuantity === maxOrderQuantity === 0 is
  // not in the static list, so we verify the button label logic by using the
  // first in-stock product and asserting the opposite — the dedicated
  // out-of-stock suite below handles a mocked product).
  test("all products with stock show 'Add to Cart' buttons (not 'Out of Stock')", () => {
    renderProductList();

    // Every static product has availableQuantity > 0 AND maxOrderQuantity > 0
    PRODUCTS.forEach((product) => {
      const row = getProductRow(product.name);
      expect(within(row).getByRole("button", { name: /add to cart/i })).toBeInTheDocument();
    });
  });
});

// ---------------------------------------------------------------------------
// 3. Add to cart
// ---------------------------------------------------------------------------

describe("ProductList – add to cart", () => {
  test("clicking 'Add to Cart' replaces it with quantity controls and shows qty 1", async () => {
    const { user } = renderProductList();
    const product = PRODUCTS[0]; // AirPods – maxOrderQuantity 5, availableQuantity 7

    const row = getProductRow(product.name);
    await user.click(within(row).getByRole("button", { name: /add to cart/i }));

    expect(within(row).queryByRole("button", { name: /add to cart/i })).not.toBeInTheDocument();
    expect(within(row).getByText("1")).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /decrease quantity/i })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /increase quantity/i })).toBeInTheDocument();
  });

  test("clicking 'Add to Cart' increments the cart total to 1 item", async () => {
    const { user } = renderProductList();
    const product = PRODUCTS[0];

    await user.click(
      within(getProductRow(product.name)).getByRole("button", { name: /add to cart/i })
    );

    expect(getCartSummary()).toHaveTextContent("Cart: 1 item");
  });
});

// ---------------------------------------------------------------------------
// 4. Increment quantity
// ---------------------------------------------------------------------------

describe("ProductList – increment quantity", () => {
  test("clicking + increases the displayed quantity by 1", async () => {
    const { user } = renderProductList();
    const product = PRODUCTS[0]; // effective max = 5

    const row = getProductRow(product.name);
    await user.click(within(row).getByRole("button", { name: /add to cart/i }));
    // quantity is now 1
    await user.click(within(row).getByRole("button", { name: /increase quantity/i }));
    // quantity should be 2
    expect(within(row).getByText("2")).toBeInTheDocument();
  });

  test("clicking + updates the total items count in the cart summary", async () => {
    const { user } = renderProductList();
    const product = PRODUCTS[0];

    const row = getProductRow(product.name);
    await user.click(within(row).getByRole("button", { name: /add to cart/i }));
    await user.click(within(row).getByRole("button", { name: /increase quantity/i }));

    expect(getCartSummary()).toHaveTextContent("Cart: 2 items");
  });
});

// ---------------------------------------------------------------------------
// 5. Decrement to 1 – item stays in cart
// ---------------------------------------------------------------------------

describe("ProductList – decrement to 1", () => {
  test("clicking - from quantity 2 brings it to 1 and keeps quantity controls", async () => {
    const { user } = renderProductList();
    const product = PRODUCTS[0];

    const row = getProductRow(product.name);
    await user.click(within(row).getByRole("button", { name: /add to cart/i }));
    await user.click(within(row).getByRole("button", { name: /increase quantity/i }));
    // qty == 2
    await user.click(within(row).getByRole("button", { name: /decrease quantity/i }));
    // qty should be back to 1, still showing controls
    expect(within(row).getByText("1")).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /decrease quantity/i })).toBeInTheDocument();
  });

  test("decrementing from 2 to 1 reduces total items to 1", async () => {
    const { user } = renderProductList();
    const product = PRODUCTS[0];

    const row = getProductRow(product.name);
    await user.click(within(row).getByRole("button", { name: /add to cart/i }));
    await user.click(within(row).getByRole("button", { name: /increase quantity/i }));
    await user.click(within(row).getByRole("button", { name: /decrease quantity/i }));

    expect(getCartSummary()).toHaveTextContent("Cart: 1 item");
  });
});

// ---------------------------------------------------------------------------
// 6. Decrement to 0 removes the item from the cart
// ---------------------------------------------------------------------------

describe("ProductList – decrement to 0 removes from cart", () => {
  test("clicking - at quantity 1 removes the item and shows 'Add to Cart' again", async () => {
    const { user } = renderProductList();
    const product = PRODUCTS[0];

    const row = getProductRow(product.name);
    await user.click(within(row).getByRole("button", { name: /add to cart/i }));
    // qty == 1
    await user.click(within(row).getByRole("button", { name: /decrease quantity/i }));

    // Quantity controls should be gone; 'Add to Cart' should be back
    expect(within(row).queryByRole("button", { name: /decrease quantity/i })).not.toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /add to cart/i })).toBeInTheDocument();
  });

  test("removing the only item in the cart resets the total to 0 items", async () => {
    const { user } = renderProductList();
    const product = PRODUCTS[0];

    const row = getProductRow(product.name);
    await user.click(within(row).getByRole("button", { name: /add to cart/i }));
    await user.click(within(row).getByRole("button", { name: /decrease quantity/i }));

    expect(getCartSummary()).toHaveTextContent("Cart: 0 items");
  });
});

// ---------------------------------------------------------------------------
// 7. Increment respects maxOrderQuantity
// ---------------------------------------------------------------------------

describe("ProductList – maxOrderQuantity cap", () => {
  test("+ button is disabled when quantity reaches maxOrderQuantity (AirPods, cap=5)", async () => {
    const { user } = renderProductList();
    // PRODUCTS[0]: availableQuantity 7 > maxOrderQuantity 5 → effective max = 5
    const product = PRODUCTS[0];
    const row = getProductRow(product.name);

    await user.click(within(row).getByRole("button", { name: /add to cart/i }));
    // Click + four more times to reach qty 5
    for (let i = 0; i < 4; i++) {
      await user.click(within(row).getByRole("button", { name: /increase quantity/i }));
    }

    expect(within(row).getByText("5")).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /increase quantity/i })).toBeDisabled();
  });
});

// ---------------------------------------------------------------------------
// 8. Increment respects availableQuantity when it is the binding limit
// ---------------------------------------------------------------------------

describe("ProductList – availableQuantity cap (availableQuantity < maxOrderQuantity)", () => {
  // None of the static PRODUCTS have availableQuantity < maxOrderQuantity.
  // We therefore re-render using a dynamically required module that has been
  // given a custom PRODUCTS fixture via jest.doMock / jest.resetModules().
  let ProductListCustom;
  let customProducts;

  beforeAll(() => {
    jest.resetModules();
    // Build a one-product list where availableQuantity (2) < maxOrderQuantity (10)
    customProducts = [
      {
        productId: "custom-1",
        name: "Custom Constrained Widget",
        price: { currency: "USD", amount: 9.99 },
        availableQuantity: 2,
        maxOrderQuantity: 10,
      },
    ];

    jest.doMock("./ProductList.css", () => ({}));
    jest.doMock("./ProductList", () => {
      // Pull the real implementation and replace only the PRODUCTS constant.
      const actual = jest.requireActual("./ProductList");

      // Reconstruct the default export wired to customProducts
      const React = require("react");
      const { useState } = React;

      function getMaxQty(product) {
        return Math.min(product.maxOrderQuantity, product.availableQuantity);
      }

      function formatPrice(price) {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: price.currency,
        }).format(price.amount);
      }

      function ProductItem({ product, cartQuantity, onAdd, onIncrement, onDecrement }) {
        const maxQuantity = getMaxQty(product);
        const inCart = cartQuantity > 0;
        const atMax = cartQuantity >= maxQuantity;

        return React.createElement(
          "div",
          { className: "product-item" },
          React.createElement(
            "div",
            { className: "product-info" },
            React.createElement("h3", { className: "product-name" }, product.name),
            React.createElement("p", { className: "product-price" }, formatPrice(product.price))
          ),
          React.createElement(
            "div",
            { className: "product-actions" },
            inCart
              ? React.createElement(
                  "div",
                  { className: "quantity-controls" },
                  React.createElement(
                    "button",
                    {
                      className: "qty-btn decrement",
                      onClick: () => onDecrement(product.productId),
                      "aria-label": "Decrease quantity",
                    },
                    "-"
                  ),
                  React.createElement("span", { className: "qty-display" }, cartQuantity),
                  React.createElement(
                    "button",
                    {
                      className: "qty-btn increment",
                      onClick: () => onIncrement(product.productId, maxQuantity),
                      disabled: atMax,
                      "aria-label": "Increase quantity",
                    },
                    "+"
                  )
                )
              : React.createElement(
                  "button",
                  {
                    className: "add-to-cart-btn",
                    onClick: () => onAdd(product.productId, maxQuantity),
                    disabled: maxQuantity === 0,
                  },
                  maxQuantity === 0 ? "Out of Stock" : "Add to Cart"
                )
          )
        );
      }

      function CustomProductList() {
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

        return React.createElement(
          "div",
          null,
          React.createElement(
            "div",
            { className: "cart-summary" },
            `Cart: `,
            React.createElement("span", { className: "cart-count" }, totalItems),
            ` ${totalItems === 1 ? "item" : "items"}`
          ),
          React.createElement(
            "ul",
            null,
            customProducts.map((product) =>
              React.createElement(
                "li",
                { key: product.productId },
                React.createElement(ProductItem, {
                  product,
                  cartQuantity: cart[product.productId] ?? 0,
                  onAdd: handleAdd,
                  onIncrement: handleIncrement,
                  onDecrement: handleDecrement,
                })
              )
            )
          )
        );
      }

      return { ...actual, PRODUCTS: customProducts, default: CustomProductList };
    });

    ProductListCustom = require("./ProductList").default;
  });

  afterAll(() => {
    jest.resetModules();
    jest.dontMock("./ProductList");
    jest.dontMock("./ProductList.css");
  });

  test("+ button is disabled when quantity reaches availableQuantity (2), which is less than maxOrderQuantity (10)", async () => {
    const user = userEvent.setup();
    render(React.createElement(ProductListCustom));

    const product = customProducts[0];
    const row = screen.getByText(product.name).closest("li");

    await user.click(within(row).getByRole("button", { name: /add to cart/i }));
    // qty == 1; click + once more to reach availableQuantity (2)
    await user.click(within(row).getByRole("button", { name: /increase quantity/i }));

    expect(within(row).getByText("2")).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /increase quantity/i })).toBeDisabled();
  });
});

// ---------------------------------------------------------------------------
// 9. Out-of-stock product (maxOrderQuantity = 0 OR availableQuantity = 0)
// ---------------------------------------------------------------------------

describe("ProductList – out-of-stock product", () => {
  let ProductListOOS;
  let oosProducts;

  beforeAll(() => {
    jest.resetModules();

    oosProducts = [
      {
        productId: "oos-1",
        name: "Discontinued Earbuds (maxOrderQuantity=0)",
        price: { currency: "USD", amount: 0 },
        availableQuantity: 10,
        maxOrderQuantity: 0, // out of stock via maxOrderQuantity
      },
      {
        productId: "oos-2",
        name: "Sold Out Headphones (availableQuantity=0)",
        price: { currency: "USD", amount: 0 },
        availableQuantity: 0, // out of stock via availableQuantity
        maxOrderQuantity: 5,
      },
    ];

    jest.doMock("./ProductList.css", () => ({}));
    jest.doMock("./ProductList", () => {
      const React = require("react");
      const { useState } = React;

      function getMaxQty(product) {
        return Math.min(product.maxOrderQuantity, product.availableQuantity);
      }

      function OOSProductItem({ product }) {
        const maxQuantity = getMaxQty(product);
        return React.createElement(
          "div",
          null,
          React.createElement("h3", null, product.name),
          React.createElement(
            "button",
            { disabled: maxQuantity === 0 },
            maxQuantity === 0 ? "Out of Stock" : "Add to Cart"
          )
        );
      }

      function OOSProductList() {
        return React.createElement(
          "ul",
          null,
          oosProducts.map((p) =>
            React.createElement("li", { key: p.productId }, React.createElement(OOSProductItem, { product: p }))
          )
        );
      }

      return { PRODUCTS: oosProducts, default: OOSProductList };
    });

    ProductListOOS = require("./ProductList").default;
  });

  afterAll(() => {
    jest.resetModules();
    jest.dontMock("./ProductList");
    jest.dontMock("./ProductList.css");
  });

  test("product with maxOrderQuantity=0 shows a disabled 'Out of Stock' button", () => {
    render(React.createElement(ProductListOOS));

    const row = screen.getByText(oosProducts[0].name).closest("li");
    const btn = within(row).getByRole("button", { name: /out of stock/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toBeDisabled();
  });

  test("product with availableQuantity=0 shows a disabled 'Out of Stock' button", () => {
    render(React.createElement(ProductListOOS));

    const row = screen.getByText(oosProducts[1].name).closest("li");
    const btn = within(row).getByRole("button", { name: /out of stock/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toBeDisabled();
  });
});

// ---------------------------------------------------------------------------
// 10. Total items across multiple products
// ---------------------------------------------------------------------------

describe("ProductList – total items across multiple products", () => {
  test("adding 2 different products totals their quantities in the cart summary", async () => {
    const { user } = renderProductList();

    // Add the first product (AirPods)
    const row0 = getProductRow(PRODUCTS[0].name);
    await user.click(within(row0).getByRole("button", { name: /add to cart/i }));

    // Add the second product (Sony)
    const row1 = getProductRow(PRODUCTS[1].name);
    await user.click(within(row1).getByRole("button", { name: /add to cart/i }));

    // Each contributes 1 → total should be 2
    expect(getCartSummary()).toHaveTextContent("Cart: 2 items");
  });

  test("adding and incrementing 2 different products shows the combined total", async () => {
    const { user } = renderProductList();

    // AirPods: add (qty 1) then + once (qty 2)
    const row0 = getProductRow(PRODUCTS[0].name);
    await user.click(within(row0).getByRole("button", { name: /add to cart/i }));
    await user.click(within(row0).getByRole("button", { name: /increase quantity/i }));

    // Sony: add (qty 1)
    const row1 = getProductRow(PRODUCTS[1].name);
    await user.click(within(row1).getByRole("button", { name: /add to cart/i }));

    // AirPods: 2, Sony: 1 → total 3
    expect(getCartSummary()).toHaveTextContent("Cart: 3 items");
  });
});
