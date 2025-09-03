import type React from 'react';
import { cn } from '@/lib/utils';

export interface GuessResult {
  letter: string;
  status: 'correct' | 'present' | 'absent';
}

interface GameGridProps {
  guesses: GuessResult[][];
  currentGuess: string;
  currentRow: number;
}

const GameGrid: React.FC<GameGridProps> = ({ guesses, currentGuess, currentRow }) => {
  const renderCell = (guess: GuessResult | null, rowIndex: number, colIndex: number) => {
    let letter = '';
    let status: 'empty' | 'current' | 'correct' | 'present' | 'absent' = 'empty';

    if (guess) {
      letter = guess.letter;
      status = guess.status;
    } else if (rowIndex === currentRow && colIndex < currentGuess.length) {
      letter = currentGuess[colIndex];
      status = 'current';
    }

    return (
      <div
        key={`${rowIndex}-${colIndex}`}
        className={cn(
          'w-14 h-14 border-2 flex items-center justify-center text-2xl font-bold uppercase transition-all duration-300',
          {
            'border-gray-300 bg-white text-gray-900': status === 'empty',
            'border-gray-400 bg-white text-gray-900': status === 'current',
            'border-green-500 bg-green-500 text-white': status === 'correct',
            'border-yellow-500 bg-yellow-500 text-white': status === 'present',
            'border-gray-500 bg-gray-500 text-white': status === 'absent',
          }
        )}
      >
        {letter}
      </div>
    );
  };

  return (
    <div className="grid grid-rows-6 gap-1 p-4">
      {Array.from({ length: 6 }, (_, rowIndex) => (
        <div key={`grid-row-${rowIndex}`} className="grid grid-cols-5 gap-1">
          {Array.from({ length: 5 }, (_, colIndex) => {
            const guess = guesses[rowIndex]?.[colIndex] || null;
            return renderCell(guess, rowIndex, colIndex);
          })}
        </div>
      ))}
    </div>
  );
};

export default GameGrid;
