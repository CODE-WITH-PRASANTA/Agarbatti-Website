
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import TermConditionMain from "../../Components/TermConditionMain/TermConditionMain";

const TermCondition = () => {
  return (
    <>
      <Breadcrumb
        title="Terms & Conditions"
        subtitle="Please read our terms and conditions carefully before using Devguru Agarbatti."
      />

      <section className="terms-condition-page">
       <TermConditionMain/>
      </section>
    </>
  );
};

export default TermCondition;
