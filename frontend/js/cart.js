const Cart = (() => {
  const CART_KEY = 'novamart_cart';

  const getItems = () => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveItems = (items) => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('cart:updated'));
  };

  const addItem = (product, quantity = 1) => {
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    if (product.stock <= 0) {
      UI.toast('This product is currently out of stock.', 'error');
      return false;
    }

    const items = getItems();
    const existing = items.find((i) => i.productId === product._id);

    if (existing) {
      const nextQty = existing.quantity + qty;
      if (nextQty > product.stock) {
        existing.quantity = product.stock;
        existing.stock = product.stock;
        saveItems(items);
        UI.toast(`Maximum available stock (${product.stock}) reached in cart.`, 'error');
        return false;
      }
      existing.quantity = nextQty;
      existing.stock = product.stock;
      existing.price = product.price;
    } else {
      const cappedQty = Math.min(qty, product.stock);
      items.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        quantity: cappedQty,
      });
    }

    saveItems(items);
    UI.toast(`Added "${product.name}" to cart.`, 'success');
    return true;
  };

  const updateQuantity = (productId, nextQty) => {
    const items = getItems();
    const item = items.find((i) => i.productId === productId);
    if (!item) return;

    if (nextQty <= 0) {
      removeItem(productId);
      return;
    }

    if (nextQty > item.stock) {
      UI.toast(`Only ${item.stock} units available in stock.`, 'error');
      return;
    }

    item.quantity = nextQty;
    saveItems(items);
  };

  const removeItem = (productId) => {
    const items = getItems().filter((i) => i.productId !== productId);
    saveItems(items);
  };

  const clear = () => {
    localStorage.removeItem(CART_KEY);
    window.dispatchEvent(new CustomEvent('cart:updated'));
  };

  const getCount = () => getItems().reduce((sum, item) => sum + item.quantity, 0);

  const getSubtotal = () =>
    Number(
      getItems()
        .reduce((sum, item) => sum + item.price * item.quantity, 0)
        .toFixed(2)
    );

  return {
    getItems,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    getCount,
    getSubtotal,
  };
})();
