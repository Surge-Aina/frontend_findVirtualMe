import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export function getPortfolioCardPath(p) {
  if (!p || !p._id) return null;

  const portfolioType = p.portfolioType || p.template;

  if (p.sections || p.template) {
    return `/portfolios/view/${p._id}`;
  }

  switch (portfolioType) {
    case "Handyman":
    case "handyman":
      return `/portfolios/handyman/${p._id}`;
    case "CleaningLady":
      return `/portfolios/cleaningService/${p._id}/about`;
    case "LocalVendor": {
      const username = (p.name || p.email || "vendor").toLowerCase().replace(/\s+/g, "-");
      return `/portfolios/vendor/${username}/${p._id}`;
    }
    case "ProjectManager":
    case "projectManager":
      return `/portfolios/ProjectManager/${p._id}`;
    case "Healthcare":
    case "healthcare":
      return `/portfolios/healthcare/${p._id}`;
    default:
      return `/portfolios/view/${p._id}`;
  }
}

export function useHandleCardClick() {
  const navigate = useNavigate();

  const handleCardClick = (p) => {
    if (!p || !p._id) {
      toast.error("Portfolio not found.");
      return;
    }
    const path = getPortfolioCardPath(p);
    if (path) navigate(path);
  };

  return { handleCardClick };
}