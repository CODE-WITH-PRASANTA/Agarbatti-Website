import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FiMinus,
  FiPlus,
  FiTrash2,
  FiArrowLeft,
  FiArrowRight,
  FiShoppingCart,
  FiShoppingBag,
  FiLock,
  FiCheck,
  FiFeather,
  FiHeart,
  FiTag,
  FiTruck,
  FiX,
  FiShield,
  FiMapPin,
  FiPhone,
  FiAlertCircle,
  FiUser,
  FiRefreshCw,
} from 'react-icons/fi'
import { loadRazorpayScript, formatPaymentMethod } from '../../utils/razorpay.js'
import {
  CART_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  ACCOUNT_STORAGE_KEY,
  readStoredList,
  writeStoredList,
  syncCartToServer,
  clearCartEverywhere,
} from '../../utils/cart.js'
import './CartMain.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const STORAGE_KEY = CART_STORAGE_KEY
const WISHLIST_KEY = WISHLIST_STORAGE_KEY
const ACCOUNT_KEY = ACCOUNT_STORAGE_KEY
const MAX_QTY = 20
const FREE_SHIPPING_ABOVE = 499
const SHIPPING_FEE = 40

const readList = readStoredList
const writeList = writeStoredList

const readAccount = () => {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const writeAccount = (user) => {
  try {
    if (user) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(user))
    else localStorage.removeItem(ACCOUNT_KEY)
    window.dispatchEvent(new Event('devguru-store-updated'))
  } catch {
    /* ignore */
  }
}

const Money = ({ value, className = '' }) => (
  <span className={`cartmain__money ${className}`}>
    <span className="cartmain__currency">₹</span>
    <span className="cartmain__amount">{Number(value || 0).toLocaleString('en-IN')}</span>
  </span>
)

const pickDefaultAddressId = (list) => {
  if (!Array.isArray(list) || list.length === 0) return ''
  const def = list.find((a) => a.isDefault) || list[0]
  return def?._id || ''
}

