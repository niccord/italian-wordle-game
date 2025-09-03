import type { GuessResult } from '@/components/GameGrid';
import { isValidWord } from '@/data/words';

export const checkGuess = (guess: string, targetWord: string): GuessResult[] => {
  const result: GuessResult[] = [];
  const targetLetters = targetWord.split('');
  const guessLetters = guess.split('');

  // First pass: mark correct letters
  for (let i = 0; i < 5; i++) {
    if (guessLetters[i] === targetLetters[i]) {
      result[i] = { letter: guessLetters[i], status: 'correct' };
      targetLetters[i] = ''; // Remove from target to avoid double counting
      guessLetters[i] = ''; // Remove from guess
    }
  }

  // Second pass: mark present letters
  for (let i = 0; i < 5; i++) {
    if (guessLetters[i] && targetLetters.includes(guessLetters[i])) {
      result[i] = { letter: guess[i], status: 'present' };
      const targetIndex = targetLetters.indexOf(guessLetters[i]);
      targetLetters[targetIndex] = ''; // Remove from target
    } else if (guessLetters[i]) {
      result[i] = { letter: guess[i], status: 'absent' };
    }
  }

  return result;
};

export const isGameWon = (guess: GuessResult[]): boolean => {
  return guess.every(letter => letter.status === 'correct');
};

export const isValidGuess = (guess: string): boolean => {
  return guess.length === 5 && isValidWord(guess);
};

export type GameStatus = 'playing' | 'won' | 'lost';

export const getGameStatus = (
  guesses: GuessResult[][],
  currentRow: number,
  maxGuesses = 6
): GameStatus => {
  if (guesses.length > 0) {
    const lastGuess = guesses[guesses.length - 1];
    if (isGameWon(lastGuess)) {
      return 'won';
    }
  }

  if (currentRow >= maxGuesses) {
    return 'lost';
  }

  return 'playing';
};
