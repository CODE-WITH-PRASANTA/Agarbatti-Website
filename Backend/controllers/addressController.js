const mongoose = require("mongoose");
const Address = require("../models/Address");
const User = require("../models/User");
const { ADDRESS_LABELS } = Address;

const migrateUserLegacyAddresses = async (user) => {
  const existingCount = await Address.countDocuments({ user: user._id });
  if (existingCount > 0) return;

  const toInsert = [];
  if (Array.isArray(user.addresses) && user.addresses.length > 0) {
    for (const item of user.addresses) {
      if (item?.line && item?.city && item?.state && /^\d{6}$/.test(item?.pin || "")) {
        const cleanPhone = /^[6-9]\d{9}$/.test(item.phone || "")
          ? item.phone
          : /^[6-9]\d{9}$/.test(user.phone || "")
            ? user.phone
            : "";
        if (!cleanPhone) continue;
        toInsert.push({
          user: user._id,
          label: ADDRESS_LABELS.includes(item.label) ? item.label : "Home",
          name: (item.name || user.name || "Customer").trim(),
          phone: cleanPhone,
          line: item.line.trim(),
          city: item.city.trim(),
          state: item.state.trim(),
          pin: item.pin.trim(),
          isDefault: Boolean(item.isDefault) || toInsert.length === 0,
        });
      }
    }
  } else if (
    user.address?.line &&
    user.address?.city &&
    user.address?.state &&
    /^\d{6}$/.test(user.address?.pin || "") &&
    /^[6-9]\d{9}$/.test(user.phone || "")
  ) {
    toInsert.push({
      user: user._id,
      label: "Home",
      name: (user.name || "Customer").trim(),
      phone: user.phone.trim(),
      line: user.address.line.trim(),
      city: user.address.city.trim(),
      state: user.address.state.trim(),
      pin: user.address.pin.trim(),
      isDefault: true,
    });
  }

  if (toInsert.length > 0) {
    await Address.insertMany(toInsert);
  }
};

const syncDefaultToUserDoc = async (userId) => {
  const def =
    (await Address.findOne({ user: userId, isDefault: true }).lean()) ||
    (await Address.findOne({ user: userId }).sort({ createdAt: -1 }).lean());

  if (def) {
    await User.findByIdAndUpdate(userId, {
      $set: {
        address: {
          line: def.line,
          city: def.city,
          state: def.state,
          pin: def.pin,
        },
      },
    });
  } else {
    await User.findByIdAndUpdate(userId, {
      $set: {
        address: { line: "", city: "", state: "", pin: "" },
      },
    });
  }
};

const getMyAddresses = async (req, res) => {
  try {
    await migrateUserLegacyAddresses(req.user);
    const addresses = await Address.find({ user: req.user._id })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: addresses,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to load saved addresses",
    });
  }
};

const createAddress = async (req, res) => {
  try {
    const label = ADDRESS_LABELS.includes(req.body.label)
      ? req.body.label
      : "Home";
    const name =
      (typeof req.body.name === "string" && req.body.name.trim()) ||
      req.user.name ||
      "";
    const phone =
      typeof req.body.phone === "string" ? req.body.phone.trim() : "";
    const line = typeof req.body.line === "string" ? req.body.line.trim() : "";
    const city = typeof req.body.city === "string" ? req.body.city.trim() : "";
    const state =
      typeof req.body.state === "string" ? req.body.state.trim() : "";
    const pin = typeof req.body.pin === "string" ? req.body.pin.trim() : "";

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter recipient full name",
      });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number",
      });
    }
    if (!line || !city || !state || !/^\d{6}$/.test(pin)) {
      return res.status(400).json({
        success: false,
        message: "Please enter street address, city, state, and 6-digit pincode",
      });
    }

    const existingCount = await Address.countDocuments({ user: req.user._id });
    const makeDefault = Boolean(req.body.isDefault) || existingCount === 0;

    if (makeDefault) {
      await Address.updateMany(
        { user: req.user._id },
        { $set: { isDefault: false } }
      );
    }

    const created = await Address.create({
      user: req.user._id,
      label,
      name,
      phone,
      line,
      city,
      state,
      pin,
      isDefault: makeDefault,
    });

    if (!req.user.phone) {
      await User.findByIdAndUpdate(req.user._id, { $set: { phone } });
    }
    await syncDefaultToUserDoc(req.user._id);

    const addresses = await Address.find({ user: req.user._id })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    return res.status(201).json({
      success: true,
      message: "Address saved successfully",
      data: created,
      addresses,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to save address",
    });
  }
};

const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const address = await Address.findOne({ _id: id, user: req.user._id });
    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    if (req.body.label !== undefined) {
      address.label = ADDRESS_LABELS.includes(req.body.label)
        ? req.body.label
        : address.label;
    }
    if (typeof req.body.name === "string") {
      const nextName = req.body.name.trim();
      if (nextName.length < 2) {
        return res.status(400).json({
          success: false,
          message: "Please enter recipient full name",
        });
      }
      address.name = nextName;
    }
    if (typeof req.body.phone === "string") {
      const nextPhone = req.body.phone.trim();
      if (!/^[6-9]\d{9}$/.test(nextPhone)) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid 10-digit mobile number",
        });
      }
      address.phone = nextPhone;
    }
    if (typeof req.body.line === "string") {
      const nextLine = req.body.line.trim();
      if (!nextLine) {
        return res.status(400).json({
          success: false,
          message: "Please enter your street address",
        });
      }
      address.line = nextLine;
    }
    if (typeof req.body.city === "string") {
      const nextCity = req.body.city.trim();
      if (!nextCity) {
        return res.status(400).json({
          success: false,
          message: "Please enter your city",
        });
      }
      address.city = nextCity;
    }
    if (typeof req.body.state === "string") {
      const nextState = req.body.state.trim();
      if (!nextState) {
        return res.status(400).json({
          success: false,
          message: "Please enter your state",
        });
      }
      address.state = nextState;
    }
    if (typeof req.body.pin === "string") {
      const nextPin = req.body.pin.trim();
      if (!/^\d{6}$/.test(nextPin)) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid 6-digit pincode",
        });
      }
      address.pin = nextPin;
    }

    if (req.body.isDefault === true) {
      await Address.updateMany(
        { user: req.user._id, _id: { $ne: address._id } },
        { $set: { isDefault: false } }
      );
      address.isDefault = true;
    }

    const updated = await address.save();
    await syncDefaultToUserDoc(req.user._id);

    const addresses = await Address.find({ user: req.user._id })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: updated,
      addresses,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to update address",
    });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const deleted = await Address.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    if (deleted.isDefault) {
      const nextFirst = await Address.findOne({ user: req.user._id }).sort({
        createdAt: -1,
      });
      if (nextFirst) {
        nextFirst.isDefault = true;
        await nextFirst.save();
      }
    }

    await syncDefaultToUserDoc(req.user._id);
    const addresses = await Address.find({ user: req.user._id })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Address removed",
      addresses,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Failed to remove address",
    });
  }
};

module.exports = {
  getMyAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
};
