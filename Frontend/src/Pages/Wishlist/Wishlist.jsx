import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import WishlistMain from "../../Components/WishlistMain/WishlistMain";

const Wishlist = () => {
  return (
    <>
      <Breadcrumb
        title="My Wishlist"
        subtitle="Your saved Devguru Agarbatti fragrances."
      />
      <WishlistMain />
    </>
  );
};

export default Wishlist;
