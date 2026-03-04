import LogoLibrary from "@/assets/svg/Logo_library.svg";
import { FaFacebookF, FaInstagram, FaLinkedin, FaTiktok } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-white py-10 px-4 border-t border-neutral-300">
      <div className="max-w-md mx-auto flex flex-col items-center text-center">
        {/* Logo + Brand */}
        <div className="flex items-center gap-2 mb-4">
          <img src={LogoLibrary} alt="Booky Logo" className="h-8 w-8" />
          <span className="text-[32px] font-bold text-black">Booky</span>
        </div>

        {/* Description */}
        <p className="font-semibold text-sm leading-relaxed mb-6">
          Discover inspiring stories & timeless knowledge, ready to borrow
          anytime. Explore online or visit our nearest library branch.
        </p>

        {/* Social Media */}
        <h3 className="font-bold text-black mb-4">Follow on Social Media</h3>

        <div className="flex items-center gap-4">
          {/* Facebook */}
          <a
            href="#"
            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
            aria-label="Facebook"
          >
            <FaFacebookF className="w-5 h-5" />
          </a>

          {/* Instagram */}
          <a
            href="#"
            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
            aria-label="Instagram"
          >
            <FaInstagram className="w-5 h-5" />
          </a>

          {/* LinkedIn */}
          <a
            href="#"
            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
            aria-label="LinkedIn"
          >
            <FaLinkedin className="w-5 h-5" />
          </a>

          {/* TikTok */}
          <a
            href="#"
            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
            aria-label="TikTok"
          >
            <FaTiktok className="w-5 h-5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
