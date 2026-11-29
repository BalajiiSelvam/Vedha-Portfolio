export function MobileRestrictedScreen() {
  return (
    <main
      aria-labelledby="mobile-restriction-heading"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-black px-7 py-12 text-center text-[#F3EFE6]"
    >
      {/* Subtle radial atmosphere matching the dark portfolio theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(244, 162, 97, 0.08) 0%, rgba(122, 162, 247, 0.04) 28%, rgba(0, 0, 0, 0) 64%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-[360px] flex-col items-center">
        {/* Subtle custom laptop illustration matching the dark portfolio palette */}
        <div className="mb-8 flex items-center justify-center">
          <svg
            width="164"
            height="112"
            viewBox="0 0 164 112"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Laptop computer illustration"
            className="h-auto w-[152px] sm:w-[164px]"
          >
            {/* Soft under-chassis shadow */}
            <ellipse
              cx="82"
              cy="101"
              rx="66"
              ry="5"
              fill="rgba(244, 162, 97, 0.09)"
            />

            {/* Outer laptop display lid */}
            <rect
              x="24"
              y="10"
              width="116"
              height="74"
              rx="8"
              fill="#0E121B"
              stroke="rgba(243, 239, 230, 0.34)"
              strokeWidth="1.75"
            />

            {/* Subtle top accent sheen along lid */}
            <path
              d="M34 10.75H130"
              stroke="#F4A261"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Inner dark display panel */}
            <rect
              x="31"
              y="17"
              width="102"
              height="60"
              rx="4"
              fill="#141925"
              stroke="rgba(243, 239, 230, 0.1)"
              strokeWidth="1"
            />

            {/* Minimal desktop layout wireframe inside the screen */}
            <rect
              x="39"
              y="24"
              width="86"
              height="6"
              rx="2"
              fill="rgba(243, 239, 230, 0.06)"
            />
            <circle cx="43.5" cy="27" r="1.4" fill="#F28482" fillOpacity="0.85" />
            <circle cx="48.5" cy="27" r="1.4" fill="#E9C46A" fillOpacity="0.85" />
            <circle cx="53.5" cy="27" r="1.4" fill="#7BD88F" fillOpacity="0.85" />

            {/* Left hero lines inside screen */}
            <rect
              x="41"
              y="39"
              width="34"
              height="4.5"
              rx="2.25"
              fill="#F4A261"
              fillOpacity="0.82"
            />
            <rect
              x="41"
              y="48"
              width="44"
              height="3"
              rx="1.5"
              fill="#F3EFE6"
              fillOpacity="0.34"
            />
            <rect
              x="41"
              y="54.5"
              width="38"
              height="3"
              rx="1.5"
              fill="#F3EFE6"
              fillOpacity="0.22"
            />
            <rect
              x="41"
              y="62"
              width="22"
              height="3"
              rx="1.5"
              fill="#7BD88F"
              fillOpacity="0.6"
            />

            {/* Right framed card inside screen */}
            <rect
              x="95"
              y="37"
              width="28"
              height="31"
              rx="4"
              fill="rgba(122, 162, 247, 0.1)"
              stroke="#7AA2F7"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <circle
              cx="109"
              cy="49"
              r="4.5"
              fill="#7AA2F7"
              fillOpacity="0.35"
            />
            <path
              d="M101 62.5C102.5 58.2 105.4 56.5 109 56.5C112.6 56.5 115.5 58.2 117 62.5"
              stroke="#7AA2F7"
              strokeOpacity="0.55"
              strokeWidth="1.3"
              strokeLinecap="round"
            />

            {/* Laptop base deck */}
            <path
              d="M10 86.5C10 85.1193 11.1193 84 12.5 84H151.5C152.881 84 154 85.1193 154 86.5V88.5C154 92.0899 151.09 95 147.5 95H16.5C12.9101 95 10 92.0899 10 88.5V86.5Z"
              fill="#151B27"
              stroke="rgba(243, 239, 230, 0.34)"
              strokeWidth="1.6"
            />

            {/* Center palm notch */}
            <path
              d="M68 84H96V86.2C96 87.3046 95.1046 88.2 94 88.2H70C68.8954 88.2 68 87.3046 68 86.2V84Z"
              fill="#0B0E15"
              stroke="rgba(243, 239, 230, 0.2)"
              strokeWidth="1"
            />
          </svg>
        </div>

        {/* Thin warm accent hairline */}
        <div
          aria-hidden="true"
          className="mb-6 h-[1.5px] w-14 rounded-full bg-[#F4A261]/60"
        />

        {/* Main Prominent Message */}
        <h1
          id="mobile-restriction-heading"
          className="text-balance text-[34px] leading-[1.15] tracking-[0.02em] text-[#F5F0E6] sm:text-[38px]"
        >
          Open in Laptop or Computer
        </h1>

        {/* Supporting Message */}
        <p className="mt-4 max-w-[320px] text-[19px] leading-[1.55] tracking-[0.015em] text-[#A4ACB9]">
          This portfolio is designed for the best experience on a laptop or
          desktop. Please open it using a computer.
        </p>
      </div>
    </main>
  );
}
