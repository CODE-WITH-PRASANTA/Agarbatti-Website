
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import AboutMain from "../../Components/AboutMain/AboutMain";
import AboutTwo from "../../Components/AboutTwo/AboutTwo";
import AboutThree from "../../Components/AboutThree/AboutThree";

const About = () => {
  return (
    <>
      <Breadcrumb
        title="About Us"
        subtitle="Discover the fragrance, tradition and quality of Devguru Agarbatti."
      />

         <div className="about-page">
         <AboutMain/>
         <AboutTwo/>
         <AboutThree/>
      </div>
    </>
  );
};

export default About;
