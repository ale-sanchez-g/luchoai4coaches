import Link from 'next/link';
import Icon from './Icon';

interface ErrorMessageProps {
  children: string;
  className?: string;
  link?: { href: string; text: string };
}

export default function ErrorMessage({ children, className = '', link }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border border-pitch-green/30 border-l-4 border-l-red-500 bg-red-50 p-3 text-left ${className}`}
    >
      <Icon name="worried" size={32} />
      <div className="min-w-0 space-y-1">
        <p className="break-words text-sm font-medium text-pitch-dark">{children}</p>
        {link && (
          <Link
            href={link.href}
            className="inline-block py-1 text-sm font-semibold text-pitch-dark underline hover:decoration-2"
          >
            {link.text} <span aria-hidden="true">&rarr;</span>
          </Link>
        )}
      </div>
    </div>
  );
}
