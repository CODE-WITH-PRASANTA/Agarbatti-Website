
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import BlogDetailsMain from "../../Components/BlogDetailsMain/BlogDetailsMain";

const BlogDetails = () => {
  return (
    <>
      <Breadcrumb
        title="Our Blog"
        subtitle="Discover inspiring stories, fragrance tips, wellness insights and everything about the beautiful world of Devguru Agarbatti."
      />

      <section className="blog-details-page">
        <BlogDetailsMain/>
      </section>
    </>
  );
};

export default BlogDetails;
