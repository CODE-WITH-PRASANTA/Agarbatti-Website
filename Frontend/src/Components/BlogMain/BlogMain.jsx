import React, { useEffect, useRef, useState } from 'react'
import './BlogMain.css'

import image1 from '../../assets/Product-1.jpeg'
import image2 from '../../assets/Product-2.jpeg'
import image3 from '../../assets/Product-3.jpeg'
import image4 from '../../assets/Product-4.jpeg'
import image5 from '../../assets/Product-5.jpeg'
import image6 from '../../assets/Product-6.jpeg'
import image7 from '../../assets/Product-7.jpeg'
import image8 from '../../assets/Product-4.jpeg'

const BRAND = 'Devguru Agarbatti'
const POSTS_PER_PAGE = 8

// [date, category, image, title, excerpt, full article paragraphs]
const posts = [
  ['2025-04-15', 'Spirituality', image1, 'The Spiritual Benefits of Agarbatti',
    'Explore how agarbatti can bring peace, positive energy and mental calmness.',
    ['Lighting agarbatti is a quiet signal that a special moment has begun. In many Indian homes it opens the morning puja and the evening aarti.',
      'The gentle fragrance helps you slow down and focus on prayer or meditation. Light one stick, sit comfortably and take a few calm breaths.']],
  ['2025-03-28', 'Lifestyle', image2, 'How to Choose the Right Agarbatti',
    'Know the best fragrances and varieties for your home and temple.',
    ['Start with the place and the purpose. Sandalwood suits prayer, jasmine and rose feel welcoming in living rooms, and lavender suits a relaxed evening.',
      `Choose sticks that burn evenly and smell pleasant without being overpowering. Try a small pack first to find your favourite ${BRAND} fragrance.`]],
  ['2025-03-12', 'Product Guide', image3, 'Festive Fragrance for a Happier Home',
    `Make your festival more special with premium ${BRAND}.`,
    ['A festive home is remembered by its lights, its flavours and its fragrance. Light agarbatti shortly before guests arrive.',
      'Floral notes pair well with fresh flower decorations, while sandalwood adds a traditional temple-like feel.']],
  ['2025-02-20', 'Tradition', image4, 'The History of Agarbatti in India',
    'A journey through time, from ancient rituals to modern living.',
    ['Fragrant offerings have been part of Indian worship since ancient times, when herbs, resins and woods were offered to the sacred fire.',
      'Over the centuries this developed into the hand-rolled incense stick. Today agarbatti is part of daily life in homes, temples and shops.']],
  ['2025-01-30', 'Wellness', image5, 'Agarbatti for Better Mental Health',
    'Reduce stress and bring positivity into your life.',
    ['A familiar fragrance can become part of a calming routine, such as meditation, journaling or a few minutes of silence after work.',
      'Agarbatti is not a treatment for any health condition. If stress or low mood continues, please speak with a qualified professional. Always use incense in a ventilated room.']],
  ['2025-01-18', 'Product Guide', image6, `Why Choose ${BRAND}?`,
    'Experience long-lasting fragrance with premium quality.',
    [`${BRAND} is made for everyday devotion, with fragrances that suit your home, temple and workplace.`,
      'Pick the fragrance that matches your moment and store the pack closed so each stick stays fresh.']],
  ['2024-12-28', 'Festivals', image7, 'Agarbatti for a Spiritual Celebration',
    'Enhance your festivals with divine fragrance.',
    ['Diyas, flowers and incense together create the mood of a true celebration.',
      'Keep agarbatti in a stable holder, away from curtains, paper decorations and children.']],
  ['2024-12-10', 'Tips & Tricks', image8, 'Simple Tips to Use Agarbatti Effectively',
    'Get the most out of your agarbatti with these easy tips.',
    ['Light the tip, let the flame catch for a few seconds, then gently wave it out so the stick smoulders.',
      'Place it in a holder that catches the ash, keep a window open and never leave it burning unattended.']],

  ['2024-11-25', 'Spirituality', image1, 'Creating a Peaceful Morning Puja',
    'A simple routine to begin your day with devotion.',
    ['Clean the puja space, offer fresh water and flowers, then light a diya and agarbatti.', 'Even five unhurried minutes can set a thoughtful tone for the day.']],
  ['2024-11-12', 'Lifestyle', image2, 'Fragrance Ideas for Every Room',
    'Match the aroma to the mood of each space.',
    ['Try floral notes in the living room and sandalwood near the puja area.', 'In small rooms, one stick with good airflow is enough.']],
  ['2024-10-29', 'Festivals', image7, 'Diwali Decor with Light and Fragrance',
    'Bring warmth to your home this festival of lights.',
    ['Combine clay diyas, marigold garlands and your favourite incense.', 'Keep open flames and burning sticks apart from fabric and paper.']],
  ['2024-10-14', 'Tradition', image4, 'Why Incense Matters in Temple Rituals',
    'Understand the meaning behind this timeless offering.',
    ['Incense is offered as a mark of respect and devotion during worship.', 'Its rising smoke is often seen as a symbol of prayers moving upward.']],
  ['2024-09-30', 'Wellness', image5, 'Building a Calm Meditation Corner',
    'Set up a quiet space that invites you to pause.',
    ['Choose a clean, airy corner with a mat, soft light and few distractions.', 'A familiar fragrance can remind your mind that it is time to settle.']],
  ['2024-09-16', 'Product Guide', image3, 'Understanding Popular Fragrances',
    'Sandalwood, rose, jasmine, lavender and more.',
    ['Sandalwood is warm and woody, rose is soft and sweet, jasmine is rich and floral.', 'Lavender has a fresh, light character. Choose what feels right to you.']],
  ['2024-09-02', 'Tips & Tricks', image8, 'How to Store Agarbatti Properly',
    'Keep every stick fresh and fragrant for longer.',
    ['Store packs closed, in a cool and dry place away from direct sunlight.', 'Keep different fragrances separate so their aromas do not mix.']],
  ['2024-08-19', 'Lifestyle', image6, 'Gifting Fragrance to Loved Ones',
    'A thoughtful gift for housewarmings and festivals.',
    [`A pack of ${BRAND} makes a simple and meaningful gift.`, 'Add a holder and fresh flowers for a complete festive hamper.']],

  ['2024-08-05', 'Tradition', image4, 'The Art of Hand-Rolled Incense',
    'A look at the craft behind each stick.',
    ['A thin bamboo core is coated with an aromatic paste and rolled by hand or machine.', 'The sticks are then dried and scented before packing.']],
  ['2024-07-22', 'Wellness', image5, 'An Evening Routine to Unwind',
    'Slow down after a busy day.',
    ['Dim the lights, put your phone away and sit quietly for a few minutes.', 'If you light incense, put it in a ventilated spot and let it finish safely.']],
  ['2024-07-08', 'Spirituality', image1, 'Mindful Moments with Agarbatti',
    'Turn a daily habit into a moment of awareness.',
    ['Watch the smoke, notice the aroma and breathe naturally.', 'Small pauses like this can make the day feel less hurried.']],
  ['2024-06-24', 'Tips & Tricks', image8, 'Incense Safety at Home',
    'Easy precautions every family should follow.',
    ['Use a heat-safe holder on a flat surface and keep it away from children and pets.', 'Ventilate the room, and avoid smoke near anyone with breathing difficulties.']],
].map(([date, category, image, title, excerpt, content], index) => ({
  id: index + 1, date, category, image, title, excerpt, content,
}))

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short', day: '2-digit', year: 'numeric',
  })

