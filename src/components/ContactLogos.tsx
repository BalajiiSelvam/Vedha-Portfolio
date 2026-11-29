import { ContactChannelId } from '../types/contact';

interface ContactLogoProps {
  id: ContactChannelId;
  className?: string;
}

export function ContactLogo({ id, className = 'h-9 w-9' }: ContactLogoProps) {
  switch (id) {
    case 'gmail':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Official 5-colour Gmail M Logo */}
          <path
            d="M8 50H17.5V28.8L4 18.6V46C4 48.2 5.8 50 8 50Z"
            fill="#4285F4"
          />
          <path
            d="M46.5 50H56C58.2 50 60 48.2 60 46V18.6L46.5 28.8V50Z"
            fill="#34A853"
          />
          <path
            d="M46.5 16.5V28.8L60 18.6V14C60 9.05 54.35 6.23 50.4 9.2L46.5 16.5Z"
            fill="#FBBC05"
          />
          <path
            d="M17.5 28.8V16.5L32 27.4L46.5 16.5V28.8L32 39.7L17.5 28.8Z"
            fill="#EA4335"
          />
          <path
            d="M4 14V18.6L17.5 28.8V16.5L13.6 9.2C9.65 6.23 4 9.05 4 14Z"
            fill="#C5221F"
          />
        </svg>
      );

    case 'linkedin':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="10" fill="#0A66C2" />
          <circle cx="20.2" cy="20.4" r="4.1" fill="#FFFFFF" />
          <rect x="16.6" y="27.4" width="7.2" height="22.4" rx="1.2" fill="#FFFFFF" />
          <path
            d="M28.6 27.4H35.4V30.5H35.5C36.5 28.7 38.9 26.8 42.5 26.8C49.9 26.8 51.3 31.6 51.3 37.9V49.8H44.1V39.3C44.1 36.8 44 33.6 40.6 33.6C37.1 33.6 36.6 36.3 36.6 39.1V49.8H29.4V27.4H28.6Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'github':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M32 6C17.64 6 6 17.64 6 32C6 43.49 13.45 53.24 23.78 56.68C25.08 56.92 25.56 56.12 25.56 55.43C25.56 54.81 25.54 53.17 25.52 51C18.29 52.57 16.77 47.52 16.77 47.52C15.59 44.52 13.88 43.72 13.88 43.72C11.52 42.11 14.06 42.14 14.06 42.14C16.67 42.32 18.04 44.82 18.04 44.82C20.36 48.79 24.13 47.64 25.61 46.98C25.85 45.3 26.52 44.15 27.26 43.5C21.49 42.84 15.42 40.61 15.42 30.67C15.42 27.84 16.43 25.52 18.09 23.71C17.82 23.05 16.93 20.41 18.35 16.84C18.35 16.84 20.53 16.14 25.5 19.5C27.57 18.92 29.8 18.63 32 18.62C34.2 18.63 36.43 18.92 38.51 19.5C43.47 16.14 45.65 16.84 45.65 16.84C47.07 20.41 46.18 23.05 45.91 23.71C47.57 25.52 48.58 27.84 48.58 30.67C48.58 40.64 42.5 42.83 36.71 43.48C37.64 44.28 38.47 45.86 38.47 48.29C38.47 51.77 38.44 54.57 38.44 55.43C38.44 56.13 38.91 56.94 40.23 56.68C50.55 53.23 58 43.49 58 32C58 17.64 46.36 6 32 6Z"
            fill="#F5F0E6"
          />
        </svg>
      );
  }
}
