import React from "react";

interface AppLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | number;
  square?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({ className = "", size = "md", square = false }) => {
  let widthClass = "w-10 h-10";
  if (size === "sm") widthClass = "w-8 h-8";
  if (size === "md") widthClass = "w-12 h-12";
  if (size === "lg") widthClass = "w-16 h-16";
  if (size === "xl") widthClass = "w-32 h-32";
  
  const style = typeof size === "number" ? { width: size, height: size } : {};
  const customGradientStyle = {
    background: "linear-gradient(135deg, #d31e5b 15%, #10182b 55%, #f26219 100%)",
    ...style
  };

  return (
    <div 
      id="app-logo-container"
      className={`relative flex flex-col items-center justify-center shadow-lg select-none overflow-hidden transition-all duration-300 hover:shadow-xl ${
        square ? "rounded-none" : "rounded-[24%]"
      } ${widthClass} ${className}`}
      style={customGradientStyle}
    >
      {/* Glossy top highlight for that perfect real mobile app glass effect */}
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/12 to-transparent pointer-events-none" />
      
      {/* Real high-fidelity SVG render of the brand logo */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[92%] h-[92%] text-white"
      >
        {/* Soft shadow drop for Arabic Text "فسحني" */}
        <text
          x="100"
          y="56"
          fill="#100b1d"
          fontSize="46"
          fontWeight="900"
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontFamily: "'Cairo', 'system-ui', sans-serif" }}
          className="font-black select-none opacity-30 translate-y-1.5"
        >
          فسحني
        </text>

        {/* Real Arabic text "فسحني" styled with Cairo font, bright pink/rose fill and white stroke */}
        <text
          x="100"
          y="56"
          fill="#ff4f7e"
          stroke="white"
          strokeWidth="3.5"
          strokeLinejoin="round"
          fontSize="46"
          fontWeight="900"
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontFamily: "'Cairo', 'system-ui', sans-serif" }}
          className="font-black select-none"
        >
          فسحني
        </text>
        
        {/* Fill overlay */}
        <text
          x="100"
          y="56"
          fill="#ff4375"
          fontSize="46"
          fontWeight="900"
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontFamily: "'Cairo', 'system-ui', sans-serif" }}
          className="font-black select-none"
        >
          فسحني
        </text>

        {/* English script text "Fassahni" in gorgeous handwritten cursive overlay */}
        <g transform="rotate(-9, 134, 66)">
          <text
            x="134"
            y="66"
            fill="white"
            fontSize="28"
            style={{ fontFamily: "'Dancing Script', 'Brush Script MT', cursive" }}
            className="font-bold select-none"
            letterSpacing="-0.5"
          >
            Fassahni
          </text>
        </g>

        {/* White brand illustration: cute skateboard sun with waving rays & location pin */}
        <g stroke="white" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
          
          {/* Smiling Sun Main Circle */}
          <circle cx="78" cy="112" r="19" fill="#9f1239" fillOpacity="0.15" />

          {/* Happy winking/smiling eyes */}
          <path d="M 69 110 C 70 108, 73 108, 74 110" fill="none" strokeWidth="3.5" />
          <path d="M 81 110 C 82 108, 85 108, 86 110" fill="none" strokeWidth="3.5" />
          <path d="M 72 118 C 74 121, 81 121, 83 118" fill="none" strokeWidth="3.5" />

          {/* Continuous sun rays path */}
          <path 
            d="M 78 88 
               C 84 83, 88 88, 91 92 
               C 95 96, 98 92, 100 97 
               C 102 102, 107 100, 106 106 
               C 105 112, 109 114, 106 119 
               C 103 124, 106 128, 102 131
               C 98 134, 98 139, 93 137 
               C 88 135, 85 139, 80 137 
               C 75 135, 71 139, 67 136 
               C 63 133, 59 135, 56 131 
               C 53 127, 49 125, 51 119 
               C 53 113, 49 110, 51 105 
               C 53 100, 57 100, 59 95 
               C 61 90, 66 92, 70 88
               C 74 84, 75 90, 78 88 Z" 
            fill="none" 
            strokeWidth="4.5"
          />

          {/* Skateboard path */}
          <path d="M 36 158 Q 84 132 144 119 C 147 118, 151 121, 153 125" />
          <path d="M 40 168 Q 88 142 148 129 C 151 128, 154 130, 153 133" />
          <path d="M 36 158 C 31 159, 30 164, 34 167 L 40 168" />

          {/* Skateboard Wheels */}
          <circle cx="82" cy="153" r="5.5" fill="none" strokeWidth="4.5" />
          <circle cx="128" cy="140" r="5.5" fill="none" strokeWidth="4.5" />

          {/* Sun legs */}
          <path d="M 72 131 L 78 149" strokeWidth="4.5" />
          <path d="M 85 131 L 98 140" strokeWidth="4.5" />

          {/* Location Pin loop */}
          <path d="M 112 152 Q 120 164 135 164 C 155 164, 178 138, 170 122 C 162 106, 148 114, 142 126 L 128 146" strokeWidth="4.5" fill="none" />
          <circle cx="156" cy="127" r="3" fill="white" />
        </g>
      </svg>
    </div>
  );
};
