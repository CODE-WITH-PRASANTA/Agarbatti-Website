import React, { useEffect, useRef, useState } from 'react'
import './BlogDetailsMain.css'

import heroSpiritual from '../../assets/bestsellers-1.jpeg'
import meditationImg from '../../assets/bestsellers-2.jpeg'
import diyaImg from '../../assets/bestsellers-3.jpeg'
import incenseImg from '../../assets/Product-1.jpeg'
import focusImg from '../../assets/Product-2.jpeg'
import heroChoose from '../../assets/Product-3.jpeg'
import heroFestive from '../../assets/Product-4.jpeg'
import heroPositive from '../../assets/Product-5.jpeg'
import subscribeImg from '../../assets/Product-6.jpeg'

const BRAND = 'Devguru Agarbatti'

const articles = [
  {
    id: 'spiritual-benefits',
    title: 'The Spiritual Benefits of Agarbatti',
    date: '2025-04-15',
    category: 'Spirituality',
    image: heroSpiritual,
    intro:
      'Agarbatti is not just a fragrance, it is a symbol of peace, positivity and spirituality. For centuries it has been an important part of our culture, used in prayers, meditation and daily life to create a calm and welcoming environment.',
    sections: [
      ['Brings Peace and Positivity', meditationImg,
        'The soothing fragrance of agarbatti can help set a calm mood at home or at work. Lighting a stick is a gentle reminder to pause, breathe and begin again with a positive mind.'],
      ['Enhances Spiritual Connection', diyaImg,
        'Lighting agarbatti during prayer or meditation helps many people feel more deeply connected with the divine. It is often seen as a bridge between the material and the spiritual world.'],
      ['Freshens the Atmosphere', incenseImg,
        'A pleasant aroma makes your surroundings feel fresh and pleasant. In many traditions it is also believed to invite positive energy. Always keep the room well ventilated.'],
      ['Supports Focus and Concentration', focusImg,
        'A familiar fragrance can become part of your study, work or meditation ritual, signalling to your mind that it is time to concentrate.'],
    ],
    conclusion: `Agarbatti is more than just a fragrance. It is a way to bring devotion, calm and warmth into daily life. Light a ${BRAND} today and enjoy a peaceful moment.`,
  },
  {
    id: 'choose-agarbatti',
    title: 'How to Choose the Right Agarbatti',
    date: '2025-03-28',
    category: 'Lifestyle',
    image: heroChoose,
    intro:
      'The right agarbatti depends on where you light it, when you light it and which aromas you enjoy. A few simple checks will help you choose well.',
    sections: [
      ['Match the Occasion', diyaImg,
        'Sandalwood is a classic choice for puja, rose and jasmine feel welcoming for guests, and lavender suits a quiet evening.'],
      ['Consider the Room Size', incenseImg,
        'One stick is usually enough for a small room. Choose a lighter fragrance for compact spaces and keep a window open.'],
      ['Check the Burn', focusImg,
        'A good stick burns steadily and gives a pleasant aroma without feeling overpowering. Try a small pack before buying in bulk.'],
    ],
    conclusion: `Start with the fragrance you love most. Explore ${BRAND} and find the one that feels like home.`,
  },
  {
    id: 'festive-fragrance',
    title: 'Festive Fragrance for a Happier Home',
    date: '2025-02-20',
    category: 'Festivals',
    image: heroFestive,
    intro:
      'Festivals come alive with lights, flowers, sweets and fragrance. Agarbatti adds a traditional touch that makes every celebration feel complete.',
    sections: [
      ['Prepare Before Guests Arrive', incenseImg,
        'Clean and air the room, then light agarbatti a little before your guests arrive so the aroma is soft and welcoming.'],
      ['Pair With Flowers and Diyas', diyaImg,
        'Floral fragrances go beautifully with marigold garlands, while sandalwood complements the warm glow of clay diyas.'],
      ['Celebrate Safely', meditationImg,
        'Use a stable holder and keep burning sticks away from curtains, paper decorations, children and pets.'],
    ],
    conclusion: `Let ${BRAND} be part of your festive traditions and fill your home with warmth.`,
  },
  {
    id: 'positive-life',
    title: 'Agarbatti for a Positive Life',
    date: '2025-01-30',
    category: 'Wellness',
    image: heroPositive,
    intro:
      'Small daily rituals can make life feel more balanced. Lighting agarbatti is an easy way to mark a moment just for yourself.',
    sections: [
      ['Begin the Morning Calmly', diyaImg,
        'Light a stick, offer a short prayer or note one thing you are grateful for before the day gets busy.'],
      ['Pause and Breathe', meditationImg,
        'Take a few quiet minutes away from screens. Agarbatti is not a medical treatment, so speak with a professional if stress continues.'],
      ['Unwind in the Evening', incenseImg,
        'Dim the lights and relax in a ventilated room. Make sure the stick has fully burnt out before you sleep.'],
    ],
    conclusion: `A peaceful life is built from small moments. Make one of yours with ${BRAND}.`,
  },
]

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short', day: '2-digit', year: 'numeric',
  })

