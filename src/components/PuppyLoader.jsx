export default function PuppyLoader({
  message = "Finding a cozy little place for you...",
  subMessage = "Just a paw-se while we fetch the latest student stays!",
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-[#e8dac8]/90 bg-[#fffdf9]/95 px-6 py-10 text-center shadow-sm backdrop-blur-md transition-colors duration-300 dark:border-[#4a3327] dark:bg-[#2a1c15]/95"
    >
      <div className="relative flex h-32 w-56 items-center justify-center overflow-hidden">
        {/* Soft ambient ground glow */}
        <div
          aria-hidden="true"
          className="absolute bottom-3 h-4 w-36 rounded-full bg-[#e6c88a]/50 blur-md dark:bg-[#e6c88a]/15"
        />

        {/* Animated trail of tiny paw prints */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 120"
          className="h-full w-full overflow-visible"
        >
          {/* Soft ground path */}
          <line
            x1="20"
            y1="103"
            x2="200"
            y2="103"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="4 6"
            className="text-[#dfccb5] dark:text-[#573d2f]"
          />

          {/* Tiny fading paw prints behind puppy */}
          <g className="puppy-paw-1 fill-[#c67a4b]/75 dark:fill-[#e6c88a]/45">
            <ellipse cx="42" cy="96" rx="3.2" ry="2.2" />
            <circle cx="38" cy="92" r="1.1" />
            <circle cx="42" cy="91" r="1.1" />
            <circle cx="46" cy="92" r="1.1" />
          </g>
          <g className="puppy-paw-2 fill-[#c67a4b]/75 dark:fill-[#e6c88a]/45">
            <ellipse cx="66" cy="98" rx="3.2" ry="2.2" />
            <circle cx="62" cy="94" r="1.1" />
            <circle cx="66" cy="93" r="1.1" />
            <circle cx="70" cy="94" r="1.1" />
          </g>

          {/* Ground shadow under puppy */}
          <ellipse
            cx="120"
            cy="103"
            rx="28"
            ry="4.5"
            className="puppy-shadow fill-[#221610]/12 dark:fill-[#0f0906]/55"
          />

          {/* Cute Walking Puppy Group */}
          <g className="puppy-walk-bob" transform="translate(70, 18)">
            {/* Back-left leg (behind body) */}
            <g className="puppy-leg-b" style={{ transformOrigin: "34px 58px" }}>
              <rect x="29" y="55" width="9" height="24" rx="4.5" fill="#c9763d" />
              <ellipse cx="34" cy="79" rx="6" ry="3.8" fill="#fff2e2" />
            </g>

            {/* Front-left leg (behind body) */}
            <g className="puppy-leg-a" style={{ transformOrigin: "64px 58px" }}>
              <rect x="59" y="55" width="9" height="24" rx="4.5" fill="#c9763d" />
              <ellipse cx="64.5" cy="79" rx="6" ry="3.8" fill="#fff2e2" />
            </g>

            {/* Wagging Tail */}
            <g className="puppy-tail-wag" style={{ transformOrigin: "23px 45px" }}>
              <path
                d="M23 46 C 11 40, 8 27, 16 22 C 20 20, 23 25, 20 31 C 18 35, 22 40, 26 42 Z"
                fill="#d9874c"
              />
              <circle cx="16.5" cy="24" r="3.5" fill="#fff2e2" />
            </g>

            {/* Fluffy Body */}
            <rect x="22" y="37" width="52" height="30" rx="15" fill="#eab382" />
            {/* Creamy soft belly patch */}
            <ellipse cx="48" cy="61" rx="18" ry="6.5" fill="#fff2e2" />
            {/* Cute back spot */}
            <ellipse cx="36" cy="43" rx="8.5" ry="5" fill="#c9763d" opacity="0.55" />

            {/* Back-right leg (in front of body) */}
            <g className="puppy-leg-a" style={{ transformOrigin: "28px 57px" }}>
              <rect x="23" y="54" width="10" height="26" rx="5" fill="#e29d66" />
              <ellipse cx="29" cy="80" rx="6.5" ry="4" fill="#fff4e8" />
            </g>

            {/* Front-right leg (in front of body) */}
            <g className="puppy-leg-b" style={{ transformOrigin: "68px 57px" }}>
              <rect x="63" y="54" width="10" height="26" rx="5" fill="#e29d66" />
              <ellipse cx="69" cy="80" rx="6.5" ry="4" fill="#fff4e8" />
            </g>

            {/* Burnt Amber Collar & Champagne Gold Tag */}
            <path
              d="M57 38 Q67 45 74 37"
              fill="none"
              stroke="#9e531a"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <circle cx="71" cy="45" r="3.6" fill="#e6c88a" stroke="#9e531a" strokeWidth="1" />

            {/* Cute Head */}
            <g transform="translate(55, 10)">
              {/* Back ear */}
              <ellipse
                cx="30"
                cy="14"
                rx="6.5"
                ry="11"
                transform="rotate(-16 30 14)"
                fill="#9f4e27"
              />

              {/* Rounded Head */}
              <ellipse cx="19" cy="18" rx="19.5" ry="17.5" fill="#f0be8f" />

              {/* Cream Muzzle */}
              <ellipse cx="26" cy="23.5" rx="10.5" ry="8" fill="#fff4e8" />

              {/* Shiny Nose */}
              <ellipse cx="32.5" cy="20.5" rx="4.2" ry="3" fill="#431a08" />
              <ellipse cx="31.5" cy="19.6" rx="1.3" ry="0.8" fill="#ffffff" opacity="0.7" />

              {/* Happy Little Smile & Tongue */}
              <path
                d="M27.5 25.5 Q30 28.5 32.5 25.5"
                fill="none"
                stroke="#6b2d12"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M29.2 26.8 Q30.5 31 32 26.8 Z"
                fill="#fb7185"
              />

              {/* Glossy Eyes */}
              <circle cx="24" cy="14" r="3.1" fill="#2c150a" />
              <circle cx="25" cy="13" r="1.1" fill="#ffffff" />
              <circle cx="13" cy="15.5" r="2.7" fill="#2c150a" />
              <circle cx="13.8" cy="14.6" r="1" fill="#ffffff" />

              {/* Rosy Cheek */}
              <ellipse cx="17" cy="22.5" rx="3.4" ry="2" fill="#fda4af" opacity="0.72" />

              {/* Floppy Front Ear (bounces gently) */}
              <g className="puppy-ear-bob" style={{ transformOrigin: "9px 10px" }}>
                <ellipse
                  cx="5.5"
                  cy="19"
                  rx="7"
                  ry="12.5"
                  transform="rotate(14 5.5 19)"
                  fill="#a8562e"
                />
              </g>
            </g>
          </g>
        </svg>
      </div>

      <p className="mt-2 text-base font-extrabold text-[#221610] dark:text-[#faf3e8]">
        {message}
      </p>
      {subMessage && (
        <p className="mt-1 text-xs font-medium text-[#6e5242] dark:text-[#decbb8]">
          {subMessage}
        </p>
      )}
    </div>
  );
}
