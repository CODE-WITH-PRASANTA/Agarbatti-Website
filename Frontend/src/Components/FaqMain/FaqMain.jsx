import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  FiGrid,
  FiShoppingCart,
  FiTruck,
  FiHelpCircle,
  FiSearch,
  FiPlus,
  FiChevronRight,
  FiHeadphones,
  FiArrowRight,
  FiX,
} from 'react-icons/fi'
import './FaqMain.css'

/* small lotus icon used in several places */
const Lotus = ({ className }) => (
  <svg className={className} viewBox="0 0 64 40" fill="currentColor" aria-hidden="true">
    <path d="M32 2c5 7 8 13 0 26-8-13-5-19 0-26z" />
    <path d="M18 10c6 3 10 9 11 20-9-2-14-9-11-20z" />
    <path d="M46 10c-6 3-10 9-11 20 9-2 14-9 11-20z" />
    <path d="M6 20c7 0 14 4 20 13-10 3-19 0-20-13z" />
    <path d="M58 20c-7 0-14 4-20 13 10 3 19 0 20-13z" />
  </svg>
)

const categories = [
  { id: 'all', label: 'All Questions', icon: <FiGrid /> },
  { id: 'products', label: 'Products', icon: <Lotus className="faqmain__lotus-icon" /> },
  { id: 'orders', label: 'Orders', icon: <FiShoppingCart /> },
  { id: 'delivery', label: 'Delivery', icon: <FiTruck /> },
  { id: 'general', label: 'General', icon: <FiHelpCircle /> },
]

// Edit the questions and answers here
const faqs = [
  {
    id: 1,
    category: 'products',
    question: 'What types of agarbatti products do you offer?',
    answer:
      'We offer a range of agarbatti, dhoop sticks, cones and gift sets in traditional fragrances such as chandan, gulab, kasturi, loban and more. You can browse everything on our Product page.',
  },
  {
    id: 2,
    category: 'general',
    question: 'What makes Devguru Agarbatti special?',
    answer:
      'Our incense is handcrafted with care and devotion, using carefully selected ingredients to give a pure, long-lasting and calming fragrance for your home and prayers.',
  },
  {
    id: 3,
    category: 'products',
    question: 'Are your products suitable for daily पूजा?',
    answer:
      'Yes. Our agarbatti and dhoop are made for daily puja, aarti and meditation. Light a stick, place it in a holder and enjoy the fragrance throughout your prayer.',
  },
  {
    id: 4,
    category: 'orders',
    question: 'How can I place an order?',
    answer:
      'Choose your favourite products, tap Add to cart, then open your cart and complete the checkout. If you need any help, our team is happy to place the order for you.',
  },
  {
    id: 5,
    category: 'orders',
    question: 'Can I place bulk orders?',
    answer:
      'Yes, we accept bulk and festival orders. Please contact us with the products and quantity you need and our team will share the best offer.',
  },
  {
    id: 6,
    category: 'delivery',
    question: 'How long does delivery take?',
    answer:
      'Delivery time depends on your location and the product. You will get the estimated time at checkout, and our team can confirm it for you on request.',
  },
  {
    id: 7,
    category: 'delivery',
    question: 'Which areas do you deliver to?',
    answer:
      'We deliver to many locations. Please contact us with your pin code and we will confirm if delivery is available in your area.',
  },
  {
    id: 8,
    category: 'orders',
    question: 'Can I cancel or change my order?',
    answer:
      'You can change or cancel your order before it is dispatched. Please contact our team as early as possible with your order details.',
  },
  {
    id: 9,
    category: 'products',
    question: 'How should I store my agarbatti?',
    answer:
      'Keep your agarbatti in a cool, dry place inside its original pack, away from moisture and direct sunlight. This keeps the fragrance fresh until the last stick.',
  },
  {
    id: 10,
    category: 'general',
    question: 'How can I contact your team?',
    answer:
      'Use the Contact page to send us a message, or tap the Contact Us button on this page. Our team is always happy to help with any question.',
  },
]

const pad = (n) => String(n).padStart(2, '0')

