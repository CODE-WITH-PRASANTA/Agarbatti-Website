const Cart = require("../models/Cart");

const normalizeItems = (rawItems) => {
  if (!Array.isArray(rawItems)) return [];
  return rawItems
    .map((it) => ({
      id: it?.id ? String(it.id).trim() : "",
      slug: typeof it?.slug === "string" ? it.slug.trim() : "",
      name: typeof it?.name === "string" ? it.name.trim() : "",
      category: typeof it?.category === "string" ? it.category.trim() : "",
      fragrance:
        typeof it?.fragrance === "string" && it.fragrance.trim()
          ? it.fragrance.trim()
          : "Natural",
      price: Math.max(0, Number(it?.price) || 0),
      discount: Math.min(100, Math.max(0, Number(it?.discount) || 0)),
      qty: Math.min(20, Math.max(1, Number(it?.qty) || 1)),
      image: typeof it?.image === "string" ? it.image.trim() : "",
    }))
    .filter((it) => it.id && it.name);
};

const getMyCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).lean();
    return res.status(200).json({
      success: true,
      data: Array.isArray(cart?.items) ? cart.items : [],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to load cart",
    });
  }
};

const syncMyCart = async (req, res) => {
  try {
    const items = normalizeItems(req.body.items);
    const updated = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items } },
      { upsert: true, new: true }
    ).lean();

    return res.status(200).json({
      success: true,
      data: updated.items || [],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update cart",
    });
  }
};

const clearMyCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { upsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "Cart cleared",
      data: [],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to clear cart",
    });
  }
};

module.exports = {
  getMyCart,
  syncMyCart,
  clearMyCart,
};
