import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FaChartBar, FaChartPie, FaChevronDown, FaPlus } from 'react-icons/fa'
import bannerImage from '../../assets/Devguru.png'
import './DashboardTwo.css'

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const RANGES = {
  '3': {
    label: 'Last 3 Months',
    points: [
      { label: 'Sep', value: 84000 },
      { label: 'Oct', value: 132000 },
      { label: 'Nov', value: 138500 },
    ],
  },
  '6': {
    label: 'Last 6 Months',
    points: [
      { label: 'Jun', value: 40000 },
      { label: 'Jul', value: 58000 },
      { label: 'Aug', value: 88000 },
      { label: 'Sep', value: 84000 },
      { label: 'Oct', value: 132000 },
      { label: 'Nov', value: 138500 },
    ],
  },
  '12': {
    label: 'Last 12 Months',
    points: [
      { label: 'Dec', value: 22000 },
      { label: 'Jan', value: 30000 },
      { label: 'Feb', value: 26000 },
      { label: 'Mar', value: 35000 },
      { label: 'Apr', value: 31000 },
      { label: 'May', value: 46000 },
      { label: 'Jun', value: 40000 },
      { label: 'Jul', value: 58000 },
      { label: 'Aug', value: 88000 },
      { label: 'Sep', value: 84000 },
      { label: 'Oct', value: 132000 },
      { label: 'Nov', value: 138500 },
    ],
  },
}

const Y_MAX = 200000
const Y_TICKS = [
  { value: 0, label: '0' },
  { value: 50000, label: '50K' },
  { value: 100000, label: '1L' },
  { value: 150000, label: '1.5L' },
  { value: 200000, label: '2L' },
]

const ORDER_STATUS = [
  { id: 'delivered', label: 'Delivered', value: 118, color: '#16a34a' },
  { id: 'shipped', label: 'Shipped', value: 18, color: '#1e9bf0' },
  { id: 'processing', label: 'Processing', value: 42, color: '#fbbf24' },
  { id: 'cancelled', label: 'Cancelled', value: 8, color: '#c026d3' },
]

const LEGEND_ORDER = ['delivered', 'processing', 'shipped', 'cancelled']

const formatRupee = (n) => `₹${new Intl.NumberFormat('en-IN').format(n)}`

/* ------------------------------------------------------------------ */
/* Smooth (monotone cubic) path                                        */
/* ------------------------------------------------------------------ */

const buildSmoothPath = (pts) => {
  const n = pts.length
  if (n < 2) return ''

  const dx = []
  const ms = []
  for (let i = 0; i < n - 1; i += 1) {
    dx.push(pts[i + 1].x - pts[i].x)
    ms.push((pts[i + 1].y - pts[i].y) / dx[i])
  }

  const t = new Array(n)
  t[0] = ms[0]
  t[n - 1] = ms[n - 2]
  for (let i = 1; i < n - 1; i += 1) {
    t[i] = ms[i - 1] * ms[i] <= 0 ? 0 : (ms[i - 1] + ms[i]) / 2
  }

  for (let i = 0; i < n - 1; i += 1) {
    if (ms[i] === 0) {
      t[i] = 0
      t[i + 1] = 0
    } else {
      const a = t[i] / ms[i]
      const b = t[i + 1] / ms[i]
      const s = a * a + b * b
      if (s > 9) {
        const k = 3 / Math.sqrt(s)
        t[i] = k * a * ms[i]
        t[i + 1] = k * b * ms[i]
      }
    }
  }

  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < n - 1; i += 1) {
    const h = dx[i] / 3
    d += ` C ${pts[i].x + h} ${pts[i].y + t[i] * h}, ${pts[i + 1].x - h} ${
      pts[i + 1].y - t[i + 1] * h
    }, ${pts[i + 1].x} ${pts[i + 1].y}`
  }
  return d
}

/* ------------------------------------------------------------------ */
/* Sales chart                                                         */
/* ------------------------------------------------------------------ */

const PAD = { top: 44, right: 26, bottom: 28, left: 42 }

