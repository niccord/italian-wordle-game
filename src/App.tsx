import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameGrid, { type GuessResult } from './components/GameGrid';
import Keyboard from './components/Keyboard';
import { getRandomWord } from './data/words';
import { checkGuess, isValidGuess, getGameStatus, type GameStatus } from './utils/gameLogic';

function App() {
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const [targetWord, setTargetWord] = useState<string>('');
  const [guesses, setGuesses] = useState<GuessResult[][]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [currentRow, setCurrentRow] = useState<number>(0);
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing');
  const [letterStatuses, setLetterStatuses] = useState<Record<string, 'correct' | 'present' | 'absent' | undefined>>({});
  const [showMessage, setShowMessage] = useState<string>('');

  // Ensure focus is maintained
  const ensureFocus = useCallback(() => {
    if (gameContainerRef.current) {
      gameContainerRef.current.focus();
    }
  }, []);

  const startNewGame = useCallback(() => {
    const newWord = getRandomWord();
    setTargetWord(newWord);
    setGuesses([]);
    setCurrentGuess('');
    setCurrentRow(0);
    setGameStatus('playing');
    setLetterStatuses({});
    setShowMessage('');
    console.log('Parola da indovinare:', newWord); // For testing

    // Ensure focus after starting new game
    setTimeout(() => ensureFocus(), 100);
  }, [ensureFocus]);

  // Initialize game and set focus
  useEffect(() => {
    startNewGame();
    // Set focus to enable keyboard input
    if (gameContainerRef.current) {
      gameContainerRef.current.focus();
    }
  }, [startNewGame]);

  // Update game status
  useEffect(() => {
    const status = getGameStatus(guesses, currentRow);
    setGameStatus(status);
  }, [guesses, currentRow]);

  const updateLetterStatuses = useCallback((guess: GuessResult[]) => {
    const newStatuses = { ...letterStatuses };
    for (const { letter, status } of guess) {
      // Only update if we don't have a better status already
      if (!newStatuses[letter] ||
          (status === 'correct') ||
          (status === 'present' && newStatuses[letter] === 'absent')) {
        newStatuses[letter] = status;
      }
    }
    setLetterStatuses(newStatuses);
  }, [letterStatuses]);

  const handleKeyPress = useCallback((key: string) => {
    if (gameStatus !== 'playing') return;

    if (currentGuess.length < 5) {
      setCurrentGuess(currentGuess + key);
    }
    ensureFocus();
  }, [currentGuess, gameStatus, ensureFocus]);

  const handleDelete = useCallback(() => {
    if (gameStatus !== 'playing') return;

    setCurrentGuess(currentGuess.slice(0, -1));
    ensureFocus();
  }, [currentGuess, gameStatus, ensureFocus]);

  const handleEnter = useCallback(() => {
    if (gameStatus !== 'playing') return;

    if (currentGuess.length !== 5) {
      setShowMessage('La parola deve avere 5 lettere');
      console.log("current guess:", currentGuess);
      setTimeout(() => setShowMessage(''), 2000);
      return;
    }

    if (!isValidGuess(currentGuess)) {
      setShowMessage('Parola non valida');
      setTimeout(() => setShowMessage(''), 2000);
      return;
    }

    const guessResult = checkGuess(currentGuess, targetWord);
    const newGuesses = [...guesses, guessResult];

    setGuesses(newGuesses);
    updateLetterStatuses(guessResult);
    setCurrentGuess('');
    setCurrentRow(currentRow + 1);

    // Check if game is won
    if (guessResult.every(letter => letter.status === 'correct')) {
      setShowMessage('Complimenti! Hai vinto! 🎉');
    } else if (currentRow + 1 >= 6) {
      setShowMessage(`Hai perso! La parola era: ${targetWord}`);
    }

    ensureFocus();
  }, [currentGuess, targetWord, guesses, currentRow, gameStatus, updateLetterStatuses, ensureFocus]);

  // Handle physical keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus !== 'playing') return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleEnter();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (/^[A-Za-z]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key.toUpperCase());
      }
    };

    // Ensure focus is maintained
    const handleClick = () => {
      ensureFocus();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('click', handleClick);
    };
  }, [handleKeyPress, handleDelete, handleEnter, gameStatus, ensureFocus]);

  const getStatusMessage = () => {
    if (gameStatus === 'won') {
      return `Complimenti! Hai indovinato in ${guesses.length} tentativi! 🎉`;
    }
    if (gameStatus === 'lost') {
      return `Game Over! La parola era: ${targetWord}`;
    }
    return `Tentativo ${currentRow + 1} di 6`;
  };

  return (
    <div
      ref={gameContainerRef}
      className="min-h-screen bg-white flex flex-col items-center py-8 outline-none"
      tabIndex={0}
      onFocus={ensureFocus}
      onClick={ensureFocus}
    >
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Parola</h1>
          <p className="text-gray-600">Indovina la parola italiana in 6 tentativi</p>
        </div>

        {/* Status */}
        <div className="text-center mb-4">
          <p className="text-lg font-medium text-gray-700">
            {getStatusMessage()}
          </p>
          {showMessage && (
            <p className="text-red-600 font-medium mt-2">{showMessage}</p>
          )}
        </div>

        {/* Game Grid */}
        <div className="flex justify-center mb-8">
          <GameGrid
            guesses={guesses}
            currentGuess={currentGuess}
            currentRow={currentRow}
          />
        </div>

        {/* Keyboard */}
        <Keyboard
          onKeyPress={handleKeyPress}
          onDelete={handleDelete}
          onEnter={handleEnter}
          letterStatuses={letterStatuses}
        />

        {/* New Game Button */}
        <div className="text-center mt-8">
          <button
            onClick={startNewGame}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
          >
            Nuova Partita
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">Come giocare:</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Indovina la parola italiana in 6 tentativi</li>
            <li>• Ogni tentativo deve essere una parola di 5 lettere</li>
            <li>• <span className="bg-green-500 text-white px-1 rounded">Verde</span>: lettera corretta nella posizione giusta</li>
            <li>• <span className="bg-yellow-500 text-white px-1 rounded">Giallo</span>: lettera presente ma nella posizione sbagliata</li>
            <li>• <span className="bg-gray-500 text-white px-1 rounded">Grigio</span>: lettera non presente nella parola</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
