import React from "react";

// ✅ Dữ liệu ảnh gọi lên đầu file
const doubleBanners = [
  {
    src: "https://file.hstatic.net/200000722513/file/thang_02_build_pc_1015x325.png",
    alt: "PC GVN Promotion",
  },
  {
    src: "https://file.hstatic.net/200000722513/file/thagn_02_ban_ghe_1015x325.png",
    alt: "Gaming Chair Promotion",
  },
];

const DoubleBanner: React.FC = () => {
  return (
    <div className="font-sans text-sm pt-[10px] mb-[15px] px-4">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row gap-2">
        {doubleBanners.map((banner, index) => (
          <div key={index} className="w-full md:w-1/2">
            <img
              src={banner.src}
              alt={banner.alt}
              className="w-full h-auto rounded-xl object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default DoubleBanner;