const DashboardTwoChart = ({ points }) => {
  const wrapRef = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [active, setActive] = useState(points.length - 1)

  useEffect(() => {
    setActive(points.length - 1)
  }, [points])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { w, h } = size
  const innerW = Math.max(w - PAD.left - PAD.right, 10)
  const innerH = Math.max(h - PAD.top - PAD.bottom, 10)
  const baseY = PAD.top + innerH

  const coords = useMemo(
    () =>
      points.map((p, i) => ({
        x: PAD.left + (i * innerW) / (points.length - 1),
        y: PAD.top + innerH - (p.value / Y_MAX) * innerH,
      })),
    [points, innerW, innerH]
  )

  const linePath = useMemo(() => buildSmoothPath(coords), [coords])
  const areaPath = coords.length
    ? `${linePath} L ${coords[coords.length - 1].x} ${baseY} L ${coords[0].x} ${baseY} Z`
    : ''

  const handleMove = (e) => {
    const rect = wrapRef.current.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const x = clientX - rect.left
    let best = 0
    let bestDist = Infinity
    coords.forEach((c, i) => {
      const dist = Math.abs(c.x - x)
      if (dist < bestDist) {
        bestDist = dist
        best = i
      }
    })
    setActive(best)
  }

  const labelStep = innerW / points.length < 40 ? 2 : 1
  const activePoint = coords[active]
  const tipLeft = activePoint
    ? Math.min(Math.max(activePoint.x, 52), Math.max(w - 52, 52))
    : 0

  return (
    <div
      className="DashboardTwo-chartWrap"
      ref={wrapRef}
      onMouseMove={handleMove}
      onTouchStart={handleMove}
      onTouchMove={handleMove}
      onMouseLeave={() => setActive(points.length - 1)}
    >
      {w > 0 && h > 0 && (
        <>
          <svg
            className="DashboardTwo-chartSvg"
            width={w}
            height={h}
            role="img"
            aria-label="Sales overview line chart"
          >
            <defs>
              <linearGradient id="DashboardTwo-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22a559" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#22a559" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {Y_TICKS.map((tick) => {
              const y = PAD.top + innerH - (tick.value / Y_MAX) * innerH
              return (
                <g key={tick.label}>
                  <line
                    className="DashboardTwo-gridLine"
                    x1={PAD.left}
                    x2={w - PAD.right + 6}
                    y1={y}
                    y2={y}
                  />
                  <text
                    className="DashboardTwo-axisText"
                    x={PAD.left - 10}
                    y={y + 4}
                    textAnchor="end"
                  >
                    {tick.label}
                  </text>
                </g>
              )
            })}

            {points.map((p, i) =>
              i % labelStep === 0 || i === points.length - 1 ? (
                <text
                  key={p.label + i}
                  className="DashboardTwo-axisText"
                  x={coords[i].x}
                  y={h - 6}
                  textAnchor="middle"
                >
                  {p.label}
                </text>
              ) : null
            )}

            <g key={points.length + '-' + points[0].label}>
              <path className="DashboardTwo-area" d={areaPath} fill="url(#DashboardTwo-area)" />
              <path
                className="DashboardTwo-line"
                d={linePath}
                pathLength="1"
                fill="none"
              />
            </g>

            {activePoint && (
              <>
                <line
                  className="DashboardTwo-guide"
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={activePoint.y}
                  y2={baseY}
                />
                <circle
                  className="DashboardTwo-dotHalo"
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="11"
                />
                <circle
                  className="DashboardTwo-dot"
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="6"
                />
              </>
            )}
          </svg>

          {activePoint && (
            <div
              className="DashboardTwo-tooltip"
              style={{ left: tipLeft, top: activePoint.y - 14 }}
            >
              <span className="DashboardTwo-tooltipValue">
                {formatRupee(points[active].value)}
              </span>
              <span
                className="DashboardTwo-tooltipArrow"
                style={{ left: `calc(50% + ${activePoint.x - tipLeft}px)` }}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Order status donut                                                  */
/* ------------------------------------------------------------------ */

const RADIUS = 77
const STROKE = 38
const CIRC = 2 * Math.PI * RADIUS
const GAP = 3

const DashboardTwoDonut = () => {
  const [mounted, setMounted] = useState(false)
  const [hovered, setHovered] = useState(null)

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const total = ORDER_STATUS.reduce((sum, s) => sum + s.value, 0)

  let offset = 0
  const segments = ORDER_STATUS.map((s) => {
    const full = (s.value / total) * CIRC
    const len = Math.max(full - GAP, 0)
    const seg = { ...s, len, offset }
    offset += full
    return seg
  })

  const hoveredItem = ORDER_STATUS.find((s) => s.id === hovered)

  return (
    <div className="DashboardTwo-statusBody">
      <div className="DashboardTwo-donut">
        <svg viewBox="0 0 200 200" className="DashboardTwo-donutSvg" role="img" aria-label="Order status donut chart">
          <g transform="rotate(-90 100 100)">
            {segments.map((s) => (
              <circle
                key={s.id}
                className="DashboardTwo-donutSegment"
                cx="100"
                cy="100"
                r={RADIUS}
                fill="none"
                stroke={s.color}
                strokeWidth={hovered === s.id ? STROKE + 6 : STROKE}
                strokeDasharray={`${mounted ? s.len : 0} ${CIRC}`}
                strokeDashoffset={-s.offset - GAP / 2}
                opacity={hovered && hovered !== s.id ? 0.45 : 1}
                onMouseEnter={() => setHovered(s.id)}
                onMouseLeave={() => setHovered(null)}
              />
            ))}
          </g>
        </svg>

        <div className="DashboardTwo-donutCenter">
          <span className="DashboardTwo-donutNumber">
            {hoveredItem ? hoveredItem.value : total}
          </span>
          <span className="DashboardTwo-donutLabel">
            {hoveredItem ? hoveredItem.label : 'Total'}
          </span>
        </div>
      </div>

      <ul className="DashboardTwo-legend">
        {LEGEND_ORDER.map((id) => {
          const item = ORDER_STATUS.find((s) => s.id === id)
          return (
            <li
              key={id}
              className={`DashboardTwo-legendItem${
                hovered === id ? ' DashboardTwo-legendItem--active' : ''
              }`}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
            >
              <span
                className="DashboardTwo-legendDot"
                style={{ background: item.color }}
              />
              <span className="DashboardTwo-legendLabel">{item.label}</span>
              <span className="DashboardTwo-legendValue">{item.value}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

const DashboardTwo = () => {
  const [range, setRange] = useState('6')
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <section className="DashboardTwo">
      <div className="DashboardTwo-grid">
      {/* Sales Overview */}
      <div className="DashboardTwo-card DashboardTwo-sales">
        <div className="DashboardTwo-head">
          <h3 className="DashboardTwo-title">
            <span className="DashboardTwo-titleIcon DashboardTwo-titleIcon--green">
              <FaChartBar />
            </span>
            Sales Overview
          </h3>

          <div className="DashboardTwo-select" ref={menuRef}>
            <button
              type="button"
              className="DashboardTwo-selectBtn"
              onClick={() => setOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={open}
            >
              {RANGES[range].label}
              <FaChevronDown
                className={`DashboardTwo-selectIcon${open ? ' DashboardTwo-selectIcon--open' : ''}`}
              />
            </button>

            {open && (
              <ul className="DashboardTwo-menu" role="listbox">
                {Object.entries(RANGES).map(([key, r]) => (
                  <li key={key}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={range === key}
                      className={`DashboardTwo-menuItem${
                        range === key ? ' DashboardTwo-menuItem--active' : ''
                      }`}
                      onClick={() => {
                        setRange(key)
                        setOpen(false)
                      }}
                    >
                      {r.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <DashboardTwoChart points={RANGES[range].points} />
      </div>

      {/* Order Status */}
      <div className="DashboardTwo-card DashboardTwo-status">
        <div className="DashboardTwo-head">
          <h3 className="DashboardTwo-title">
            <span className="DashboardTwo-titleIcon DashboardTwo-titleIcon--teal">
              <FaChartPie />
            </span>
            Order Status
          </h3>
        </div>
        <DashboardTwoDonut />
      </div>

      {/* Promo banner */}
      <div
        className="DashboardTwo-banner"
        style={{ backgroundImage: `url(${bannerImage})` }}
      >
        <div className="DashboardTwo-bannerShade" />
        <div className="DashboardTwo-bannerContent">
          <h2 className="DashboardTwo-bannerTitle">
            Bring Home
            <span className="DashboardTwo-bannerGold">Divine Fragrance</span>
          </h2>

          <div className="DashboardTwo-bannerDivider" aria-hidden="true">
            <span className="DashboardTwo-bannerLine" />
            <span className="DashboardTwo-bannerDiamond" />
            <span className="DashboardTwo-bannerLine" />
          </div>

          <p className="DashboardTwo-bannerText">
            Manage your products
            <br />
            and orders with ease
          </p>

          <button type="button" className="DashboardTwo-bannerBtn">
            Add Product
            <FaPlus className="DashboardTwo-bannerBtnIcon" />
          </button>
        </div>
      </div>
      </div>
    </section>
  )
}

export default DashboardTwo