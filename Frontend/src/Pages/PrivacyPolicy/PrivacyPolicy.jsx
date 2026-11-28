
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import PrivacyPolicyMain from "../../Components/PrivacyPolicyMain/PrivacyPolicyMain";

const PrivacyPolicy = () => {
  return (
    <>
      <Breadcrumb
        title="Privacy Policy"
        subtitle="Learn how Devguru Agarbatti collects, protects and uses your personal information."
      />

      <section className="privacy-policy-page">
        <PrivacyPolicyMain/>
      </section>
    </>
  );
};

export default PrivacyPolicy;