const FaqMain = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return faqs.filter((item) => {
      const matchCategory = activeCategory === 'all' || item.category === activeCategory
      const matchQuery =
        !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
      return matchCategory && matchQuery
    })
  }, [activeCategory, query])

  const activeLabel = categories.find((c) => c.id === activeCategory)?.label

  const handleCategory = (id) => {
    setActiveCategory(id)
    setOpenId(null)
  }

  const toggle = (id) => setOpenId((prev) => (prev === id ? null : id))

  return (
    <section className="faqmain">
      <div className="faqmain__container">
        {/* ---------- Heading ---------- */}
        <div className="faqmain__head">
          <span className="faqmain__eyebrow">
            <span className="faqmain__eyebrow-line" />
            Help &amp; Support
            <span className="faqmain__eyebrow-line" />
          </span>
          <h2 className="faqmain__title">
            Everything You Want To <span className="faqmain__title-gold">Know</span>
          </h2>
          <p className="faqmain__lead">
            Discover answers to your questions and learn more about our traditional fragrance
            collection.
          </p>
        </div>

        <div className="faqmain__layout">
          {/* ---------- Topics ---------- */}
          <aside className="faqmain__topics">
            <div className="faqmain__topics-head">
              <Lotus className="faqmain__topics-lotus" />
              <span className="faqmain__topics-eyebrow">Explore Topics</span>
              <h3 className="faqmain__topics-title">How Can We Help?</h3>
            </div>

            <ul className="faqmain__topics-list">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    className={`faqmain__topic ${
                      activeCategory === cat.id ? 'faqmain__topic--active' : ''
                    }`}
                    onClick={() => handleCategory(cat.id)}
                    aria-pressed={activeCategory === cat.id}
                  >
                    <span className="faqmain__topic-icon">{cat.icon}</span>
                    <span className="faqmain__topic-label">{cat.label}</span>
                    <span className="faqmain__topic-arrow">
                      <FiChevronRight />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          {/* ---------- Help card ---------- */}
          <div className="faqmain__help">
            <span className="faqmain__help-icon">
              <FiHeadphones />
            </span>
            <div className="faqmain__help-text">
              <h4 className="faqmain__help-title">Still Have Questions?</h4>
              <p className="faqmain__help-desc">
                Our team is always happy to help you with your questions.
              </p>
              <Link to="/contact" className="faqmain__help-btn">
                Contact Us <FiArrowRight />
              </Link>
            </div>
            <Lotus className="faqmain__help-lotus" />
          </div>

          {/* ---------- Questions ---------- */}
          <div className="faqmain__panel">
            <div className="faqmain__panel-head">
              <div className="faqmain__panel-info">
                <span className="faqmain__panel-eyebrow">Find Your Answers</span>
                <h3 className="faqmain__panel-title">{activeLabel}</h3>
                <span className="faqmain__panel-count">
                  {filtered.length} question{filtered.length === 1 ? '' : 's'} available
                </span>
              </div>

              <label className="faqmain__search">
                <FiSearch className="faqmain__search-icon" />
                <input
                  type="text"
                  className="faqmain__search-input"
                  placeholder="Search your question..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setOpenId(null)
                  }}
                  aria-label="Search your question"
                />
                {query && (
                  <button
                    type="button"
                    className="faqmain__search-clear"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
              </label>
            </div>

            {filtered.length > 0 ? (
              <ul className="faqmain__list">
                {filtered.map((item, i) => {
                  const isOpen = openId === item.id
                  return (
                    <li
                      key={item.id}
                      className={`faqmain__item ${isOpen ? 'faqmain__item--open' : ''}`}
                    >
                      <button
                        type="button"
                        className="faqmain__question"
                        onClick={() => toggle(item.id)}
                        aria-expanded={isOpen}
                        aria-controls={`faqmain-answer-${item.id}`}
                        id={`faqmain-question-${item.id}`}
                      >
                        <span className="faqmain__num">{pad(i + 1)}</span>
                        <span className="faqmain__q-text">{item.question}</span>
                        <span className="faqmain__toggle">
                          <FiPlus />
                        </span>
                      </button>

                      <div
                        className="faqmain__answer"
                        id={`faqmain-answer-${item.id}`}
                        role="region"
                        aria-labelledby={`faqmain-question-${item.id}`}
                      >
                        <div className="faqmain__answer-inner">
                          <p className="faqmain__answer-text">{item.answer}</p>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="faqmain__empty">
                <FiSearch className="faqmain__empty-icon" />
                <h4 className="faqmain__empty-title">No questions found</h4>
                <p className="faqmain__empty-text">
                  Try a different word, or ask our team directly.
                </p>
                <button
                  type="button"
                  className="faqmain__empty-btn"
                  onClick={() => {
                    setQuery('')
                    setActiveCategory('all')
                  }}
                >
                  Show all questions
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Get in touch ---------- */}
      <div className="faqmain__cta">
        <Lotus className="faqmain__cta-lotus faqmain__cta-lotus--left" />
        <Lotus className="faqmain__cta-lotus faqmain__cta-lotus--right" />

        <div className="faqmain__cta-inner">
          <div className="faqmain__cta-text">
            <span className="faqmain__cta-eyebrow">We would love to hear from you</span>
            <h3 className="faqmain__cta-title">
              Need A Little More <span className="faqmain__cta-gold">Guidance?</span>
            </h3>
            <p className="faqmain__cta-desc">
              Whether you are looking for the perfect fragrance or need help with an order, our
              team is just a message away.
            </p>
          </div>

          <Link to="/contact" className="faqmain__cta-btn">
            Get In Touch <FiArrowRight />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default FaqMain