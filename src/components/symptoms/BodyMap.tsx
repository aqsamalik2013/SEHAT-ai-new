
"use client";

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface BodyMapProps {
  onPartSelect: (part: string) => void;
}

// A simple representation of a human body using SVG paths
const bodyParts = {
    Head: "M 80 20 C 70 20 60 30 60 40 C 60 55 70 65 80 65 C 90 65 100 55 100 40 C 100 30 90 20 80 20 Z",
    Neck: "M 80 65 L 80 75 L 80 75 L 80 65 Z",
    Chest: "M 65 75 L 95 75 L 95 115 L 65 115 Z",
    Abdomen: "M 65 115 L 95 115 L 95 155 L 65 155 Z",
    'Left Arm': "M 65 75 L 45 75 L 35 145 L 50 145 Z",
    'Right Arm': "M 95 75 L 115 75 L 125 145 L 110 145 Z",
    'Left Leg': "M 65 155 L 80 155 L 70 230 L 55 230 Z",
    'Right Leg': "M 95 155 L 80 155 L 90 230 L 105 230 Z",
};

export default function BodyMap({ onPartSelect }: BodyMapProps) {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  return (
    <div className="flex justify-center items-center">
      <svg
        viewBox="0 0 160 250"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-xs"
        aria-label="Interactive body map"
      >
        <title>Body Map</title>
        <desc>Click on a body part to select it.</desc>
        <g>
          {Object.entries(bodyParts).map(([name, pathData]) => (
            <path
              key={name}
              d={pathData}
              onClick={() => onPartSelect(name)}
              onMouseEnter={() => setHoveredPart(name)}
              onMouseLeave={() => setHoveredPart(null)}
              className={cn(
                "fill-muted stroke-foreground/50 stroke-2 transition-all duration-200 cursor-pointer",
                "hover:fill-primary/50 hover:stroke-primary",
                "focus:fill-primary/50 focus:stroke-primary focus:outline-none"
              )}
              tabIndex={0}
              aria-label={`Select ${name}`}
            />
          ))}
        </g>
        {hoveredPart && (
            <text 
                x="80" 
                y="245" 
                textAnchor="middle" 
                className="font-bold text-lg fill-primary pointer-events-none"
            >
                {hoveredPart}
            </text>
        )}
      </svg>
    </div>
  );
}
