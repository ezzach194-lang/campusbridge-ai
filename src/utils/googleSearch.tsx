import React from 'react';
import { Search, ExternalLink } from 'lucide-react';

export function getGoogleSearchUrl(title: string, organization?: string, type?: string): string {
  const cleanTitle = title.replace(/[^\w\s]/gi, '').trim();
  const cleanOrg = organization ? organization.replace(/[^\w\s]/gi, '').trim() : '';
  const query = `${cleanTitle} ${cleanOrg} ${type || ''} official`.replace(/\s+/g, ' ').trim();
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

interface GoogleSearchButtonProps {
  title: string;
  organization?: string;
  type?: string;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const GoogleSearchButton: React.FC<GoogleSearchButtonProps> = ({
  title,
  organization,
  type,
  label = 'Search on Google',
  className = '',
  size = 'md',
}) => {
  const url = getGoogleSearchUrl(title, organization, type);

  let sizeClass = 'px-3.5 py-1.5 text-xs space-x-1.5 rounded-xl';
  if (size === 'sm') {
    sizeClass = 'px-2.5 py-1 text-[11px] space-x-1 rounded-lg';
  } else if (size === 'lg') {
    sizeClass = 'px-4 py-2.5 text-xs sm:text-sm space-x-2 rounded-xl';
  }

  const combinedClass = [
    'inline-flex',
    'items-center',
    'justify-center',
    'font-bold',
    'bg-slate-800',
    'hover:bg-indigo-600',
    'text-slate-200',
    'hover:text-white',
    'border',
    'border-slate-700',
    'hover:border-indigo-400',
    'transition-all',
    'cursor-pointer',
    'shadow-sm',
    'group',
    sizeClass,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={combinedClass}
      title={`Search Google for official info on ${title}`}
    >
      <Search className="w-3.5 h-3.5 text-amber-400 group-hover:text-white shrink-0" />
      <span>{label}</span>
      <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-white shrink-0 opacity-70" />
    </a>
  );
};
