import React from 'react'
import './Topbar.css'
import topbarImg from '../../assets/topbar.webp'

const Topbar = () => {
  return (
    <div className="topbar" role="region" aria-label="Black Friday offer">
      <a href="/shop" className="topbar__link" aria-label="Black Friday, 15% off sitewide. Shop now">
        <img
          src={topbarImg}
          alt="Black Friday. Light a stick. Take a moment. 15% off sitewide"
          className="topbar__image"
          draggable="false"
        />
      </a>

      <span className="topbar__shine" aria-hidden="true" />
    </div>
  )
}

export default Topbar