
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import AccountMain from "../../Components/AccountMain/AccountMain";

const Account = () => {
  return (
    <>
      <Breadcrumb
        title="My Account"
        subtitle="Welcome to Devguru Agarbatti. Manage your account and explore your shopping experience."
      />

      <section className="account-page">
        <AccountMain/>
      </section>
    </>
  );
};

export default Account;
