
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import CartMain from "../../Components/CartMain/CartMain";

const Cart = () => {
  return (
    <>
      <Breadcrumb
        title="Shopping Cart"
        subtitle="Review your selected Devguru Agarbatti products before checkout."
      />

       <section className="cart-page">
       <CartMain/>
      </section>
    </>
  );
};

export default Cart;
