import React, { useEffect, useRef, useState } from 'react'
import {
  FaBoxOpen,
  FaShoppingCart,
  FaUsers,
  FaRupeeSign,
  FaArrowUp,
} from 'react-icons/fa'
import { GiMoneyStack } from 'react-icons/gi'
import './DashboardMain.css'

const STATS = [
  {
    id: 'products',
    label: 'Total Products',
    value: 248,
    prefix: '',
    growth: 12,
    theme: 'green',
    icon: <FaBoxOpen />,
    watermark: <FaBoxOpen />,
  },
  {
    id: 'orders',
    label: 'Total Orders',
    value: 186,
    prefix: '',
    growth: 18,
    theme: 'amber',
    icon: <FaShoppingCart />,
    watermark: <FaShoppingCart />,
  },
  {
    id: 'customers',
    label: 'Total Customers',
    value: 1240,
    prefix: '',
    growth: 10,
    theme: 'blue',
    icon: <FaUsers />,
    watermark: <FaUsers />,
  },
  {
    id: 'revenue',
    label: 'Total Revenue',
    value: 248500,
    prefix: '₹',
    growth: 8,
    theme: 'purple',
    icon: <GiMoneyStack />,
    watermark: <FaRupeeSign />,
  },
]

const DURATION = 1800

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

const formatNumber = (n) => new Intl.NumberFormat('en-IN').format(n)

const DashboardMain = () => {
  const [progress, setProgress] = useState(0)
  const rafRef = useRef(null)

  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion) {
      setProgress(1)
      return undefined
    }

    let start = null

    const tick = (timestamp) => {
      if (start === null) start = timestamp
      const elapsed = timestamp - start
      const t = Math.min(elapsed / DURATION, 1)
      setProgress(easeOutCubic(t))
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <section className="DashboardMain">
      <div className="DashboardMain-grid">
        {STATS.map((stat, index) => (
          <article
            key={stat.id}
            className={`DashboardMain-card DashboardMain-card--${stat.theme}`}
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <span className="DashboardMain-watermark" aria-hidden="true">
              {stat.watermark}
            </span>

            <div className="DashboardMain-iconBox">{stat.icon}</div>

            <div className="DashboardMain-content">
              <p className="DashboardMain-label">{stat.label}</p>
              <div className="DashboardMain-row">
                <h3 className="DashboardMain-value">
                  {stat.prefix}
                  {formatNumber(Math.round(stat.value * progress))}
                </h3>
                <span className="DashboardMain-badge">
                  <FaArrowUp className="DashboardMain-badgeIcon" />+
                  {Math.round(stat.growth * progress)}%
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default DashboardMain