const Lotus = ({ className }) => (
  <svg className={className} viewBox="0 0 64 48" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M32 4C22 14 22 30 32 42C42 30 42 14 32 4Z" />
    <path d="M32 42C18 42 10 30 11 15C23 17 31 28 32 42ZM32 42C46 42 54 30 53 15C41 17 33 28 32 42Z" />
    <path d="M32 42C20 48 8 40 3 29C15 25 27 31 32 42ZM32 42C44 48 56 40 61 29C49 25 37 31 32 42Z" />
  </svg>
)

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
)

const BlogMain = () => {
  const [page, setPage] = useState(1)
  const [activePost, setActivePost] = useState(null)
  const sectionRef = useRef(null)
  const dialogRef = useRef(null)

  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE)
  const visiblePosts = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE)

  useEffect(() => {
    if (!activePost) return undefined
    dialogRef.current.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [activePost])

  const changePage = (nextPage) => {
    setPage(nextPage)
    sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const closePost = () => dialogRef.current.close()

  return (
    <section className="BlogMain" ref={sectionRef}>
      <Lotus className="BlogMain-bgLotus BlogMain-bgLotusLeft" />
      <Lotus className="BlogMain-bgLotus BlogMain-bgLotusRight" />

      <header className="BlogMain-header">
        <p className="BlogMain-eyebrow">✦ OUR BLOG ✦</p>
        <h2 className="BlogMain-heading">
          Latest Insights &amp; <em className="BlogMain-headingAccent">Inspiration</em>
        </h2>
        <p className="BlogMain-subheading">
          Discover the spiritual benefits, tips and stories about {BRAND}.
        </p>
        <div className="BlogMain-divider">
          <Lotus className="BlogMain-dividerIcon" />
        </div>
      </header>

      <div className="BlogMain-grid">
        {visiblePosts.map((post) => (
          <article className="BlogMain-card" key={post.id}>
            <div className="BlogMain-media">
              <img className="BlogMain-image" src={post.image} alt={post.title} loading="lazy" />
              <time className="BlogMain-date" dateTime={post.date}>
                <CalendarIcon />
                {formatDate(post.date)}
              </time>
            </div>

            <div className="BlogMain-body">
              <span className="BlogMain-category">
                <Lotus className="BlogMain-categoryIcon" />
                {post.category}
              </span>
              <h3 className="BlogMain-title">{post.title}</h3>
              <p className="BlogMain-excerpt">{post.excerpt}</p>
              <button
                type="button"
                className="BlogMain-readMore"
                onClick={() => setActivePost(post)}
                aria-label={`Read more: ${post.title}`}
              >
                Read More <span className="BlogMain-arrow" aria-hidden="true">→</span>
              </button>
              <Lotus className="BlogMain-cardLotus" />
            </div>
          </article>
        ))}
      </div>

      <nav className="BlogMain-pagination" aria-label="Blog pages">
        <span className="BlogMain-line BlogMain-lineLeft" />
        {page > 1 && (
          <button type="button" className="BlogMain-pageButton"
            onClick={() => changePage(page - 1)} aria-label="Previous page">‹</button>
        )}
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
          <button
            type="button"
            key={number}
            className={`BlogMain-pageButton${page === number ? ' BlogMain-pageButtonActive' : ''}`}
            onClick={() => changePage(number)}
            aria-current={page === number ? 'page' : undefined}
          >
            {number}
          </button>
        ))}
        <button type="button" className="BlogMain-pageButton" disabled={page === totalPages}
          onClick={() => changePage(page + 1)} aria-label="Next page">›</button>
        <span className="BlogMain-line BlogMain-lineRight" />
      </nav>

      {activePost && (
        <dialog
          ref={dialogRef}
          className="BlogMain-modal"
          aria-labelledby="BlogMain-modalTitle"
          onClose={() => setActivePost(null)}
          onClick={(e) => e.target === e.currentTarget && closePost()}
        >
          <div className="BlogMain-modalContent">
            <button type="button" className="BlogMain-close" onClick={closePost} aria-label="Close article">×</button>
            <img className="BlogMain-modalImage" src={activePost.image} alt={activePost.title} />
            <div className="BlogMain-modalText">
              <p className="BlogMain-modalMeta">
                {activePost.category} • {formatDate(activePost.date)}
              </p>
              <h3 className="BlogMain-modalTitle" id="BlogMain-modalTitle">{activePost.title}</h3>
              {activePost.content.map((paragraph) => (
                <p className="BlogMain-modalParagraph" key={paragraph}>{paragraph}</p>
              ))}
              <p className="BlogMain-modalBrand">— {BRAND}</p>
            </div>
          </div>
        </dialog>
      )}
    </section>
  )
}

export default BlogMain