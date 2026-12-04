export const CART_STORAGE_KEY = 'devguru_cart'
export const WISHLIST_STORAGE_KEY = 'devguru_wishlist'
export const ACCOUNT_STORAGE_KEY = 'devguruAccountUser'

export const readStoredList = (key) => {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const writeStoredList = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list))
    window.dispatchEvent(new Event('devguru-store-updated'))
  } catch {
    /* storage not available */
  }
}

export const syncCartToServer = async (apiUrl, items) => {
  if (!apiUrl) return
  try {
    await fetch(`${apiUrl}/cart`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: Array.isArray(items) ? items : [] }),
    })
  } catch {
    /* ignore offline sync error */
  }
}

export const clearCartEverywhere = async (apiUrl) => {
  writeStoredList(CART_STORAGE_KEY, [])
  if (!apiUrl) return
  try {
    await fetch(`${apiUrl}/cart`, {
      method: 'DELETE',
      credentials: 'include',
    })
  } catch {
    /* ignore offline clear error */
  }
}

export const clearCartForPaidOrder = async (apiUrl, orderItems = []) => {
  const current = readStoredList(CART_STORAGE_KEY)
  if (!current.length) {
    if (apiUrl) {
      await clearCartEverywhere(apiUrl)
    }
    return
  }

  const paidIds = new Set(
    (orderItems || [])
      .map((it) => String(it.productId || it.id || '').trim())
      .filter(Boolean)
  )
  const paidNames = new Set(
    (orderItems || [])
      .map((it) => String(it.name || '').trim().toLowerCase())
      .filter(Boolean)
  )

  const remaining = current.filter((item) => {
    const idMatch = item.id && paidIds.has(String(item.id).trim())
    const nameMatch = item.name && paidNames.has(String(item.name).trim().toLowerCase())
    return !idMatch && !nameMatch
  })

  writeStoredList(CART_STORAGE_KEY, remaining)
  if (apiUrl) {
    if (remaining.length === 0) {
      await clearCartEverywhere(apiUrl)
    } else {
      await syncCartToServer(apiUrl, remaining)
    }
  }
}

export const MAX_CART_ITEM_QTY = 20

/** Returns a map of { [productId]: qty } for all items currently in devguru_cart. */
export const getCartQtyMap = () => {
  const list = readStoredList(CART_STORAGE_KEY)
  const map = {}
  for (const item of list) {
    if (item?.id) {
      map[item.id] = Math.max(1, Number(item.qty) || 1)
    }
  }
  return map
}

const hasAccountSession = () => {
  try {
    return Boolean(localStorage.getItem(ACCOUNT_STORAGE_KEY))
  } catch {
    return false
  }
}

/**
 * Increments or decrements a product's quantity in devguru_cart (removes at 0,
 * caps cleanly at MAX_CART_ITEM_QTY/stock), notifies listeners, and syncs to
 * the backend cart when signed in.
 */
export const updateProductCartQty = ({ product, delta = 0, apiUrl = '' }) => {
  if (!product?.id) {
    const current = readStoredList(CART_STORAGE_KEY)
    return {
      nextCart: current,
      qty: 0,
      totalCount: current.reduce((sum, item) => sum + (Number(item.qty) || 1), 0),
      maxQty: MAX_CART_ITEM_QTY,
      capped: false,
    }
  }

  const currentCart = readStoredList(CART_STORAGE_KEY)
  const existing = currentCart.find((c) => c.id === product.id)
  const currentQty = existing ? Math.max(1, Number(existing.qty) || 1) : 0
  const stockNum = Number(product.stock)
  const maxQty =
    Number.isFinite(stockNum) && stockNum > 0
      ? Math.min(MAX_CART_ITEM_QTY, stockNum)
      : MAX_CART_ITEM_QTY

  const rawNextQty = currentQty + delta
  const clampedQty = rawNextQty <= 0 ? 0 : Math.min(rawNextQty, maxQty)

  let nextCart
  if (clampedQty <= 0) {
    nextCart = currentCart.filter((c) => c.id !== product.id)
  } else if (existing) {
    nextCart = currentCart.map((c) =>
      c.id === product.id ? { ...c, qty: clampedQty } : c
    )
  } else {
    nextCart = [
      ...currentCart,
      {
        id: product.id,
        slug: product.slug,
        name: product.name,
        fragrance: product.fragrance || product.scent || product.category || '',
        price: Number(product.price) || 0,
        image: product.image || '',
        qty: clampedQty,
      },
    ]
  }

  writeStoredList(CART_STORAGE_KEY, nextCart)
  if (apiUrl && hasAccountSession()) {
    void syncCartToServer(apiUrl, nextCart)
  }

  return {
    nextCart,
    qty: clampedQty,
    totalCount: nextCart.reduce((sum, item) => sum + (Number(item.qty) || 1), 0),
    maxQty,
    capped: rawNextQty > maxQty,
  }
}
