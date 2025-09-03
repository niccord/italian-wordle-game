import type React from 'react';
import { cn } from '@/lib/utils';

interface KeyboardProps {
  onKeyPress: (key: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  letterStatuses: Record<string, 'correct' | 'present' | 'absent' | undefined>;
}

const Keyboard: React.FC<KeyboardProps> = ({
  onKeyPress,
  onDelete,
  onEnter,
  letterStatuses,
}) => {
  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DELETE'],
  ];

  const getKeyStatus = (key: string) => {
    return letterStatuses[key];
  };

  const handleKeyClick = (key: string) => {
    if (key === 'ENTER') {
      onEnter();
    } else if (key === 'DELETE') {
      onDelete();
    } else {
      onKeyPress(key);
    }
  };

  const renderKey = (key: string) => {
    const status = getKeyStatus(key);
    const isSpecial = key === 'ENTER' || key === 'DELETE';

    return (
      <button
        key={key}
        onClick={() => handleKeyClick(key)}
        className={cn(
          'h-12 rounded font-semibold text-sm uppercase transition-all duration-200 hover:opacity-80',
          {
            'px-2 min-w-[40px]': !isSpecial,
            'px-4 min-w-[60px]': isSpecial,
            'bg-gray-200 text-gray-900': !status,
            'bg-green-500 text-white': status === 'correct',
            'bg-yellow-500 text-white': status === 'present',
            'bg-gray-500 text-white': status === 'absent',
          }
        )}
      >
        {key === 'DELETE' ? '⌫' : key}
      </button>
    );
  };

  return (
    <div className="w-full max-w-lg mx-auto p-4">
      {rows.map((row, rowIndex) => (
        <div key={`row-${rowIndex}`} className="flex justify-center gap-1 mb-2">
          {row.map(renderKey)}
        </div>
      ))}
    </div>
  );
};

export default Keyboard;
