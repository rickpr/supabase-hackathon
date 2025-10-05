import { useState } from "react";

// Dummy data for chess moves
const moves = [
  {
    stepNumber: 1,
    playerMove: "e4",
    opponentMove: "e5",
    position: 0.3,
  },
  {
    stepNumber: 2,
    playerMove: "Nf3",
    opponentMove: "Nc6",
    position: 0.2,
  },
  {
    stepNumber: 3,
    playerMove: "Bb5",
    opponentMove: "Nf6",
    moveQuality: "good" as const,
    bestMove: "Bb5", // Same as played move - won't show
    position: 0.4,
  },
  {
    stepNumber: 4,
    playerMove: "d3",
    opponentMove: "Bc5",
    moveQuality: "inaccuracy" as const,
    bestMove: "d4", // Different - will show better alternative
    position: 0.1,
  },
  {
    stepNumber: 5,
    playerMove: "c3",
    opponentMove: "d6",
    moveQuality: "mistake" as const,
    bestMove: "Ng5", // Different - will show better alternative  
    position: -0.3,
  },
  {
    stepNumber: 6,
    playerMove: "Nxe5",
    opponentMove: "Nxe5",
    moveQuality: "brilliant" as const,
    bestMove: "Nxe5", // Same as played move - won't show
    position: 1.8,
  },
  {
    stepNumber: 7,
    playerMove: "d4",
    opponentMove: "Qe7",
    moveQuality: "interesting" as const,
    bestMove: "Bxf7+", // Different - will show better alternative
    position: 1.2,
  },
  {
    stepNumber: 8,
    playerMove: "a4",
    opponentMove: "a6",
    moveQuality: "blunder" as const,
    bestMove: "Qb3", // Different - will show much better alternative
    position: -1.5,
  },
];

type Quality = "good" | "inaccuracy" | "mistake" | "blunder" | "brilliant" | "interesting";

const QUALITY_STYLES: Record<Quality, string> = {
  good: "text-green-700 bg-green-50 border border-green-200",
  inaccuracy: "text-yellow-600 bg-yellow-50 border border-yellow-200",
  mistake: "text-orange-600 bg-orange-50 border border-orange-200", 
  blunder: "text-red-700 bg-red-50 border border-red-200",
  brilliant: "text-cyan-700 bg-cyan-50 border border-cyan-200",
  interesting: "text-blue-600 bg-blue-50 border border-blue-200",
};

const QUALITY_LABELS: Record<Quality, string> = {
  good: "! Good",
  inaccuracy: "?! Inaccuracy",
  mistake: "? Mistake",
  blunder: "?? Blunder",
  brilliant: "!! Brilliant",
  interesting: "!? Interesting",
};

const QUALITY_SYMBOLS: Record<Quality, string> = {
  good: "!",
  inaccuracy: "?!",
  mistake: "?",
  blunder: "??",
  brilliant: "!!",
  interesting: "!?",
};

const totalSteps = moves.length;

interface TimelinePanelProps {
  currentMoveIndex: number;
  userPlaysWhite: boolean;
}

export function TimelinePanel({ currentMoveIndex, userPlaysWhite }: TimelinePanelProps) {
  const currentMove = moves[currentMoveIndex];

  // Determine which move is user's and which is opponent's
  const baseUserMove = userPlaysWhite ? currentMove.playerMove : currentMove.opponentMove;
  const baseOpponentMove = userPlaysWhite ? currentMove.opponentMove : currentMove.playerMove;
  
  // Add quality symbols to moves (quality is always associated with the user's move in our data)
  const userMove = currentMove.moveQuality 
    ? `${baseUserMove}${QUALITY_SYMBOLS[currentMove.moveQuality as Quality]}`
    : baseUserMove;
  const opponentMove = baseOpponentMove;
  
  // Determine labels
  const userLabel = userPlaysWhite ? "White" : "Black";
  const opponentLabel = userPlaysWhite ? "Black" : "White";

  return (
    <div className="h-full flex flex-col p-4">
      {/* Cards Container */}
      <div className="h-full flex flex-col justify-between gap-6">
        {/* Opponent Section (Top) */}
        <div className="flex flex-col gap-1">
          <div className="text-sm text-muted-foreground text-left">{opponentLabel}</div>
          <div className="rounded-lg shadow-lg py-4 px-6" style={{ backgroundColor: '#f3f3f3' }}>
            <div className="text-left">
              <div className="text-2xl font-medium text-black">{opponentMove}</div>
            </div>
          </div>
        </div>

        {/* User Section (Bottom) - Always has quality indicators */}
        <div className="flex flex-col gap-1">
          <div className="text-sm text-muted-foreground text-left">{userLabel}</div>
          <div className="rounded-lg shadow-lg py-4 px-6 space-y-4" style={{ backgroundColor: '#f3f3f3' }}>
            {/* 1. Main move with quality badge */}
            <div className="text-left space-y-2">
              <div className="text-2xl font-medium text-black">{userMove}</div>
              {currentMove.moveQuality && (
                <div className="flex justify-start">
                  <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium ${QUALITY_STYLES[currentMove.moveQuality as Quality]}`}>
                    {QUALITY_LABELS[currentMove.moveQuality as Quality]}
                  </span>
                </div>
              )}
            </div>
            
            {/* 2. Best move suggestion */}
            {currentMove.bestMove && (
              <div className="text-left text-sm text-muted-foreground border-t pt-3">
                Best: <span className="text-foreground font-medium">{currentMove.bestMove}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
