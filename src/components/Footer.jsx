import { useProfile } from "./ProfileContext";

const Footer = () => {
  const profile = useProfile() || {};
  const currentYear = new Date().getFullYear();

  return (
    <footer>
      <center>
        <hr className="my-3 border-gray-400 opacity-15 sm:mx-auto lg:my-6 text-center" />
        <span className="block text-sm pb-4 text-gray-500 text-center dark:text-gray-400">
          © {currentYear}{" "}
          <a href="#" className="hover:underline">
            {profile.full_name ? profile.full_name.split(' ')[0] + "™" : "EkiZR™"}
          </a>
          . All Rights Reserved.
        </span>
      </center>
    </footer>
  );
};

export default Footer;