const CartMain = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [items, setItems] = useState(() => readList(STORAGE_KEY))
  const [wishlist, setWishlist] = useState(() => readList(WISHLIST_KEY))
  const [authUser, setAuthUser] = useState(() => readAccount())
  const [savedAddresses, setSavedAddresses] = useState([])
  const [addressesLoading, setAddressesLoading] = useState(Boolean(API_URL && readAccount()))
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [addressError, setAddressError] = useState('')
  const [addressPickerOpen, setAddressPickerOpen] = useState(false)
  const [addAddressOpen, setAddAddressOpen] = useState(false)
  const [addressSaving, setAddressSaving] = useState(false)
  const [addressFormError, setAddressFormError] = useState('')
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    name: '',
    phone: '',
    line: '',
    city: '',
    state: '',
    pin: '',
  })

  const [coupons, setCoupons] = useState([])
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)

  const [checkingAuth, setCheckingAuth] = useState(false)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)

  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const addressSectionRef = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  useEffect(() => {
    const sync = () => {
      setItems(readList(STORAGE_KEY))
      setWishlist(readList(WISHLIST_KEY))
      setAuthUser(readAccount())
    }
    window.addEventListener('devguru-store-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('devguru-store-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  // Fetch verified user session + saved addresses from database via HTTP-only cookie
  useEffect(() => {
    if (!API_URL) return undefined
    let active = true

    const loadSessionAndAddresses = async () => {
      try {
        const meRes = await fetch(`${API_URL}/auth/me`, { credentials: 'include' })
        const meJson = await meRes.json().catch(() => null)
        if (!active) return

        if (meRes.ok && meJson?.success && meJson?.data) {
          setAuthUser(meJson.data)
          writeAccount(meJson.data)

          const addrRes = await fetch(`${API_URL}/addresses`, { credentials: 'include' })
          const addrJson = await addrRes.json().catch(() => null)
          if (active && addrRes.ok && addrJson?.success && Array.isArray(addrJson.data)) {
            setSavedAddresses(addrJson.data)
            setSelectedAddressId((prev) =>
              prev && addrJson.data.some((a) => String(a._id) === String(prev))
                ? prev
                : pickDefaultAddressId(addrJson.data)
            )
          }

          const localCart = readStoredList(STORAGE_KEY)
          if (localCart.length > 0) {
            syncCartToServer(API_URL, localCart)
          } else {
            const cartRes = await fetch(`${API_URL}/cart`, { credentials: 'include' })
            const cartJson = await cartRes.json().catch(() => null)
            if (active && cartRes.ok && cartJson?.success && Array.isArray(cartJson.data) && cartJson.data.length > 0) {
              setItems(cartJson.data)
              writeList(STORAGE_KEY, cartJson.data)
            }
          }
        } else if (meRes.status === 401 || meRes.status === 403) {
          setAuthUser(null)
          writeAccount(null)
          setSavedAddresses([])
          setSelectedAddressId('')
        }
      } catch {
        /* ignore offline error */
      } finally {
        if (active) setAddressesLoading(false)
      }
    }

    loadSessionAndAddresses()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true
    fetch(`${API_URL}/coupons?datePreset=today`)
      .then((res) => res.json())
      .then((result) => {
        if (!active || !result?.success || !Array.isArray(result.data)) return
        const eligible = result.data.filter(
          (c) => Number(c.used || 0) < Number(c.limit || 0)
        )
        setCoupons(eligible)
      })
      .catch(() => {
        /* ignore */
      })
    return () => {
      active = false
    }
  }, [])

  // When returning from /login?redirect=/cart&checkout=1 with active cookie, load addresses and focus selector
  useEffect(() => {
    if (searchParams.get('checkout') !== '1' || items.length === 0 || !API_URL) return undefined
    let active = true
    fetch(`${API_URL}/addresses`, { credentials: 'include' })
      .then(async (res) => {
        if (!active) return
        const result = await res.json().catch(() => null)
        if (res.ok && result?.success && Array.isArray(result.data)) {
          setSavedAddresses(result.data)
          const defaultId = pickDefaultAddressId(result.data)
          if (defaultId) {
            setSelectedAddressId(defaultId)
            setAddressError('')
          } else {
            setAddressError('Please add a delivery address below before placing your order')
            addressSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
        }
        setSearchParams({}, { replace: true })
      })
      .catch(() => {
        if (active) setSearchParams({}, { replace: true })
      })
    return () => {
      active = false
    }
  }, [searchParams, items.length, setSearchParams])

  const showToast = (message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2600)
  }

  /* ---------- Derived Selected Address ---------- */
  const selectedAddress =
    savedAddresses.find((a) => String(a._id) === String(selectedAddressId)) || null
  const displayAddr = selectedAddress || savedAddresses[0] || null
  const isDisplayAddrSelected = Boolean(
    displayAddr && String(selectedAddressId) === String(displayAddr._id)
  )

  /* ---------- Cart Actions ---------- */
  const persistCart = (next) => {
    setItems(next)
    writeList(STORAGE_KEY, next)
    if (authUser && API_URL) {
      if (next.length === 0) clearCartEverywhere(API_URL)
      else syncCartToServer(API_URL, next)
    }
  }

  const changeQty = (id, delta) => {
    const next = items.map((it) => {
      if (it.id !== id) return it
      const nextQty = Math.min(MAX_QTY, Math.max(1, (Number(it.qty) || 1) + delta))
      return { ...it, qty: nextQty }
    })
    persistCart(next)
  }

  const removeItem = (id, name) => {
    const next = items.filter((it) => it.id !== id)
    persistCart(next)
    showToast(`${name} removed from cart`)
  }

  const clearCart = () => {
    setItems([])
    clearCartEverywhere(authUser ? API_URL : '')
    setAppliedCoupon(null)
    setCouponInput('')
    setCouponError('')
    showToast('Cart cleared')
  }

  const saveForLater = (line) => {
    const exists = wishlist.some((w) => w.id === line.id)
    if (!exists) {
      const nextWish = [
        ...wishlist,
        {
          id: line.id,
          slug: line.slug || '',
          name: line.name,
          category: line.category || '',
          fragrance: line.fragrance || 'Natural',
          price: line.price,
          discount: line.discount || 0,
          image: line.image || '',
        },
      ]
      setWishlist(nextWish)
      writeList(WISHLIST_KEY, nextWish)
    }
    const nextCart = items.filter((it) => it.id !== line.id)
    persistCart(nextCart)
    showToast(`${line.name} saved to wishlist`)
  }

  const handleDeleteAddress = async (addrId, e) => {
    e.stopPropagation()
    try {
      const res = await fetch(`${API_URL}/addresses/${addrId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      const result = await res.json().catch(() => null)
      if (!res.ok || !result?.success) {
        throw new Error(result?.message || 'Failed to delete address')
      }
      if (Array.isArray(result.addresses)) {
        setSavedAddresses(result.addresses)
        if (result.addresses.length === 0) {
          setAddressPickerOpen(false)
        }
        if (String(selectedAddressId) === String(addrId)) {
          setSelectedAddressId(pickDefaultAddressId(result.addresses))
        }
      } else if (String(selectedAddressId) === String(addrId)) {
        setSelectedAddressId('')
      }
      showToast('Address removed')
    } catch (err) {
      showToast(err?.message || 'Unable to delete address')
    }
  }

  const openAddAddressModal = () => {
    setAddressPickerOpen(false)
    setAddressFormError('')
    setAddressForm({
      label: 'Home',
      name: authUser?.name || '',
      phone: /^[6-9]\d{9}$/.test(authUser?.phone || '') ? authUser.phone : '',
      line: '',
      city: '',
      state: '',
      pin: '',
    })
    setAddAddressOpen(true)
  }

  const handleSaveNewAddress = async (e) => {
    e.preventDefault()
    setAddressFormError('')

    const name = addressForm.name.trim()
    const phone = addressForm.phone.trim()
    const line = addressForm.line.trim()
    const city = addressForm.city.trim()
    const state = addressForm.state.trim()
    const pin = addressForm.pin.trim()

    if (name.length < 2) {
      setAddressFormError('Please enter recipient full name')
      return
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setAddressFormError('Enter a valid 10-digit mobile number')
      return
    }
    if (!line || !city || !state || !/^\d{6}$/.test(pin)) {
      setAddressFormError('Please enter street address, city, state, and 6-digit pincode')
      return
    }

    try {
      setAddressSaving(true)
      const res = await fetch(`${API_URL}/addresses`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: addressForm.label,
          name,
          phone,
          line,
          city,
          state,
          pin,
          isDefault: savedAddresses.length === 0,
        }),
      })
      const result = await res.json().catch(() => null)

      if (res.status === 401 || res.status === 403) {
        setAuthUser(null)
        writeAccount(null)
        setAddAddressOpen(false)
        navigate('/login?redirect=/cart')
        return
      }

      if (!res.ok || !result?.success || !result?.data) {
        throw new Error(result?.message || 'Failed to save address')
      }

      const nextList = Array.isArray(result.addresses)
        ? result.addresses
        : [result.data, ...savedAddresses]
      setSavedAddresses(nextList)
      setSelectedAddressId(result.data._id)
      setAddressError('')
      setAddAddressOpen(false)
      showToast('Address saved & selected')
    } catch (err) {
      setAddressFormError(err?.message || 'Unable to save address')
    } finally {
      setAddressSaving(false)
    }
  }

  /* ---------- Calculations ---------- */
  const lines = items
    .map((it) => {
      const price = Number(it.price) || 0
      const qty = Math.max(1, Number(it.qty) || 1)
      return {
        ...it,
        name: it.name || 'Devguru Fragrance',
        fragrance: it.fragrance || it.category || 'Natural',
        price,
        qty,
        total: price * qty,
      }
    })
    .filter((it) => it.name)

  const subtotal = lines.reduce((sum, l) => sum + l.total, 0)
  const itemCount = lines.reduce((sum, l) => sum + l.qty, 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE
  const remaining = Math.max(0, FREE_SHIPPING_ABOVE - subtotal)
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_ABOVE) * 100))

  const activeCouponValid =
    appliedCoupon && subtotal >= (Number(appliedCoupon.minOrder) || 0)
      ? appliedCoupon
      : null

  const rawDiscount = activeCouponValid
    ? activeCouponValid.type === 'percent'
      ? Math.round((subtotal * Number(activeCouponValid.value || 0)) / 100)
      : Number(activeCouponValid.value || 0)
    : 0
  const discount = Math.min(subtotal, Math.max(0, rawDiscount))
  const total = Math.max(0, subtotal - discount + shipping)

  const applyCoupon = (e) => {
    e.preventDefault()
    const code = couponInput.trim().toUpperCase()
    setCouponError('')
    if (!code) {
      setCouponError('Please enter a coupon code')
      return
    }
    const found = coupons.find((c) => String(c.code || '').toUpperCase() === code)
    if (!found) {
      setCouponError('Coupon code is invalid or expired')
      return
    }
    const minOrder = Number(found.minOrder) || 0
    if (subtotal < minOrder) {
      setCouponError(`Minimum order of ₹${minOrder.toLocaleString('en-IN')} required for ${found.code}`)
      return
    }
    setAppliedCoupon(found)
    setCouponInput('')
    showToast(`Coupon ${found.code} applied`)
  }

  const quickApplyCoupon = (coupon) => {
    setCouponError('')
    const minOrder = Number(coupon.minOrder) || 0
    if (subtotal < minOrder) {
      setCouponError(
        `Add ₹${(minOrder - subtotal).toLocaleString('en-IN')} more to apply ${coupon.code}`
      )
      return
    }
    setAppliedCoupon(coupon)
    setCouponInput('')
    showToast(`Coupon ${coupon.code} applied`)
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    setCouponError('')
    showToast('Coupon removed')
  }

  const buildOrderPayload = () => ({
    customerName: selectedAddress.name.trim(),
    customerPhone: selectedAddress.phone.trim(),
    shippingAddress: {
      line: selectedAddress.line.trim(),
      city: selectedAddress.city.trim(),
      state: selectedAddress.state.trim(),
      pin: selectedAddress.pin.trim(),
    },
    couponCode: activeCouponValid ? activeCouponValid.code : '',
    items: lines.map((it) => ({
      id: it.id,
      slug: it.slug || '',
      name: it.name,
      fragrance: it.fragrance,
      price: it.price,
      qty: it.qty,
      image: it.image || '',
    })),
  })

  const verifyAuthAndAddress = async () => {
    if (!API_URL) {
      showToast('API endpoint is not configured')
      return null
    }
    const res = await fetch(`${API_URL}/auth/me`, { credentials: 'include' })
    const result = await res.json().catch(() => null)

    if (!res.ok || !result?.success || !result?.data) {
      setAuthUser(null)
      writeAccount(null)
      showToast('Please login first to place your order')
      navigate('/login?redirect=/cart&checkout=1', {
        state: { from: '/cart', openCheckout: true },
      })
      return null
    }

    setAuthUser(result.data)
    writeAccount(result.data)

    if (!selectedAddress) {
      setAddressError('Please select or add a delivery address before ordering')
      addressSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      showToast('Please select a delivery address first')
      return null
    }

    return result.data
  }

  /* ---------- Checkout Guard & Razorpay Integration ---------- */
  const handleCheckout = async () => {
    try {
      setCheckingAuth(true)
      const verifiedUser = await verifyAuthAndAddress()
      if (!verifiedUser) return

      const scriptReady = await loadRazorpayScript()
      if (!scriptReady || !window.Razorpay) {
        showToast('Unable to load payment gateway. Please check your internet connection.')
        return
      }

      const payload = buildOrderPayload()
      const initRes = await fetch(`${API_URL}/orders/razorpay/create-order`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const initJson = await initRes.json().catch(() => null)

      if (initRes.status === 401 || initRes.status === 403) {
        setAuthUser(null)
        writeAccount(null)
        navigate('/login?redirect=/cart&checkout=1', {
          state: { from: '/cart', openCheckout: true },
        })
        return
      }

      if (!initRes.ok || !initJson?.success || !initJson?.data?.razorpayOrderId) {
        throw new Error(initJson?.message || 'Unable to start online checkout')
      }

      const rzpData = initJson.data
      let attemptRecorded = false
      const recordAttempt = async ({ paymentId = '', paymentStatus = 'Cancelled', reason = '' }) => {
        if (attemptRecorded) return
        attemptRecorded = true
        try {
          await fetch(`${API_URL}/orders/razorpay/cancel`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...payload,
              razorpay_order_id: rzpData.razorpayOrderId,
              razorpay_payment_id: paymentId,
              paymentStatus,
              reason,
            }),
          })
        } catch {
          /* ignore offline error */
        }
      }

      const options = {
        key: rzpData.keyId,
        amount: rzpData.amount,
        currency: rzpData.currency || 'INR',
        name: 'Devguru Agarbatti',
        description: `Order (${itemCount} ${itemCount === 1 ? 'item' : 'items'})`,
        order_id: rzpData.razorpayOrderId,
        prefill: {
          name: selectedAddress.name.trim(),
          email: verifiedUser.email || '',
          contact: selectedAddress.phone.trim(),
        },
        notes: {
          address: `${selectedAddress.line}, ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pin}`,
        },
        theme: {
          color: '#4a1266',
        },
        modal: {
          ondismiss: () => {
            setPlacingOrder(false)
            recordAttempt({
              paymentStatus: 'Cancelled',
              reason: 'Payment cancelled by customer at checkout',
            })
            showToast('Payment cancelled · Recorded in My Orders')
          },
        },
        handler: async (response) => {
          attemptRecorded = true
          try {
            setPlacingOrder(true)
            const verifyRes = await fetch(`${API_URL}/orders/razorpay/verify`, {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...buildOrderPayload(),
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })
            const verifyJson = await verifyRes.json().catch(() => null)

            if (!verifyRes.ok || !verifyJson?.success || !verifyJson?.data) {
              throw new Error(verifyJson?.message || 'Payment verification failed')
            }

            if (verifyJson.user) {
              setAuthUser(verifyJson.user)
              writeAccount(verifyJson.user)
            }
            setItems([])
            await clearCartEverywhere(API_URL)
            setPlacedOrder(verifyJson.data)
            setAppliedCoupon(null)
            setCouponInput('')
            setCouponError('')
            window.scrollTo({ top: 0, behavior: 'smooth' })
            showToast('Order placed! Your cart has been cleared.')
          } catch (verifyErr) {
            showToast(verifyErr?.message || 'Payment verification failed')
          } finally {
            setPlacingOrder(false)
          }
        },
      }

      const razorpayInstance = new window.Razorpay(options)
      razorpayInstance.on('payment.failed', (resp) => {
        setPlacingOrder(false)
        const desc = resp?.error?.description || 'Payment failed. Please try again.'
        recordAttempt({
          paymentId: resp?.error?.metadata?.payment_id || '',
          paymentStatus: 'Failed',
          reason: desc,
        })
        showToast(desc)
      })
      razorpayInstance.open()
    } catch (err) {
      showToast(err?.message || 'Unable to process checkout. Please try again.')
    } finally {
      setCheckingAuth(false)
    }
  }

  return (
    <section className="cartmain">
      <div className="cartmain__container">
        {placedOrder ? (
          <div className="cartmain__empty cartmain__confirmed">
            <span className="cartmain__empty-icon cartmain__confirmedIcon">
              <FiCheck />
            </span>
            <h2 className="cartmain__empty-title">
              Order Confirmed · ORD-{String(placedOrder.orderNo || '').padStart(4, '0')}
            </h2>
            <p className="cartmain__empty-text">
              Thank you, <strong>{placedOrder.customerName}</strong>! Your order of{' '}
              <strong>₹{Number(placedOrder.totalAmount || 0).toLocaleString('en-IN')}</strong> ({formatPaymentMethod(placedOrder.paymentMethod)}
              {placedOrder.paymentStatus ? ` · ${placedOrder.paymentStatus}` : ''}) has been placed for delivery to{' '}
              {placedOrder.shippingAddress?.city}, {placedOrder.shippingAddress?.state} -{' '}
              {placedOrder.shippingAddress?.pin}.
            </p>
            {placedOrder.razorpayPaymentId && (
              <p className="cartmain__confirmedMeta">
                Payment ID: <strong>{placedOrder.razorpayPaymentId}</strong>
              </p>
            )}
            <div className="cartmain__empty-actions">
              <Link
                to={`/orders/${placedOrder._id}`}
                state={{ order: placedOrder }}
                className="cartmain__checkout cartmain__checkout--small"
              >
                <FiShoppingBag /> View Order Details <FiArrowRight />
              </Link>
              <Link to="/profile?tab=orders" className="cartmain__btn cartmain__btn--outline">
                My Orders
              </Link>
              <Link to="/product" className="cartmain__btn cartmain__btn--outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : lines.length > 0 ? (
          <>
            {/* Top bag bar */}
            <header className="cartmain__topbar">
              <div className="cartmain__topbarLeft">
                <h2 className="cartmain__pageTitle">Your Shopping Bag</h2>
                <span className="cartmain__countPill">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="cartmain__topbarRight">
                <Link to="/product" className="cartmain__textLink">
                  <FiArrowLeft /> Continue Browsing
                </Link>
                <button type="button" className="cartmain__clearBtn" onClick={clearCart}>
                  <FiTrash2 /> Clear Bag
                </button>
              </div>
            </header>

            <div className="cartmain__layout">
              {/* ---------- LEFT COLUMN: 1. Select Saved Address (Top)  2. Bag Items ---------- */}
              <div className="cartmain__leftCol">
                {/* 1. Saved Delivery Address Selector */}
                <div
                  className={`cartmain__addressCard ${
                    authUser && !selectedAddress && addressError ? 'is-attention' : ''
                  }`}
                  ref={addressSectionRef}
                >
                  <div className="cartmain__addressHead">
                    <div className="cartmain__addressTitleWrap">
                      <span className="cartmain__addressIcon">
                        <FiMapPin />
                      </span>
                      <div>
                        <h3 className="cartmain__addressTitle">Delivery Address</h3>
                        <p className="cartmain__addressSub">
                          {selectedAddress
                            ? `Selected ${selectedAddress.label || 'Home'} · ${selectedAddress.city} (${selectedAddress.pin})`
                            : authUser
                              ? savedAddresses.length > 1
                                ? `${savedAddresses.length} saved addresses available · Choose one for delivery`
                                : savedAddresses.length === 1
                                  ? 'Click your saved address below to select it for delivery'
                                  : 'No saved addresses yet · Add one below'
                              : 'Sign in to load your saved delivery addresses'}
                        </p>
                      </div>
                    </div>

                    {authUser ? (
                      <div className="cartmain__addressHeadActions">
                        {savedAddresses.length > 1 && (
                          <button
                            type="button"
                            className="cartmain__addressToggle cartmain__addressToggle--gold"
                            onClick={() => setAddressPickerOpen(true)}
                          >
                            <FiRefreshCw /> Change Address
                          </button>
                        )}
                        <button
                          type="button"
                          className="cartmain__addressToggle"
                          onClick={openAddAddressModal}
                        >
                          <FiPlus /> Add Address
                        </button>
                      </div>
                    ) : (
                      <Link to="/login?redirect=/cart" className="cartmain__addressToggle">
                        Sign In
                      </Link>
                    )}
                  </div>

                  {addressError && (
                    <p className="cartmain__addressWarn">
                      <FiAlertCircle /> {addressError}
                    </p>
                  )}

                  {!authUser ? (
                    <div className="cartmain__addressEmpty">
                      <p>Please sign in to view and select your saved addresses.</p>
                      <Link to="/login?redirect=/cart" className="cartmain__addressActionBtn">
                        Sign In to Select Address <FiArrowRight />
                      </Link>
                    </div>
                  ) : addressesLoading ? (
                    <p className="cartmain__addressLoading">Loading your saved addresses...</p>
                  ) : savedAddresses.length === 0 ? (
                    <div className="cartmain__addressEmpty">
                      <p>You have no saved delivery address yet. Add an address to continue.</p>
                      <button
                        type="button"
                        className="cartmain__addressActionBtn"
                        onClick={openAddAddressModal}
                      >
                        <FiPlus /> Add Address
                      </button>
                    </div>
                  ) : savedAddresses.length > 1 && !selectedAddress ? (
                    <div className="cartmain__addressEmpty">
                      <p>
                        You have <strong>{savedAddresses.length}</strong> saved delivery addresses. Choose which address to deliver your order.
                      </p>
                      <button
                        type="button"
                        className="cartmain__addressActionBtn"
                        onClick={() => setAddressPickerOpen(true)}
                      >
                        <FiRefreshCw /> Change Address
                      </button>
                    </div>
                  ) : displayAddr ? (
                    <div
                      role="radio"
                      aria-checked={isDisplayAddrSelected}
                      tabIndex={0}
                      className={`cartmain__savedItem ${isDisplayAddrSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        setSelectedAddressId(displayAddr._id)
                        setAddressError('')
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedAddressId(displayAddr._id)
                          setAddressError('')
                        }
                      }}
                    >
                      <div className="cartmain__savedTop">
                        <div className="cartmain__savedLeft">
                          <span className={`cartmain__radio ${isDisplayAddrSelected ? 'is-checked' : ''}`}>
                            {isDisplayAddrSelected && <FiCheck />}
                          </span>
                          <span className="cartmain__savedLabel">{displayAddr.label || 'Home'}</span>
                          {displayAddr.isDefault && (
                            <span className="cartmain__defaultPill">Default</span>
                          )}
                          <strong className="cartmain__savedName">{displayAddr.name}</strong>
                        </div>

                        <div className="cartmain__savedRight">
                          {isDisplayAddrSelected ? (
                            <span className="cartmain__addressBadge">Selected</span>
                          ) : (
                            <span className="cartmain__selectHint">Click to select</span>
                          )}
                          <button
                            type="button"
                            className="cartmain__savedDelete"
                            onClick={(e) => handleDeleteAddress(displayAddr._id, e)}
                            title="Delete address"
                            aria-label={`Delete ${displayAddr.label || 'saved'} address`}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>

                      <p className="cartmain__savedText">
                        {displayAddr.line}, {displayAddr.city}, {displayAddr.state} — <strong>{displayAddr.pin}</strong>
                      </p>
                      {displayAddr.phone && (
                        <p className="cartmain__savedPhone">
                          <FiPhone /> +91 {displayAddr.phone}
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>

                {/* 2. Cart Items */}
                <ul className="cartmain__list">
                  {lines.map((line) => (
                    <li className="cartmain__itemCard" key={line.id}>
                      <Link
                        to={line.slug ? `/product/${line.slug}` : '/product'}
                        className="cartmain__thumb"
                        aria-label={`View ${line.name}`}
                      >
                        {line.image ? (
                          <img src={line.image} alt={line.name} className="cartmain__img" />
                        ) : (
                          <span className="cartmain__thumbFallback">
                            <FiFeather />
                          </span>
                        )}
                      </Link>

                      <div className="cartmain__details">
                        <div className="cartmain__detailsTop">
                          <div>
                            <Link
                              to={line.slug ? `/product/${line.slug}` : '/product'}
                              className="cartmain__nameLink"
                            >
                              <h3 className="cartmain__name">{line.name}</h3>
                            </Link>
                            <div className="cartmain__metaRow">
                              {line.fragrance && (
                                <span className="cartmain__chip">
                                  <FiFeather /> {line.fragrance}
                                </span>
                              )}
                              <span className="cartmain__unitPrice">
                                <Money value={line.price} /> each
                              </span>
                            </div>
                          </div>

                          <div className="cartmain__lineTotal">
                            <Money value={line.total} className="cartmain__money--strong" />
                          </div>
                        </div>

                        <div className="cartmain__detailsBottom">
                          <div className="cartmain__stepper" aria-label={`Quantity for ${line.name}`}>
                            <button
                              type="button"
                              className="cartmain__step"
                              onClick={() => changeQty(line.id, -1)}
                              disabled={line.qty <= 1}
                              aria-label={`Decrease quantity of ${line.name}`}
                            >
                              <FiMinus />
                            </button>
                            <span className="cartmain__qty" aria-live="polite">{line.qty}</span>
                            <button
                              type="button"
                              className="cartmain__step"
                              onClick={() => changeQty(line.id, 1)}
                              disabled={line.qty >= MAX_QTY}
                              aria-label={`Increase quantity of ${line.name}`}
                            >
                              <FiPlus />
                            </button>
                          </div>

                          <div className="cartmain__itemActions">
                            <button
                              type="button"
                              className="cartmain__actionPill"
                              onClick={() => saveForLater(line)}
                            >
                              <FiHeart /> Save to Wishlist
                            </button>
                            <button
                              type="button"
                              className="cartmain__actionPill cartmain__actionPill--danger"
                              onClick={() => removeItem(line.id, line.name)}
                              aria-label={`Remove ${line.name} from cart`}
                            >
                              <FiTrash2 /> Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ---------- RIGHT COLUMN: 1. Order Summary  2. Proceed to Checkout  3. Apply Coupon Code ---------- */}
              <aside className="cartmain__summary">
                <div className="cartmain__summary-head">
                  <FiShoppingBag className="cartmain__summary-icon" />
                  <div>
                    <h2 className="cartmain__summary-title">Order Summary</h2>
                    <p className="cartmain__summary-sub">Handcrafted aromas, packed with care</p>
                  </div>
                </div>

                <div className="cartmain__summary-body">
                  {/* Free shipping tracker */}
                  <div className={`cartmain__shippingBox ${shipping === 0 ? 'is-unlocked' : ''}`}>
                    <div className="cartmain__shippingTop">
                      <FiTruck className="cartmain__shippingIcon" />
                      {shipping === 0 ? (
                        <span>
                          Complimentary <strong>Free Shipping</strong> unlocked!
                        </span>
                      ) : (
                        <span>
                          Add <strong><Money value={remaining} /></strong> more for free shipping
                        </span>
                      )}
                    </div>
                    <div className="cartmain__free-bar">
                      <span className="cartmain__free-fill" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  {/* Selected Delivery Address cue */}
                  {selectedAddress ? (
                    <div className="cartmain__summaryAddr is-ready">
                      <FiMapPin />
                      <span>
                        Deliver to <strong>{selectedAddress.city} - {selectedAddress.pin}</strong> ({selectedAddress.label || 'Home'})
                      </span>
                    </div>
                  ) : authUser ? (
                    <button
                      type="button"
                      className="cartmain__summaryAddr is-missing"
                      onClick={() => {
                        if (savedAddresses.length > 1) {
                          setAddressPickerOpen(true)
                        } else if (savedAddresses.length === 0) {
                          openAddAddressModal()
                        } else {
                          setAddressError('Please select a saved delivery address to place your order')
                          addressSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                        }
                      }}
                    >
                      <FiAlertCircle />
                      <span>
                        {savedAddresses.length > 1
                          ? 'Choose a delivery address to order'
                          : savedAddresses.length === 1
                            ? 'Select your saved address on the left to order'
                            : 'Add a delivery address to order'}
                      </span>
                    </button>
                  ) : null}

                  {/* 1. Price Breakdown */}
                  <div className="cartmain__breakdown">
                    <div className="cartmain__line">
                      <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                      <span className="cartmain__line-value">
                        <Money value={subtotal} />
                      </span>
                    </div>

                    {discount > 0 && (
                      <div className="cartmain__line cartmain__line--discount">
                        <span>Coupon Discount ({activeCouponValid.code})</span>
                        <span className="cartmain__line-value">
                          − <Money value={discount} />
                        </span>
                      </div>
                    )}

                    <div className="cartmain__line">
                      <span>Delivery</span>
                      <span
                        className={`cartmain__line-value ${
                          shipping === 0 ? 'cartmain__line-value--free' : ''
                        }`}
                      >
                        {shipping === 0 ? 'Free' : <Money value={shipping} />}
                      </span>
                    </div>
                  </div>

                  <div className="cartmain__total">
                    <div>
                      <span className="cartmain__total-label">Total Payable</span>
                      <span className="cartmain__total-note">Inclusive of all taxes</span>
                    </div>
                    <span className="cartmain__total-value">
                      <Money value={total} className="cartmain__money--big" />
                    </span>
                  </div>

                  {/* 2. Proceed to Checkout Button (opens Razorpay after auth + address check) */}
                  <button
                    type="button"
                    className="cartmain__checkout"
                    onClick={handleCheckout}
                    disabled={checkingAuth || placingOrder || (Boolean(authUser) && !selectedAddress)}
                    title={
                      authUser && !selectedAddress
                        ? 'Select a saved delivery address first to order'
                        : 'Proceed to Checkout'
                    }
                  >
                    <FiLock className="cartmain__checkout-lock" />
                    <span>
                      {checkingAuth
                        ? 'Opening Payment...'
                        : placingOrder
                          ? 'Verifying Payment...'
                          : authUser && !selectedAddress
                            ? 'Select Address to Order'
                            : 'Proceed to Checkout'}
                    </span>
                    {!checkingAuth && !placingOrder && (!authUser || selectedAddress) && <FiArrowRight />}
                  </button>

                  {/* 3. Apply Coupon Code Section (below Proceed to Checkout) */}
                  <div className="cartmain__couponSection">
                    <p className="cartmain__couponHeading">
                      <FiTag /> Apply Coupon Code
                    </p>

                    <form className="cartmain__couponForm" onSubmit={applyCoupon} noValidate>
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase())
                          if (couponError) setCouponError('')
                        }}
                        placeholder="Enter promo / coupon code"
                        aria-label="Apply coupon code"
                        className="cartmain__couponInput"
                      />
                      <button type="submit" className="cartmain__couponBtn">
                        Apply
                      </button>
                    </form>

                    {couponError && <p className="cartmain__couponError">{couponError}</p>}

                    {appliedCoupon && !activeCouponValid && (
                      <p className="cartmain__couponError">
                        Add ₹{(Number(appliedCoupon.minOrder) - subtotal).toLocaleString('en-IN')} more to activate {appliedCoupon.code}.
                      </p>
                    )}

                    {activeCouponValid && (
                      <div className="cartmain__appliedTag">
                        <span>
                          <FiCheck /> <strong>{activeCouponValid.code}</strong> applied (
                          {activeCouponValid.type === 'percent'
                            ? `${activeCouponValid.value}% OFF`
                            : `₹${activeCouponValid.value} OFF`}
                          )
                        </span>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          aria-label="Remove coupon"
                          className="cartmain__appliedClose"
                        >
                          <FiX />
                        </button>
                      </div>
                    )}

                    {coupons.length > 0 && !activeCouponValid && (
                      <div className="cartmain__couponChips">
                        {coupons.slice(0, 3).map((c) => (
                          <button
                            key={c._id}
                            type="button"
                            className="cartmain__couponChip"
                            onClick={() => quickApplyCoupon(c)}
                            title={c.title}
                          >
                            {c.code} · {c.type === 'percent' ? `${c.value}%` : `₹${c.value}`} off
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <p className="cartmain__safeNote">
                    <FiShield /> 100% Authentic Devguru Fragrances · Safe Checkout
                  </p>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <div className="cartmain__empty">
            <span className="cartmain__empty-icon">
              <FiShoppingCart />
            </span>
            <h2 className="cartmain__empty-title">Your shopping bag is empty</h2>
            <p className="cartmain__empty-text">
              Explore our temple-grade sandalwood, mogra, and natural masala agarbatti fragrances
              to fill your space with peace.
            </p>
            <div className="cartmain__empty-actions">
              <Link to="/product" className="cartmain__checkout cartmain__checkout--small">
                <FiShoppingBag /> Explore Fragrances <FiArrowRight />
              </Link>
              {wishlist.length > 0 && (
                <Link to="/wishlist" className="cartmain__btn cartmain__btn--outline">
                  <FiHeart /> View Wishlist ({wishlist.length})
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Choose Saved Address Modal (when multiple addresses exist) */}
      {addressPickerOpen && authUser && (
        <div
          className="cartmain__modalOverlay"
          onMouseDown={(e) => e.target === e.currentTarget && setAddressPickerOpen(false)}
        >
          <div className="cartmain__modal" role="dialog" aria-modal="true" aria-label="Choose delivery address">
            <header className="cartmain__modalHead">
              <div>
                <h2 className="cartmain__modalTitle">Choose Delivery Address</h2>
                <p className="cartmain__modalSub">
                  {savedAddresses.length} saved {savedAddresses.length === 1 ? 'address' : 'addresses'} · Pick one for this order
                </p>
              </div>
              <button
                type="button"
                className="cartmain__modalClose"
                onClick={() => setAddressPickerOpen(false)}
                aria-label="Close address selector"
              >
                <FiX />
              </button>
            </header>

            <div className="cartmain__modalForm">
              <div className="cartmain__pickerList" role="radiogroup" aria-label="All saved delivery addresses">
                {savedAddresses.map((addr) => {
                  const isSelected = String(selectedAddressId) === String(addr._id)
                  return (
                    <div
                      key={addr._id}
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                      className={`cartmain__savedItem ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        setSelectedAddressId(addr._id)
                        setAddressError('')
                        setAddressPickerOpen(false)
                        showToast(`Delivering to ${addr.label || 'Home'} · ${addr.city}`)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedAddressId(addr._id)
                          setAddressError('')
                          setAddressPickerOpen(false)
                          showToast(`Delivering to ${addr.label || 'Home'} · ${addr.city}`)
                        }
                      }}
                    >
                      <div className="cartmain__savedTop">
                        <div className="cartmain__savedLeft">
                          <span className={`cartmain__radio ${isSelected ? 'is-checked' : ''}`}>
                            {isSelected && <FiCheck />}
                          </span>
                          <span className="cartmain__savedLabel">{addr.label || 'Home'}</span>
                          {addr.isDefault && (
                            <span className="cartmain__defaultPill">Default</span>
                          )}
                          <strong className="cartmain__savedName">{addr.name}</strong>
                        </div>

                        <div className="cartmain__savedRight">
                          {isSelected && (
                            <span className="cartmain__addressBadge">Selected</span>
                          )}
                          <button
                            type="button"
                            className="cartmain__savedDelete"
                            onClick={(e) => handleDeleteAddress(addr._id, e)}
                            title="Delete address"
                            aria-label={`Delete ${addr.label || 'saved'} address`}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>

                      <p className="cartmain__savedText">
                        {addr.line}, {addr.city}, {addr.state} — <strong>{addr.pin}</strong>
                      </p>
                      {addr.phone && (
                        <p className="cartmain__savedPhone">
                          <FiPhone /> +91 {addr.phone}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="cartmain__pickerFooter">
                <button
                  type="button"
                  className="cartmain__addressToggle"
                  onClick={openAddAddressModal}
                >
                  <FiPlus /> Add New Address
                </button>
                <button
                  type="button"
                  className="cartmain__btn cartmain__btn--outline"
                  onClick={() => setAddressPickerOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Delivery Address Modal directly inside /cart */}
      {addAddressOpen && authUser && (
        <div
          className="cartmain__modalOverlay"
          onMouseDown={(e) => e.target === e.currentTarget && !addressSaving && setAddAddressOpen(false)}
        >
          <div className="cartmain__modal" role="dialog" aria-modal="true" aria-label="Add delivery address">
            <header className="cartmain__modalHead">
              <div>
                <h2 className="cartmain__modalTitle">Add Delivery Address</h2>
                <p className="cartmain__modalSub">Save a new address to your account</p>
              </div>
              <button
                type="button"
                className="cartmain__modalClose"
                onClick={() => !addressSaving && setAddAddressOpen(false)}
                aria-label="Close add address dialog"
              >
                <FiX />
              </button>
            </header>

            <form className="cartmain__modalForm" onSubmit={handleSaveNewAddress} noValidate>
              {addressFormError && <p className="cartmain__modalError">{addressFormError}</p>}

              <div className="cartmain__modalField">
                <span>Address Label</span>
                <div className="cartmain__labelPills">
                  {['Home', 'Office', 'Other'].map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      className={`cartmain__labelPill ${addressForm.label === lbl ? 'is-active' : ''}`}
                      onClick={() => setAddressForm((prev) => ({ ...prev, label: lbl }))}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cartmain__modalRow">
                <label className="cartmain__modalField">
                  <span><FiUser /> Full Name</span>
                  <input
                    type="text"
                    value={addressForm.name}
                    onChange={(e) => setAddressForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Recipient full name"
                  />
                </label>
                <label className="cartmain__modalField">
                  <span><FiPhone /> Mobile Number</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={addressForm.phone}
                    onChange={(e) =>
                      setAddressForm((prev) => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                    }
                    placeholder="10-digit mobile number"
                  />
                </label>
              </div>

              <label className="cartmain__modalField">
                <span><FiMapPin /> Street / House Address</span>
                <input
                  type="text"
                  value={addressForm.line}
                  onChange={(e) => setAddressForm((prev) => ({ ...prev, line: e.target.value }))}
                  placeholder="House no., street, landmark, area"
                />
              </label>

              <div className="cartmain__modalThree">
                <label className="cartmain__modalField">
                  <span>City</span>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm((prev) => ({ ...prev, city: e.target.value }))}
                    placeholder="City"
                  />
                </label>
                <label className="cartmain__modalField">
                  <span>State</span>
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm((prev) => ({ ...prev, state: e.target.value }))}
                    placeholder="State"
                  />
                </label>
                <label className="cartmain__modalField">
                  <span>Pincode</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={addressForm.pin}
                    onChange={(e) =>
                      setAddressForm((prev) => ({ ...prev, pin: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                    }
                    placeholder="6-digit"
                  />
                </label>
              </div>

              <div className="cartmain__modalActions">
                <button
                  type="button"
                  className="cartmain__btn cartmain__btn--outline"
                  onClick={() => setAddAddressOpen(false)}
                  disabled={addressSaving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cartmain__checkout cartmain__checkout--small"
                  disabled={addressSaving}
                >
                  <FiCheck /> {addressSaving ? 'Saving...' : 'Save & Select Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      <div className={`cartmain__toast ${toast ? 'cartmain__toast--show' : ''}`} role="status" aria-live="polite">
        <FiCheck className="cartmain__toast-icon" />
        {toast}
      </div>
    </section>
  )
}

export default CartMain
