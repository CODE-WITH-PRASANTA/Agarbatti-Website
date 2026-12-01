import React from 'react'
import Hero from '../../Components/Hero/Hero'
import HomeBestsellers from '../../Components/HomeBestsellers/HomeBestsellers'
import Testimonial from '../../Components/Testimonial/Testimonial'
import OurBlog from '../../Components/OurBlog/OurBlog'

const Home = () => {
  return (
    <div>
      <Hero/>
      <HomeBestsellers/>
       <OurBlog/>
      <Testimonial/>
    </div>
  )
}

export default Home