
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import ContactMain from "../../Components/ContactMain/ContactMain";

const Contact = () => {
  return (
    <>
      <Breadcrumb
        title="Contact Us"
        subtitle="Get in touch with Devguru Agarbatti. We are always happy to assist you."
      />

      <section className="contact-page">
        <ContactMain/>
       </section>
    </>
  );
};

export default Contact;
