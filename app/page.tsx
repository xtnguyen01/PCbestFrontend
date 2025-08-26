import Header from "./user/header"
import CategorySlider from "./user/category-slider"
import FlashSale from "./user/flash-sale"
import ProductSlider from "../components/product-slider"
import Footer from "./user/footer"
import DoubleBanner from "@/components/DoubleBanner";
import Gallery from '@/components/gallery';
import BannerLayout from "@/components/BannerLayout";

export default function Home() {
  return (
    <main>
      <Header />
      <CategorySlider />
      <FlashSale />
      <DoubleBanner />
      <ProductSlider key="pc" title="PC bán chạy" queryType="pc" />
      <ProductSlider key="laptop" title="Laptop gaming bán chạy" queryType="laptop" />
      <ProductSlider key="laptop-office" title="Laptop văn phòng bán chạy" queryType="laptop-office" />
      <ProductSlider key="mouse" title="Chuột bán chạy" queryType="mouse" />
      <ProductSlider key="keyboard" title="Bàn phím bán chạy" queryType="keyboard" />
      <BannerLayout />
      <ProductSlider key="monitor" title="Màn hình chính hãng" queryType="monitor" />
       <Gallery />
      <Footer />
    </main>
  )
}
