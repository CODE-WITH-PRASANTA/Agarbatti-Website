
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import ProductsMain from "../../Components/ProductsMain/ProductsMain";

const Products = () => {
  return (
    <>
      <Breadcrumb
        title="Our Products"
        subtitle="Explore our premium collection of Devguru Agarbatti products."
      />

      <ProductsMain />
    </>
  );
};

export default Products;
