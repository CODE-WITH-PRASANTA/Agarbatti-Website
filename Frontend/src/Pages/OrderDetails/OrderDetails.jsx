import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiArrowRight,
  FiBox,
  FiCalendar,
  FiCheck,
  FiCreditCard,
  FiMapPin,
  FiPhone,
  FiShoppingBag,
  FiAlertCircle,
  FiTruck,
  FiUser,
} from 'react-icons/fi'
import {
  canRetryOrderPayment,
  formatHubStop,
  formatPaymentMethod,
  getOrderBadgeMeta,
  payForFailedOrder,
} from '../../utils/razorpay.js'
import AccountSidebar from '../../Components/AccountSidebar/AccountSidebar.jsx'
import './OrderDetails.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const ACCOUNT_KEY = 'devguruAccountUser'

const readAccountUser = () => {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const resolveMediaUrl = (path) => {
  if (!path) return ''
  if (/^(https?:|blob:|data:)/i.test(path)) return path
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

const formatOrderNo = (ord) => `ORD-${String(ord?.orderNo || '').padStart(4, '0')}`

const getOrderStep = (status) => {
  if (status === 'Delivered') return 3
  if (status === 'Out for Delivery') return 2
  if (status === 'Shipped') return 1
  return 0
}

const formatShipDate = (dateStr) => {
  if (!dateStr) return ''
  if (dateStr === 'Today' || dateStr === 'Tomorrow') return dateStr
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const TIMELINE_STEPS = ['Order Placed', 'Shipped', 'Out for Delivery', 'Delivered']

const OrderDetails = () => {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const initialOrder =
    location.state?.order && location.state.order._id === id
      ? location.state.order
      : null

  const [order, setOrder] = useState(initialOrder)
  const [accountUser, setAccountUser] = useState(readAccountUser)
  const [loading, setLoading] = useState(Boolean(API_URL && !initialOrder))
  const [error, setError] = useState('')
  const [paying, setPaying] = useState(false)
  const [payNotice, setPayNotice] = useState('')
  const [payError, setPayError] = useState('')

  useEffect(() => {
    if (!API_URL || !id) return undefined
    let active = true

    fetch(`${API_URL}/auth/me`, { credentials: 'include' })
      .then((res) => res.json().catch(() => null))
      .then((meJson) => {
        if (!active || !meJson?.success || !meJson?.data) return
        setAccountUser(meJson.data)
        try {
          localStorage.setItem(ACCOUNT_KEY, JSON.stringify(meJson.data))
        } catch {
          /* ignore */
        }
      })
      .catch(() => {
        /* ignore */
      })

    fetch(`${API_URL}/orders/my/${id}`, { credentials: 'include', cache: 'no-store' })
      .then(async (res) => {
        if (!active) return
        if (res.status === 401 || res.status === 403) {
          navigate(`/login?redirect=/orders/${id}`, { replace: true })
          return
        }
        const result = await res.json().catch(() => null)
        if (!res.ok || !result?.success || !result?.data) {
          throw new Error(result?.message || 'Order not found')
        }
        setOrder(result.data)
        setError('')
      })
      .catch((err) => {
        if (active && !initialOrder) {
          setError(err?.message || 'Unable to load order details')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, initialOrder, navigate])

  const sidebarUser = accountUser || {
    name: order?.customerName || 'Customer',
    email: order?.customerEmail || '',
  }

  if (loading) {
    return (
      <section className="orderdetails">
        <div className="orderdetails__layout">
          <AccountSidebar user={sidebarUser} activeKey="orders" />
          <div className="orderdetails__main">
            <div className="orderdetails__state">Loading order details...</div>
          </div>
        </div>
      </section>
    )
  }

  if (error || !order) {
    return (
      <section className="orderdetails">
        <div className="orderdetails__layout">
          <AccountSidebar user={sidebarUser} activeKey="orders" />
          <div className="orderdetails__main">
            <div className="orderdetails__state">
              <FiAlertCircle className="orderdetails__stateIcon" />
              <h2>{error || 'Order not found'}</h2>
              <Link to="/profile?tab=orders" className="orderdetails__backBtn">
                <FiArrowLeft /> Back to My Orders
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const badgeMeta = getOrderBadgeMeta(order)
  const paymentMethodLabel = formatPaymentMethod(order.paymentMethod)
  const isCancelledOrFailed =
    order.paymentStatus === 'Cancelled' ||
    order.paymentStatus === 'Failed' ||
    order.status === 'Cancelled'
  const canPayNow = canRetryOrderPayment(order)
  const currentStep = getOrderStep(order.status)
  const totalQty = (order.items || []).reduce((s, it) => s + (Number(it.qty) || 1), 0)

  const handlePayNow = async () => {
    if (paying) return
    setPayError('')
    setPayNotice('')
    setPaying(true)
    try {
      await payForFailedOrder({
        apiUrl: API_URL,
        order,
        user: sidebarUser,
        onUnauthorized: () => navigate(`/login?redirect=/orders/${id}`),
        onOrderUpdate: (updated) => {
          if (updated?._id) setOrder(updated)
        },
        onSuccess: (updated, msg) => {
          if (updated?._id) setOrder(updated)
          setPayNotice(msg || 'Payment verified and your order has been placed!')
        },
        onError: (msg) => {
          setPayError(msg || 'Payment was not completed.')
        },
      })
    } catch (err) {
      setPayError(err?.message || 'Unable to start online checkout')
    } finally {
      setPaying(false)
    }
  }

  return (
    <section className="orderdetails">
      <div className="orderdetails__layout">
        <AccountSidebar user={sidebarUser} activeKey="orders" />

        <div className="orderdetails__main">
          {/* Top Navigation & Header Card */}
          <div className="orderdetails__topActions">
            <Link to="/profile?tab=orders" className="orderdetails__backLink">
              <FiArrowLeft /> Back to My Orders
            </Link>
            <Link to="/product" className="orderdetails__shopLink">
              <FiShoppingBag /> Continue Shopping
            </Link>
          </div>

          <header className="orderdetails__hero">
            <div>
              <span className="orderdetails__eyebrow">Order Summary &amp; Tracking</span>
              <h1 className="orderdetails__title">{formatOrderNo(order)}</h1>
              <p className="orderdetails__date">
                <FiCalendar /> Placed on{' '}
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}{' '}
                at{' '}
                {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            <div className="orderdetails__badges">
              <span className={`orderdetails__payPill is-${badgeMeta.tone}`}>
                {badgeMeta.label}
              </span>
            </div>
          </header>

        {payNotice && (
          <div className="orderdetails__successBanner" role="status">
            <FiCheck className="orderdetails__cancelIcon" />
            <div>
              <strong>Order Placed Successfully</strong>
              <p>{payNotice}</p>
            </div>
          </div>
        )}

        {payError && (
          <div className="orderdetails__cancelBanner" role="alert">
            <FiAlertCircle className="orderdetails__cancelIcon" />
            <div>
              <strong>Payment Not Completed</strong>
              <p>{payError}</p>
            </div>
          </div>
        )}

        {/* Timeline or Payment Cancel Banner */}
        {isCancelledOrFailed ? (
          <div className="orderdetails__cancelBanner">
            <FiAlertCircle className="orderdetails__cancelIcon" />
            <div className="orderdetails__cancelContent">
              <strong>
                {order.paymentStatus === 'Failed'
                  ? 'Payment Failed'
                  : order.paymentStatus === 'Cancelled'
                    ? 'Payment Cancelled'
                    : 'Order Cancelled'}
              </strong>
              <p>
                {order.notes ||
                  'This payment was cancelled before completion. No amount was charged to your account.'}
              </p>
            </div>
            {canPayNow && (
              <button
                type="button"
                className="orderdetails__payBtn"
                disabled={paying}
                onClick={handlePayNow}
              >
                {paying
                  ? 'Opening Payment...'
                  : `Pay ₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}`}
              </button>
            )}
          </div>
        ) : (
          <div className="orderdetails__timelineCard">
            <ol className="orderdetails__timeline">
              {TIMELINE_STEPS.map((label, idx) => {
                const done = idx <= currentStep
                const isCurrent = idx === currentStep
                let sub = ''
                if (label === 'Order Placed' && order.createdAt) {
                  sub = new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                }
                if (label === 'Shipped' && order.shippedDate) sub = formatShipDate(order.shippedDate)
                if (label === 'Out for Delivery') {
                  if (order.deliveryDate) sub = formatShipDate(order.deliveryDate)
                  else if (order.agentNo) sub = `Agent ${order.agentNo}`
                }
                return (
                  <li
                    key={label}
                    className={`orderdetails__step${done ? ' is-done' : ''}${
                      isCurrent ? ' is-current' : ''
                    }`}
                  >
                    <span className="orderdetails__stepDot">
                      {done ? <FiCheck /> : idx + 1}
                    </span>
                    <div className="orderdetails__stepText">
                      <strong>{label}</strong>
                      {sub && <small className="orderdetails__stepSub">{sub}</small>}
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        )}

        {!isCancelledOrFailed &&
          (order.shippedDate ||
            order.expectedDeliveryDate ||
            order.currentCourierHub ||
            order.postalId ||
            (Array.isArray(order.nearestHubs) && order.nearestHubs.length > 0) ||
            order.deliveryDate ||
            order.agentNo ||
            order.agentNumber ||
            order.status === 'Shipped' ||
            order.status === 'Out for Delivery') && (
          <div className="orderdetails__card orderdetails__trackingCard">
            <h2 className="orderdetails__cardTitle orderdetails__trackCardTitle">
              <FiTruck /> Shipment &amp; Delivery Tracking
            </h2>

            {(order.currentCourierHub ||
              order.postalId ||
              order.shippedDate ||
              order.expectedDeliveryDate) && (
              <div className="orderdetails__trackGrid">
                {order.currentCourierHub && (
                  <div className="orderdetails__trackStat">
                    <span>Current Courier Hub</span>
                    <strong>{order.currentCourierHub}</strong>
                  </div>
                )}
                {order.postalId && (
                  <div className="orderdetails__trackStat">
                    <span>Tracking ID</span>
                    <code>{order.postalId}</code>
                  </div>
                )}
                {order.shippedDate && (
                  <div className="orderdetails__trackStat">
                    <span>Shipped Date</span>
                    <strong>{formatShipDate(order.shippedDate)}</strong>
                  </div>
                )}
                {order.expectedDeliveryDate && (
                  <div className="orderdetails__trackStat">
                    <span>Expected Delivery</span>
                    <strong>{formatShipDate(order.expectedDeliveryDate)}</strong>
                  </div>
                )}
              </div>
            )}

            {Array.isArray(order.nearestHubs) && order.nearestHubs.length > 0 && (() => {
              const hubLabels = order.nearestHubs.map(formatHubStop).filter(Boolean)
              if (hubLabels.length === 0) return null
              return (
                <div className="orderdetails__hubsWrap">
                  <span className="orderdetails__hubsLabel">Nearest Hubs</span>
                  <ol className="orderdetails__hubsList">
                    {hubLabels.map((label, idx) => (
                      <li key={`${label}-${idx}`} className="orderdetails__hubNode">
                        <span className="orderdetails__hubPill">
                          <span className="orderdetails__hubNum">{idx + 1}</span>
                          <span>{label}</span>
                        </span>
                        {idx < hubLabels.length - 1 && (
                          <FiArrowRight className="orderdetails__hubArrow" aria-hidden="true" />
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )
            })()}

            {(order.deliveryDate ||
              order.agentNo ||
              order.agentNumber ||
              order.status === 'Out for Delivery') && (
              <div className="orderdetails__agentBox">
                <div className="orderdetails__agentHead">
                  <FiUser />
                  <strong>Out for Delivery — Agent Details</strong>
                </div>
                <div className="orderdetails__agentGrid">
                  {order.deliveryDate && (
                    <div>
                      <span>Date of Delivery</span>
                      <strong>{formatShipDate(order.deliveryDate)}</strong>
                    </div>
                  )}
                  <div>
                    <span>Agent No.</span>
                    <strong>{order.agentNo || 'Assigned soon'}</strong>
                  </div>
                  <div>
                    <span>Agent Contact Number</span>
                    {order.agentNumber ? (
                      <a href={`tel:${order.agentNumber}`} className="orderdetails__agentPhone">
                        <FiPhone /> {order.agentNumber}
                      </a>
                    ) : (
                      <strong>Available on dispatch</strong>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Two Column Main Grid */}
        <div className="orderdetails__grid">
          {/* Left Column: Items & Delivery Address */}
          <div className="orderdetails__left">
            <div className="orderdetails__card">
              <h2 className="orderdetails__cardTitle">
                <FiBox /> Items Ordered ({totalQty} {totalQty === 1 ? 'item' : 'items'})
              </h2>

              <ul className="orderdetails__itemList">
                {(order.items || []).map((it, idx) => {
                  const thumb = resolveMediaUrl(it.image)
                  return (
                    <li key={`${order._id}-item-${idx}`} className="orderdetails__item">
                      <div className="orderdetails__itemLeft">
                        <div className="orderdetails__thumb">
                          {thumb ? <img src={thumb} alt={it.name} /> : <FiBox />}
                        </div>
                        <div className="orderdetails__itemInfo">
                          {it.slug ? (
                            <Link to={`/product/${it.slug}`} className="orderdetails__itemName">
                              {it.name}
                            </Link>
                          ) : (
                            <strong className="orderdetails__itemName">{it.name}</strong>
                          )}
                          <span className="orderdetails__itemMeta">
                            {it.fragrance || 'Natural'} · Qty {it.qty} × ₹
                            {Number(it.price || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      <strong className="orderdetails__itemTotal">
                        ₹{Number(it.total || 0).toLocaleString('en-IN')}
                      </strong>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="orderdetails__card">
              <h2 className="orderdetails__cardTitle">
                <FiMapPin /> Delivery Address
              </h2>
              <div className="orderdetails__addrBox">
                <strong className="orderdetails__addrName">{order.customerName}</strong>
                <p className="orderdetails__addrPhone">
                  <FiPhone /> +91 {order.customerPhone}
                </p>
                <p className="orderdetails__addrText">
                  {order.shippingAddress?.line}, {order.shippingAddress?.city},{' '}
                  {order.shippingAddress?.state} —{' '}
                  <strong>{order.shippingAddress?.pin}</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Price & Payment Summary */}
          <aside className="orderdetails__summary">
            <div className="orderdetails__card">
              <h2 className="orderdetails__cardTitle">
                <FiCreditCard /> Payment &amp; Price Summary
              </h2>

              <div className="orderdetails__payMeta">
                <div>
                  <span>Payment Method</span>
                  <strong>{paymentMethodLabel}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <span className={`orderdetails__payPill is-${badgeMeta.tone}`}>
                    {badgeMeta.label}
                  </span>
                </div>
                {order.razorpayOrderId && (
                  <div className="orderdetails__monoRow">
                    <span>Order Reference ID</span>
                    <code>{order.razorpayOrderId}</code>
                  </div>
                )}
                {order.razorpayPaymentId && (
                  <div className="orderdetails__monoRow">
                    <span>Payment ID</span>
                    <code>{order.razorpayPaymentId}</code>
                  </div>
                )}
              </div>

              <div className="orderdetails__totals">
                <div>
                  <span>Subtotal</span>
                  <span>
                    ₹{Number(order.subtotal || order.totalAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                {Number(order.discount) > 0 && (
                  <div className="is-discount">
                    <span>
                      Coupon Discount{order.couponCode ? ` (${order.couponCode})` : ''}
                    </span>
                    <span>− ₹{Number(order.discount).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div>
                  <span>Delivery Charges</span>
                  <span className={Number(order.shippingFee) === 0 ? 'is-free' : ''}>
                    {Number(order.shippingFee) > 0
                      ? `₹${Number(order.shippingFee).toLocaleString('en-IN')}`
                      : 'Free'}
                  </span>
                </div>
                <div className="is-grand">
                  <strong>Total Payable</strong>
                  <strong>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</strong>
                </div>
              </div>

              {canPayNow && (
                <button
                  type="button"
                  className="orderdetails__payBtn orderdetails__payBtn--full"
                  disabled={paying}
                  onClick={handlePayNow}
                >
                  {paying
                    ? 'Opening Payment...'
                    : `Pay ₹${Number(order.totalAmount || 0).toLocaleString('en-IN')} & Place Order`}
                </button>
              )}
            </div>
          </aside>
        </div>
        </div>
      </div>
    </section>
  )
}

export default OrderDetails
