import React from "react";

// ✅ Gọi dữ liệu banners trực tiếp trong file
const banners = {
  main: {
    src: "https://file.hstatic.net/200000722513/file/banner_1580x510.jpg",
    alt: "Gaming Monitor Promotion",
    link: "#",
  },
  right: [
    {
      src: "https://file.hstatic.net/200000722513/file/banner_790x250_tai_nghe_6f6dcb17d3a54fcc88b3de96762d2d41.jpg",
      alt: "Headphone Promotion",
      link: "#",
    },
    {
      src: "https://file.hstatic.net/200000722513/file/bot_promotion_banner_small_2_2ad55c2345c64fbfb87dab4957b33914.png",
      alt: "PC Poseidon Promotion",
      link: "#",
    },
  ],
};

const BannerLayout: React.FC = () => {
  return (
    <div className="bg-[#ECECEC] font-sans text-sm py-5 px-3">
      <div className="max-w-[1220px] mx-auto flex flex-col lg:flex-row gap-4">

        {/* Banner lớn bên trái */}
        <div className="flex-1 lg:flex-[2]">
          <a href={banners.main.link} className="block w-full h-full">
            <img
              src={banners.main.src}
              alt={banners.main.alt}
              className="w-full h-full rounded-lg object-cover"
            />
          </a>
        </div>

        {/* Hai banner nhỏ bên phải */}
        <div className="flex-1 lg:flex-[1] flex flex-col gap-4">
          {banners.right.map((banner, index) => (
            <a key={index} href={banner.link} className="block">
              <img
                src={banner.src}
                alt={banner.alt}
                className="w-full rounded-lg object-cover"
              />
            </a>
          ))}
        </div>

      </div>
    </div>
  );
};

export default BannerLayout;