const readingTime = (article) => {
  const text = [article.intro, ...article.sections.map((s) => s[2]), article.conclusion].join(' ')
  return Math.max(1, Math.ceil(text.split(/\s+/).length / 200))
}

const paths = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
  folder: 'M3 6h7l2 2h9v11H3Z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
  calendar: 'M4 5h16v16H4ZM4 10h16M8 3v4M16 3v4',
  arrow: 'm9 5 7 7-7 7',
}

const Icon = ({ name }) => (
  <svg className="BlogDetailsMain-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
)

const Lotus = () => (
  <svg className="BlogDetailsMain-lotus" viewBox="0 0 64 48" fill="none" stroke="currentColor"
    strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
    <path d="M32 4C22 14 22 30 32 42C42 30 42 14 32 4Z" />
    <path d="M32 42C18 42 10 30 11 15C23 17 31 28 32 42ZM32 42C46 42 54 30 53 15C41 17 33 28 32 42Z" />
    <path d="M32 42C20 48 8 40 3 29C15 25 27 31 32 42ZM32 42C44 48 56 40 61 29C49 25 37 31 32 42Z" />
  </svg>
)

/* Pass onSubscribe={(email) => yourApiCall(email)} to connect the newsletter form. */
const BlogDetailsMain = ({ onSubscribe, stickyOffset = 20 }) => {
  const [activeId, setActiveId] = useState(articles[0].id)
  const [category, setCategory] = useState(null)
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const articleRef = useRef(null)
  const sidebarRef = useRef(null)

  // A short sidebar sticks by its top. A sidebar taller than the screen sticks by its bottom.
  // This runs only when sizes change, never on scroll, so scrolling stays smooth.
  useEffect(() => {
    const sidebar = sidebarRef.current
    const update = () => {
      const top = Math.min(stickyOffset, window.innerHeight - sidebar.offsetHeight - 20)
      sidebar.style.setProperty('--BlogDetailsMain-top', `${top}px`)
    }
    const observer = new ResizeObserver(update)
    observer.observe(sidebar)
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [stickyOffset])

  const article = articles.find((item) => item.id === activeId)
  const recent = category ? articles.filter((item) => item.category === category) : articles
  const categories = [...new Set(articles.map((item) => item.category))]

  const openArticle = (id) => {
    setActiveId(id)
    articleRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubscribe = async (event) => {
    event.preventDefault()
    if (!onSubscribe) {
      setStatus('Subscriptions are not open yet. Please check back soon.')
      return
    }
    setSending(true)
    setStatus('')
    try {
      await onSubscribe(email.trim())
      setEmail('')
      setStatus('Thank you for subscribing!')
    } catch {
      setStatus('Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="BlogDetailsMain">
      <div className="BlogDetailsMain-container">
        <article className="BlogDetailsMain-article" ref={articleRef}>
          <div className="BlogDetailsMain-hero">
            <img className="BlogDetailsMain-heroImage" src={article.image} alt={article.title} decoding="async" />
            <time className="BlogDetailsMain-heroDate" dateTime={article.date}>
              <Icon name="calendar" />
              {formatDate(article.date)}
            </time>
          </div>

          <ul className="BlogDetailsMain-meta">
            <li className="BlogDetailsMain-metaItem"><Icon name="user" />By Devguru</li>
            <li className="BlogDetailsMain-metaItem"><Icon name="folder" />{article.category}</li>
            <li className="BlogDetailsMain-metaItem"><Icon name="clock" />{readingTime(article)} min read</li>
          </ul>

          <h1 className="BlogDetailsMain-title">{article.title}</h1>
          <p className="BlogDetailsMain-text">{article.intro}</p>

          {article.sections.map(([heading, image, text], index) => (
            <div
              className={`BlogDetailsMain-section${index % 2 ? ' BlogDetailsMain-sectionReverse' : ''}`}
              key={`${article.id}-${heading}`}
            >
              <h2 className="BlogDetailsMain-sectionTitle">
                <Lotus />
                {index + 1}. {heading}
              </h2>
              <div className="BlogDetailsMain-sectionRow">
                <p className="BlogDetailsMain-text">{text}</p>
                <img className="BlogDetailsMain-sectionImage" src={image} alt={heading} loading="lazy" decoding="async" />
              </div>
            </div>
          ))}

          <div className="BlogDetailsMain-conclusion">
            <h2 className="BlogDetailsMain-conclusionTitle"><Lotus />Conclusion</h2>
            <p className="BlogDetailsMain-conclusionText">{article.conclusion}</p>
          </div>

          <p className="BlogDetailsMain-quote">
            <Lotus />
            <em>Light the fragrance, invite positivity, and live a peaceful life.</em>
            <Lotus />
          </p>
        </article>

        <aside className="BlogDetailsMain-sidebar" ref={sidebarRef}>
          <div className="BlogDetailsMain-box">
            <h2 className="BlogDetailsMain-boxTitle"><Lotus />Recent Blogs</h2>
            <ul className="BlogDetailsMain-list">
              {recent.map((item) => (
                <li className="BlogDetailsMain-recentItem" key={item.id}>
                  <button
                    type="button"
                    className={`BlogDetailsMain-recentButton${item.id === activeId ? ' BlogDetailsMain-recentActive' : ''}`}
                    onClick={() => openArticle(item.id)}
                    aria-current={item.id === activeId ? 'true' : undefined}
                  >
                    <img className="BlogDetailsMain-thumb" src={item.image} alt="" loading="lazy" decoding="async" />
                    <span className="BlogDetailsMain-recentInfo">
                      <span className="BlogDetailsMain-recentTitle">{item.title}</span>
                      <span className="BlogDetailsMain-recentDate">
                        <Icon name="calendar" />{formatDate(item.date)}
                      </span>
                    </span>
                    <span className="BlogDetailsMain-recentArrow"><Icon name="arrow" /></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="BlogDetailsMain-box">
            <h2 className="BlogDetailsMain-boxTitle"><Lotus />Blog Categories</h2>
            <ul className="BlogDetailsMain-list">
              {categories.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    className={`BlogDetailsMain-category${category === name ? ' BlogDetailsMain-categoryActive' : ''}`}
                    onClick={() => setCategory(category === name ? null : name)}
                    aria-pressed={category === name}
                  >
                    {name}
                    <span className="BlogDetailsMain-count">
                      {articles.filter((item) => item.category === name).length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {category && (
              <button type="button" className="BlogDetailsMain-clear" onClick={() => setCategory(null)}>
                Show all blogs
              </button>
            )}
          </div>

          <div className="BlogDetailsMain-subscribe" style={{ '--BlogDetailsMain-bg': `url(${subscribeImg})` }}>
            <div className="BlogDetailsMain-subscribeContent">
              <h2 className="BlogDetailsMain-subscribeTitle">
                Stay Connected <em>with Devguru</em>
              </h2>
              <p className="BlogDetailsMain-subscribeText">Get the latest blog updates and spiritual tips.</p>
              <form className="BlogDetailsMain-form" onSubmit={handleSubscribe}>
                <input
                  className="BlogDetailsMain-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                />
                <button type="submit" className="BlogDetailsMain-submit" disabled={sending}>
                  {sending ? 'Please wait…' : 'Subscribe'}
                </button>
              </form>
              <p className="BlogDetailsMain-status" role="status">{status}</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default BlogDetailsMain