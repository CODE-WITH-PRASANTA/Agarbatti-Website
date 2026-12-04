
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import BlogMain from "../../Components/BlogMain/BlogMain";

const Blog = () => {
  return (
    <>
      <Breadcrumb
        title="Our Blog"
        subtitle="Explore the latest news, insights, updates and articles about Devguru Agarbatti, our products and the world of fragrances."
      />
       <section className="blog-page">
       <BlogMain/>
      </section>
    </>
  );
};

export default Blog;
