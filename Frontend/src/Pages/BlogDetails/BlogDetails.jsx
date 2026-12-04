
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import BlogDetailsMain from "../../Components/BlogDetailsMain/BlogDetailsMain";

const BlogDetails = () => {
  return (
    <>
      <Breadcrumb
        title="Blog Details"
        subtitle="Read our latest articles, insights and updates about Devguru Agarbatti, our products and fragrance collections."
      />

      <section className="blog-details-page">
        <BlogDetailsMain/>
      </section>
    </>
  );
};

export default BlogDetails;
