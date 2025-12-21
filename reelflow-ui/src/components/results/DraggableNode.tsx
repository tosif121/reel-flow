'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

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
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef({ x: 0, y: 0 });

  const colorClasses = {
    pink: isDark ? 'bg-pink-900/40 border-pink-500/40 text-pink-300' : 'bg-pink-100 border-pink-300 text-pink-800',
    blue: isDark ? 'bg-blue-900/40 border-blue-500/40 text-blue-300' : 'bg-blue-100 border-blue-300 text-blue-800',
    green: isDark ? 'bg-green-900/40 border-green-500/40 text-green-300' : 'bg-green-100 border-green-300 text-green-800',
    yellow: isDark ? 'bg-yellow-900/40 border-yellow-500/40 text-yellow-300' : 'bg-yellow-100 border-yellow-300 text-yellow-800',
    indigo: isDark ? 'bg-indigo-900/40 border-indigo-500/40 text-indigo-300' : 'bg-indigo-100 border-indigo-300 text-indigo-800',
    red: isDark ? 'bg-red-900/40 border-red-500/40 text-red-300' : 'bg-red-100 border-red-300 text-red-800',
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  }, [position]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragStart.current.x;
    const newY = e.clientY - dragStart.current.y;
    
    // Get the parent container bounds for proper constraint
    const parentElement = dragRef.current?.parentElement;
    if (parentElement) {
      const parentRect = parentElement.getBoundingClientRect();
      const nodeWidth = 300; // max-w-xs is roughly 300px
      const nodeHeight = 200; // approximate height
      
      const boundedX = Math.max(0, Math.min(newX, parentRect.width - nodeWidth));
      const boundedY = Math.max(0, Math.min(newY, parentRect.height - nodeHeight));
      
      setPosition({ x: boundedX, y: boundedY });
    } else {
      // Fallback to original behavior
      setPosition({ x: newX, y: newY });
    }
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add global mouse event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return (
    <div
      ref={dragRef}
      className={`absolute px-4 py-3 rounded-xl border-2 cursor-grab hover:cursor-grabbing hover:scale-105 transition-all duration-300 shadow-lg backdrop-blur-sm max-w-xs z-20 ${
        colorClasses[color as keyof typeof colorClasses]
      } ${isDragging ? 'scale-105 shadow-2xl cursor-grabbing' : ''}`}
      style={{ 
        userSelect: 'none',
        left: position.x,
        top: position.y,
        transform: isDragging ? 'rotate(2deg)' : 'rotate(0deg)',
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="font-semibold text-sm mb-1 flex items-center justify-between">
        {title}
        <div className="text-xs opacity-50">⋮⋮</div>
      </div>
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
  );
};

export default DraggableNode;