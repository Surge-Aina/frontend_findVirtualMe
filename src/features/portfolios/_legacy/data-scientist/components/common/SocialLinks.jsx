import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Mail, Github, Linkedin } from 'lucide-react';
import {
  legacyPortfolioLinkShows,
  resolveLegacyPortfolioLink,
} from '@/features/portfolios/shared/sanitizeLegacyPortfolioLink';

const SocialLinks = () => {
  const { portfolio, loading } = usePortfolio();

  if (loading) {
    return null;
  }

  // Get contact information from portfolio - check all contact items
  const contactItems = portfolio?.contact || [];
  let email = null;
  let github = null;
  let linkedin = null;

  // Look through all contact items to find email, github, and linkedin
  contactItems.forEach(item => {
    const content = item.content || {};
    if (content.email && !email) email = content.email;
    if (content.github && !github) github = content.github;
    if (content.linkedin && !linkedin) linkedin = content.linkedin;
  });

  // Don't render if no social links are available
  if (!email && !github && !linkedin) {
    return null;
  }

  const emailLink = email
    ? resolveLegacyPortfolioLink(`mailto:${email}`)
    : { render: false };
  const githubLink = resolveLegacyPortfolioLink(github, "noopener noreferrer");
  const linkedinLink = resolveLegacyPortfolioLink(linkedin, "noopener noreferrer");

  return (
    <div className="flex items-center space-x-3 sm:space-x-4">
      {emailLink.render && (
        <a
          href={emailLink.href}
          className="flex items-center space-x-1 sm:space-x-2 text-terminal-textDim hover:text-terminal-accent transition-colors duration-200 font-mono text-xs sm:text-sm"
          title="Send Email"
        >
          <Mail className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Email</span>
        </a>
      )}

      {legacyPortfolioLinkShows(github, githubLink) && (
        <a
          href={githubLink.href}
          target="_blank"
          rel={githubLink.rel}
          className="flex items-center space-x-1 sm:space-x-2 text-terminal-textDim hover:text-terminal-accent transition-colors duration-200 font-mono text-xs sm:text-sm"
          title="View GitHub Profile"
        >
          <Github className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">GitHub</span>
        </a>
      )}

      {legacyPortfolioLinkShows(linkedin, linkedinLink) && (
        <a
          href={linkedinLink.href}
          target="_blank"
          rel={linkedinLink.rel}
          className="flex items-center space-x-1 sm:space-x-2 text-terminal-textDim hover:text-terminal-accent transition-colors duration-200 font-mono text-xs sm:text-sm"
          title="View LinkedIn Profile"
        >
          <Linkedin className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">LinkedIn</span>
        </a>
      )}
    </div>
  );
};

export default SocialLinks;
