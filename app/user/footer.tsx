"use client"

import { useState } from "react"
import Image from "next/image"

export default function Footer() {
  const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({})

  const toggleSection = (sectionName: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }))
  }

  const shippingLogos = [
    {
      src: "https://theme.hstatic.net/200000722513/1001090675/14/ship_1.png?v=8187",
      alt: "GHN Express",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/ship_2.png?v=423",
      alt: "EMS",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/ship_4.png?v=423",
      alt: "Bưu điện",
    },
  ]

  const paymentLogos = [
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/pay_1.png?v=423",
      alt: "Tiền mặt",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/pay_2.png?v=423",
      alt: "JCB",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/pay_3.png?v=423",
      alt: "MasterCard",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/pay_4.png?v=423",
      alt: "ZaloPay",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/pay_5.png?v=423",
      alt: "Trả góp 0%",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/pay_6.png?v=423",
      alt: "VISA",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/pay_7.png?v=423",
      alt: "Momo",
    },
    {
      src: "https://theme.hstatic.net/200000722513/1001065590/14/pay_8.png?v=423",
      alt: "Internet Banking",
    },
  ]

  const socialLinks = [
    {
      src: "https://file.hstatic.net/200000636033/file/facebook_1_0e31d70174824ea184c759534430deec.png",
      alt: "Facebook",
      href: "#",
    },
    {
      src: "https://file.hstatic.net/200000722513/file/tiktok-logo_fe1e020f470a4d679064cec31bc676e4.png",
      alt: "TikTok",
      href: "#",
    },
    {
      src: "https://file.hstatic.net/200000636033/file/youtube_1_d8de1f41ca614424aca55aa0c2791684.png",
      alt: "YouTube",
      href: "#",
    },
    {
      src: "https://file.hstatic.net/200000722513/file/2023-06-07_11.08.09_2bc09900263b4b1c8935646b4a7b2d32.jpg",
      alt: "Zalo",
      href: "#",
    },
    {
      src: "https://file.hstatic.net/200000636033/file/group_1_54d23abd89b74ead806840aa9458661d.png",
      alt: "Group",
      href: "#",
    },
  ]

  return (
    <footer className="bg-white mt-5">
      <div className="max-w-[1220px] mx-auto px-5">
        {/* Desktop Footer Content (lg and above) */}
        <div className="hidden lg:block py-5 border-b border-[#ececec]">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {/* About Column */}
            <div className="mt-10">
              <h4 className="text-sm font-bold uppercase mb-3 text-gray-800">VỀ PCBEST</h4>
              <ul className="space-y-2">
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Giới thiệu
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Tuyển dụng
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Liên hệ
                  </a>
                </li>
              </ul>
            </div>

            {/* Policy Column */}
            <div className="mt-10">
              <h4 className="text-sm font-bold uppercase mb-3 text-gray-800">CHÍNH SÁCH</h4>
              <ul className="space-y-2">
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Chính sách bảo hành
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Chính sách giao hàng
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Chính sách bảo mật
                  </a>
                </li>
              </ul>
            </div>

            {/* Information Column */}
            <div className="mt-10">
              <h4 className="text-sm font-bold uppercase mb-3 text-gray-800">THÔNG TIN</h4>
              <ul className="space-y-2">
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Hệ thống cửa hàng
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Hướng dẫn mua hàng
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Hướng dẫn thanh toán
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Hướng dẫn trả góp
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Tra cứu địa chỉ bảo hành
                  </a>
                </li>
                <li>
                  <a className="text-sm text-gray-900 hover:text-[#e30019] hover:underline cursor-pointer font-medium">
                    Build PC
                  </a>
                </li>
              </ul>
            </div>

            {/* Support Column */}
            <div className="mt-10">
              <h4 className="text-sm font-bold uppercase mb-3 text-gray-800">TỔNG ĐÀI HỖ TRỢ (8:00 - 21:00)</h4>
              <div className="space-y-2">
                <div className="flex text-sm">
                  <span className="w-20">Mua hàng:</span>
                  <a className="text-[#1982F9] font-semibold">1900.5301</a>
                </div>
                <div className="flex text-sm">
                  <span className="w-20">Bảo hành:</span>
                  <a className="text-[#1982F9] font-semibold">1900.5325</a>
                </div>
                <div className="flex text-sm">
                  <span className="w-20">Khiếu nại:</span>
                  <a className="text-[#1982F9] font-semibold">1800.6173</a>
                </div>
                <div className="flex text-sm">
                  <span className="w-20">Email:</span>
                  <a className="text-[#1982F9] font-semibold">cskh@pcbest.com</a>
                </div>
              </div>
            </div>

            {/* Shipping & Payment Column */}
            <div className="mt-10">
              <div className="mb-8">
                <h4 className="text-sm font-bold uppercase mb-3 text-gray-800">ĐƠN VỊ VẬN CHUYỂN</h4>
                <div className="grid grid-cols-4 gap-1">
                  {shippingLogos.map((logo, index) => (
                    <Image
                      key={index}
                      src={logo.src || "/placeholder.svg"}
                      alt={logo.alt}
                      width={73}
                      height={40}
                      className="w-[73px] h-auto"
                    />
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold uppercase mb-3 text-gray-800">CÁCH THỨC THANH TOÁN</h4>
                <div className="grid grid-cols-4 gap-1 mb-2">
                  {paymentLogos.slice(0, 4).map((logo, index) => (
                    <Image
                      key={index}
                      src={logo.src || "/placeholder.svg"}
                      alt={logo.alt}
                      width={73}
                      height={40}
                      className="w-[73px] h-auto"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {paymentLogos.slice(4, 8).map((logo, index) => (
                    <Image
                      key={index + 4}
                      src={logo.src || "/placeholder.svg"}
                      alt={logo.alt}
                      width={73}
                      height={40}
                      className="w-[73px] h-auto"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Footer Content (below lg) */}
        <div className="lg:hidden py-5 border-b border-[#ececec]">
          {/* VỀ pcbest Section */}
          <div className="border-b border-gray-200">
            <button
              className="w-full flex justify-between items-center py-4 text-left"
              onClick={() => toggleSection("about")}
            >
              <h4 className="text-sm font-bold uppercase text-gray-800">VỀ PCBEST</h4>
              <span className="text-xl font-bold text-gray-600">{openSections.about ? "−" : "+"}</span>
            </button>
            {openSections.about && (
              <div className="pb-4">
                <ul className="space-y-3 pl-4">
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Giới thiệu
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Tuyển dụng
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Liên hệ
                    </a>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* CHÍNH SÁCH Section */}
          <div className="border-b border-gray-200">
            <button
              className="w-full flex justify-between items-center py-4 text-left"
              onClick={() => toggleSection("policy")}
            >
              <h4 className="text-sm font-bold uppercase text-gray-800">CHÍNH SÁCH</h4>
              <span className="text-xl font-bold text-gray-600">{openSections.policy ? "−" : "+"}</span>
            </button>
            {openSections.policy && (
              <div className="pb-4">
                <ul className="space-y-3 pl-4">
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Chính sách bảo hành
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Chính sách giao hàng
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Chính sách bảo mật
                    </a>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* THÔNG TIN Section */}
          <div className="border-b border-gray-200">
            <button
              className="w-full flex justify-between items-center py-4 text-left"
              onClick={() => toggleSection("info")}
            >
              <h4 className="text-sm font-bold uppercase text-gray-800">THÔNG TIN</h4>
              <span className="text-xl font-bold text-gray-600">{openSections.info ? "−" : "+"}</span>
            </button>
            {openSections.info && (
              <div className="pb-4">
                <ul className="space-y-3 pl-4">
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Hệ thống cửa hàng
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Hướng dẫn mua hàng
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Hướng dẫn thanh toán
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Hướng dẫn trả góp
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Tra cứu địa chỉ bảo hành
                    </a>
                  </li>
                  <li>
                    <a className="text-sm text-gray-900 hover:text-[#e30019] cursor-pointer font-medium block">
                      Build PC
                    </a>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* TỔNG ĐÀI HỖ TRỢ Section */}
          <div className="border-b border-gray-200">
            <button
              className="w-full flex justify-between items-center py-4 text-left"
              onClick={() => toggleSection("support")}
            >
              <h4 className="text-sm font-bold uppercase text-gray-800">TỔNG ĐÀI HỖ TRỢ (8:00 - 21:00)</h4>
              <span className="text-xl font-bold text-gray-600">{openSections.support ? "−" : "+"}</span>
            </button>
            {openSections.support && (
              <div className="pb-4">
                <div className="space-y-2 pl-4">
                  <div className="flex text-sm">
                    <span className="w-20">Mua hàng:</span>
                    <a className="text-[#1982F9] font-semibold">1900.5301</a>
                  </div>
                  <div className="flex text-sm">
                    <span className="w-20">Bảo hành:</span>
                    <a className="text-[#1982F9] font-semibold">1900.5325</a>
                  </div>
                  <div className="flex text-sm">
                    <span className="w-20">Khiếu nại:</span>
                    <a className="text-[#1982F9] font-semibold">1800.6173</a>
                  </div>
                  <div className="flex text-sm">
                    <span className="w-20">Email:</span>
                    <a className="text-[#1982F9] font-semibold">cskh@pcbest.com</a>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ĐƠN VỊ VẬN CHUYỂN Section */}
          <div className="border-b border-gray-200">
            <button
              className="w-full flex justify-between items-center py-4 text-left"
              onClick={() => toggleSection("shipping")}
            >
              <h4 className="text-sm font-bold uppercase text-gray-800">ĐƠN VỊ VẬN CHUYỂN</h4>
              <span className="text-xl font-bold text-gray-600">{openSections.shipping ? "−" : "+"}</span>
            </button>
            {openSections.shipping && (
              <div className="pb-4">
                <div className="grid grid-cols-4 gap-2 pl-4">
                  {shippingLogos.map((logo, index) => (
                    <Image
                      key={index}
                      src={logo.src || "/placeholder.svg"}
                      alt={logo.alt}
                      width={80}
                      height={40}
                      className="w-20 h-auto"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CÁCH THỨC THANH TOÁN Section */}
          <div className="border-b border-gray-200">
            <button
              className="w-full flex justify-between items-center py-4 text-left"
              onClick={() => toggleSection("payment")}
            >
              <h4 className="text-sm font-bold uppercase text-gray-800">CÁCH THỨC THANH TOÁN</h4>
              <span className="text-xl font-bold text-gray-600">{openSections.payment ? "−" : "+"}</span>
            </button>
            {openSections.payment && (
              <div className="pb-4">
                <div className="grid grid-cols-4 gap-2 pl-4">
                  {paymentLogos.map((logo, index) => (
                    <Image
                      key={index}
                      src={logo.src || "/placeholder.svg"}
                      alt={logo.alt}
                      width={80}
                      height={40}
                      className="w-20 h-auto"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Social Media Section */}
        <div className="py-5">
          <div className="flex items-center">
            <h4 className="text-sm font-bold">KẾT NỐI VỚI CHÚNG TÔI</h4>
            <div className="ml-[1%] flex space-x-3">
              {socialLinks.map((social, index) => (
                <a key={index} href={social.href} className="block">
                  <Image
                    src={social.src || "/placeholder.svg"}
                    alt={social.alt}
                    width={32}
                    height={32}
                    className="w-8 h-8"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
