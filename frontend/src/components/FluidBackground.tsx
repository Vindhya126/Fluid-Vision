import "./FluidBackground.css";

export default function FluidBackground() {
  return (
    <div className="fluid-background" aria-hidden="true">
      <div className="fluid-glow fluid-glow--left" />
      <div className="fluid-glow fluid-glow--right" />

      <svg
        className="fluid-waves"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="liquid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".15" />
            <stop offset="28%" stopColor="#c7d2cf" stopOpacity=".7" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset="70%" stopColor="#d6c7b2" stopOpacity=".65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity=".3" />
          </linearGradient>

          <linearGradient id="waveEdge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset="50%" stopColor="#9baaa5" stopOpacity=".5" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity=".1" />
          </linearGradient>

          <filter id="softGlow" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="10" />
          </filter>

          <radialGradient id="drop" cx="30%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset="55%" stopColor="#e6e4dc" stopOpacity=".45" />
            <stop offset="85%" stopColor="#a9b5b0" stopOpacity=".6" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity=".95" />
          </radialGradient>
        </defs>

        <path
          d="M-100 675 C180 810 340 680 560 620 S900 730 1100 605 S1340 490 1540 390"
          fill="none"
          stroke="#bdb6a8"
          strokeOpacity=".22"
          strokeWidth="100"
          filter="url(#softGlow)"
        />

        <path
          d="M-100 650 C140 800 340 730 540 620 S820 480 980 570 S1240 690 1540 390 L1540 470 C1270 760 1110 680 950 625 S700 555 550 680 S190 845 -100 730 Z"
          fill="url(#liquid)"
        />

        <path
          d="M-100 650 C140 800 340 730 540 620 S820 480 980 570 S1240 690 1540 390"
          fill="none"
          stroke="url(#waveEdge)"
          strokeWidth="4"
        />

        <path
          d="M-100 700 C160 830 370 755 565 660 S820 530 980 605 S1250 715 1540 440"
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".75"
          strokeWidth="2"
        />

        <g className="fluid-drop">
          <circle
            cx="1045"
            cy="385"
            r="100"
            fill="none"
            stroke="#ffffff"
            strokeOpacity=".55"
          />
          <circle
            cx="1045"
            cy="385"
            r="115"
            fill="none"
            stroke="#b9b8ad"
            strokeOpacity=".35"
            strokeDasharray="2 12"
          />

          <path
            d="M1045 280 C1025 320 982 363 982 408 A63 63 0 0 0 1108 408 C1108 363 1065 320 1045 280 Z"
            fill="url(#drop)"
            stroke="#ffffff"
            strokeWidth="2.5"
          />

          <path
            d="M1021 355 Q1000 391 1008 414"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
          />

          <path
            d="M1065 340 Q1090 376 1087 405"
            fill="none"
            stroke="#aab4ae"
            strokeOpacity=".55"
            strokeWidth="2"
          />

          <ellipse
            cx="1020"
            cy="370"
            rx="5"
            ry="10"
            fill="#ffffff"
            opacity=".9"
          />
        </g>

        <g fill="url(#drop)" stroke="#ffffff" strokeWidth="1.5">
          <circle className="fluid-bubble bubble-one" cx="1000" cy="215" r="9" />
          <circle className="fluid-bubble bubble-two" cx="1210" cy="505" r="13" />
          <circle className="fluid-bubble bubble-three" cx="700" cy="670" r="8" />
          <circle className="fluid-bubble bubble-four" cx="1330" cy="570" r="7" />
        </g>
      </svg>

      <div className="fluid-grain" />
    </div>
  );
}