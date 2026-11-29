import { PlatformId } from '../types/codingProfiles';

interface PlatformLogoProps {
  id: PlatformId;
  className?: string;
}

export function PlatformLogo({ id, className = 'h-10 w-10' }: PlatformLogoProps) {
  switch (id) {
    case 'leetcode':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* LeetCode grey horizontal code dash */}
          <path
            d="M27.4 37.2H51.6C53.6 37.2 55.2 35.6 55.2 33.6C55.2 31.6 53.6 30 51.6 30H27.4C25.4 30 23.8 31.6 23.8 33.6C23.8 35.6 25.4 37.2 27.4 37.2Z"
            fill="#B3B3B3"
          />
          {/* LeetCode signature golden-orange angled C bracket */}
          <path
            d="M44.7 45.6L37.5 52.8C33.4 56.9 26.8 56.9 22.7 52.8L11.2 41.3C7.1 37.2 7.1 30.6 11.2 26.5L22.7 15C26.8 10.9 33.4 10.9 37.5 15L44.7 22.2C46.1 23.6 48.4 23.6 49.8 22.2C51.2 20.8 51.2 18.5 49.8 17.1L42.6 9.9C35.7 3 24.5 3 17.6 9.9L6.1 21.4C-0.8 28.3 -0.8 39.5 6.1 46.4L17.6 57.9C24.5 64.8 35.7 64.8 42.6 57.9L49.8 50.7C51.2 49.3 51.2 47 49.8 45.6C48.4 44.2 46.1 44.2 44.7 45.6Z"
            fill="#FFA116"
            transform="translate(4 0) scale(0.92)"
          />
          {/* LeetCode white upper diagonal stem */}
          <path
            d="M22.2 25.1L36.8 10.5C38.2 9.1 38.2 6.8 36.8 5.4C35.4 4 33.1 4 31.7 5.4L17.1 20C15.7 21.4 15.7 23.7 17.1 25.1C18.5 26.5 20.8 26.5 22.2 25.1Z"
            fill="#F5F0E6"
          />
        </svg>
      );

    case 'codeforces':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Left Yellow Bar */}
          <rect x="6" y="24" width="14" height="32" rx="3.5" fill="#FFC107" />
          {/* Center Blue Bar (Tallest) */}
          <rect x="25" y="10" width="14" height="46" rx="3.5" fill="#1F8ACB" />
          {/* Right Crimson-Red Bar */}
          <rect x="44" y="31" width="14" height="25" rx="3.5" fill="#D32F2F" />
        </svg>
      );

    case 'codechef':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Classic CodeChef Chef Toque Hat */}
          <path
            d="M17.5 31.5C12.2 31.5 8.5 27.6 8.5 22.8C8.5 18.4 11.7 14.9 16 14.3C17.4 9.5 22 6 27.4 6C30.4 6 33.1 7.1 35.1 8.9C37.1 7.1 39.8 6 42.8 6C48.2 6 52.8 9.5 54.2 14.3C58.5 14.9 61.7 18.4 61.7 22.8C61.7 27.6 58 31.5 52.7 31.5H17.5Z"
            fill="#F5F0E6"
            stroke="#8B5A2B"
            strokeWidth="2.8"
            strokeLinejoin="round"
            transform="translate(-3 0)"
          />
          {/* Hat band */}
          <rect
            x="14.5"
            y="30"
            width="35"
            height="6.5"
            rx="2.5"
            fill="#8B5A2B"
          />
          {/* Iconic CodeChef Round Glasses ("cc" spectacles) */}
          <circle
            cx="24.5"
            cy="44.5"
            r="6.2"
            fill="#141924"
            stroke="#C58B59"
            strokeWidth="3"
          />
          <circle
            cx="39.5"
            cy="44.5"
            r="6.2"
            fill="#141924"
            stroke="#C58B59"
            strokeWidth="3"
          />
          <path
            d="M30.7 44.5H33.3"
            stroke="#C58B59"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Stylized inner C lenses */}
          <path
            d="M26.6 42.6C25.9 42 24.8 41.8 23.8 42.2C22.4 42.7 21.8 44.3 22.5 45.7C23.1 46.9 24.9 47.4 26.5 46.4"
            fill="none"
            stroke="#F5F0E6"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M41.6 42.6C40.9 42 39.8 41.8 38.8 42.2C37.4 42.7 36.8 44.3 37.5 45.7C38.1 46.9 39.9 47.4 41.5 46.4"
            fill="none"
            stroke="#F5F0E6"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Signature CodeChef smile / moustache curve */}
          <path
            d="M23.5 54.5C27.2 57.6 36.8 57.6 40.5 54.5"
            fill="none"
            stroke="#C58B59"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
