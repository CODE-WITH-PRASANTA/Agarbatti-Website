
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import FaqMain from "../../Components/FaqMain/FaqMain";

const Faq = () => {
  return (
    <>
      <Breadcrumb
        title="Frequently Asked Questions"
        subtitle="Find answers to your questions about Devguru Agarbatti, our products and services."
      />

      <section className="faq-page">
        {/* Add your FAQ content here */}
        <FaqMain/>
      </section>
    </>
  );
};

export default Faq;
