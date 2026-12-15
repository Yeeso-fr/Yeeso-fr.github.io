import { basePath } from "@/config/site";
import "./Logo.css";

export const Logo = () => {
  return (
    <>
      <img
        src={`${basePath}/img/logos/yeeso/logo-principal-bleu.webp`}
        alt="Yeeso"
        width={1200}
        height={349}
        className="logo logo--light"
      />
      <img
        src={`${basePath}/img/logos/yeeso/logo-principal-blanc.webp`}
        alt="Yeeso"
        width={1200}
        height={349}
        className="logo logo--dark"
      />
    </>
  );
};
