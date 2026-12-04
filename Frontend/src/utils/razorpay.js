import { clearCartForPaidOrder } from './cart.js'

export const loadRazorpayScript = () => {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true)
  }
  return new Promise((resolve) => {
    const existing = document.querySelector('script[data-razorpay-checkout="true"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.dataset.razorpayCheckout = 'true'
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export const formatPaymentMethod = (method) => {
  if (!method || method === 'Razorpay') return 'Online Payment'
  return method
}

export const formatHubStop = (hub) => {
  if (!hub) return ''
  if (typeof hub === 'string') return hub
  const loc = String(hub.location || hub.hub || hub.name || '').trim()
  const rawDate = String(hub.date || '').trim()
  if (!rawDate) return loc
  const m = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const dateLabel = m ? `${m[3]}/${m[2]}/${m[1].slice(2)}` : rawDate
  return loc ? `${loc} · ${dateLabel}` : dateLabel
}

export const getOrderBadgeMeta = (order) => {
  const ps = order?.paymentStatus || 'Pending'
  const st = String(order?.status || 'Pending')
  if (ps === 'Cancelled') return { label: 'Payment Cancelled', tone: 'cancelled' }
  if (ps === 'Failed') return { label: 'Payment Failed', tone: 'failed' }
  if (
    st === 'Shipped' ||
    st === 'Out for Delivery' ||
    st === 'Delivered' ||
    st === 'Cancelled'
  ) {
    return {
      label: st,
      tone: st.trim().toLowerCase().replace(/\s+/g, '-'),
    }
  }
  if (ps === 'Paid') return { label: 'Paid', tone: 'paid' }
  return { label: st, tone: st.trim().toLowerCase().replace(/\s+/g, '-') }
}

export const canRetryOrderPayment = (order) =>
  Boolean(
    order &&
      (order.paymentStatus === 'Failed' ||
        order.paymentStatus === 'Cancelled' ||
        (order.paymentMethod === 'Razorpay' && order.paymentStatus !== 'Paid'))
  )

export const payForFailedOrder = async ({
  apiUrl,
  order,
  user,
  onSuccess,
  onOrderUpdate,
  onError,
  onUnauthorized,
}) => {
  if (!apiUrl || !order?._id) {
    throw new Error('Unable to initiate payment for this order')
  }

  const scriptReady = await loadRazorpayScript()
  if (!scriptReady || !window.Razorpay) {
    throw new Error('Unable to load payment gateway. Please check your internet connection.')
  }

  const initRes = await fetch(`${apiUrl}/orders/my/${order._id}/razorpay/create-order`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  })
  const initJson = await initRes.json().catch(() => null)

  if (initRes.status === 401 || initRes.status === 403) {
    onUnauthorized?.()
    return
  }

  if (!initRes.ok || !initJson?.success || !initJson?.data?.razorpayOrderId) {
    throw new Error(initJson?.message || 'Unable to start online checkout')
  }

  const rzpData = initJson.data
  const orderLabel = `ORD-${String(order.orderNo || '').padStart(4, '0')}`
  let completed = false

  const recordAttempt = async ({ paymentId = '', paymentStatus = 'Cancelled', reason = '' }) => {
    if (completed) return
    completed = true
    try {
      const res = await fetch(`${apiUrl}/orders/my/${order._id}/razorpay/cancel`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_payment_id: paymentId,
          paymentStatus,
          reason,
        }),
      })
      const json = await res.json().catch(() => null)
      if (json?.success && json?.data) {
        onOrderUpdate?.(json.data)
      }
    } catch {
      /* ignore offline error */
    }
  }

  await new Promise((resolve) => {
    const finish = () => resolve()

    const rzp = new window.Razorpay({
      key: rzpData.keyId,
      amount: rzpData.amount,
      currency: rzpData.currency || 'INR',
      name: 'Devguru Agarbatti',
      description: `Complete Payment for ${orderLabel}`,
      order_id: rzpData.razorpayOrderId,
      prefill: {
        name: order.customerName || user?.name || '',
        email: order.customerEmail || user?.email || '',
        contact: order.customerPhone || user?.phone || '',
      },
      notes: {
        orderId: String(order._id),
        orderNo: orderLabel,
      },
      theme: { color: '#4a1266' },
      modal: {
        ondismiss: () => {
          recordAttempt({
            paymentStatus: 'Cancelled',
            reason: 'Payment cancelled by customer at checkout',
          }).finally(() => {
            onError?.('Payment cancelled. You can retry anytime.')
            finish()
          })
        },
      },
      handler: async (response) => {
        completed = true
        try {
          const verifyRes = await fetch(`${apiUrl}/orders/my/${order._id}/razorpay/verify`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          })
          const verifyJson = await verifyRes.json().catch(() => null)
          if (!verifyRes.ok || !verifyJson?.success || !verifyJson?.data) {
            throw new Error(verifyJson?.message || 'Payment verification failed')
          }
          await clearCartForPaidOrder(apiUrl, verifyJson.data.items)
          onSuccess?.(verifyJson.data, verifyJson.message || 'Payment verified & order placed!')
        } catch (err) {
          onError?.(err?.message || 'Payment verification failed')
        } finally {
          finish()
        }
      },
    })

    rzp.on('payment.failed', (resp) => {
      const desc = resp?.error?.description || 'Payment failed. Please try again.'
      recordAttempt({
        paymentId: resp?.error?.metadata?.payment_id || '',
        paymentStatus: 'Failed',
        reason: desc,
      }).finally(() => {
        onError?.(desc)
        finish()
      })
    })

    rzp.open()
  })
}
