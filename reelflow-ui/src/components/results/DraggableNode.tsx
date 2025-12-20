'use client';

import { useState } from 'react';
import Draggable from 'react-draggable';

interface DraggableNodeProps {
  initialPosition: { x: number; y: number };
  isDark: boolean;
  color: string;
  title: string;
  subtitle: string;
  details: string[];
}

const DraggableNode: React.FC<DraggableNodeProps> = ({
  initialPosition,
  isDark,
  color,
  title,
  subtitle,
  details,
}) => {
  const [position, setPosition] = useState(initialPosition);

  const colorClasses = {
    pink: isDark ? 'bg-pink-900/40 border-pink-500/40 text-pink-300' : 'bg-pink-100 border-pink-300 text-pink-800',
    blue: isDark ? 'bg-blue-900/40 border-blue-500/40 text-blue-300' : 'bg-blue-100 border-blue-300 text-blue-800',
    green: isDark ? 'bg-green-900/40 border-green-500/40 text-green-300' : 'bg-green-100 border-green-300 text-green-800',
    yellow: isDark ? 'bg-yellow-900/40 border-yellow-500/40 text-yellow-300' : 'bg-yellow-100 border-yellow-300 text-yellow-800',
    indigo: isDark ? 'bg-indigo-900/40 border-indigo-500/40 text-indigo-300' : 'bg-indigo-100 border-indigo-300 text-indigo-800',
    red: isDark ? 'bg-red-900/40 border-red-500/40 text-red-300' : 'bg-red-100 border-red-300 text-red-800',
  };

  return (
    <Draggable
      defaultPosition={initialPosition}
      onDrag={(e, data) => setPosition({ x: data.x, y: data.y })}
      bounds="parent"
    >
      <div
        className={`absolute px-4 py-3 rounded-xl border-2 cursor-move hover:scale-105 transition-all duration-300 shadow-lg backdrop-blur-sm max-w-xs z-20 ${
          colorClasses[color as keyof typeof colorClasses]
        }`}
        style={{ userSelect: 'none' }}
      >
        <div className="font-semibold text-sm mb-1">{title}</div>
        <div className="text-xs mb-2 opacity-90">{subtitle}</div>
        <div className="text-xs space-y-1">
          {details.map((detail, i) => (
            <div key={i} className="truncate opacity-75">
              {detail}
            </div>
          ))}
        </div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2 border-current opacity-50"></div>
      </div>
    </Draggable>
  );
};

export default DraggableNode;