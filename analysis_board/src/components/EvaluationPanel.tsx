import React, { useState, useEffect } from 'react';

interface EvaluationPanelProps {
  evaluation: number; // Positive = White advantage, Negative = Black advantage
  userPlaysWhite: boolean;
}

export function EvaluationPanel({ evaluation, userPlaysWhite }: EvaluationPanelProps) {
  // Calculate split position based on evaluation
  // evaluation range: -5 to +5, split range: 0% to 100%
  const getSplitPosition = (evalScore: number) => {
    // Clamp evaluation between -5 and +5
    const clampedEval = Math.max(-5, Math.min(5, evalScore));
    // Convert to 0-100% where 50% is center (eval = 0)
    // Positive eval (white advantage) = split moves down (higher percentage)
    // Negative eval (black advantage) = split moves up (lower percentage)
    return 50 + (clampedEval * 8); // 8% per point for smooth scaling
  };

  const splitPosition = getSplitPosition(evaluation);
  const whiteHeight = splitPosition; // White gets top portion
  const blackHeight = 100 - splitPosition; // Black gets bottom portion

  const formatEvaluation = (evalScore: number) => {
    if (evalScore > 0) return `+${evalScore.toFixed(1)}`;
    return evalScore.toFixed(1);
  };

  // Determine labels to match Timeline panel layout
  const opponentLabel = userPlaysWhite ? "Black" : "White";
  const userLabel = userPlaysWhite ? "White" : "Black";
  
  // Determine which evaluation to show for each label
  const opponentEval = userPlaysWhite ? -evaluation : evaluation;
  const userEval = userPlaysWhite ? evaluation : -evaluation;

  // Determine colors based on label positions
  const topSectionIsWhite = !userPlaysWhite; // When user plays black, white is at top
  const bottomSectionIsWhite = userPlaysWhite; // When user plays white, white is at bottom

  return (
    <div className="w-full h-full bg-gray-50 rounded-lg p-4 flex flex-col">
      {/* Opponent label with evaluation (above bar, centered) */}
      <div className="mb-2 text-center">
        <span className="text-sm text-gray-700">
          {opponentLabel} {formatEvaluation(opponentEval)}
        </span>
      </div>

      {/* Evaluation Bar Container */}
      <div className="flex-1 flex flex-col items-center px-2">
        <div className="relative w-8 h-full min-h-[400px] max-h-[600px]">
          {/* Top section */}
          <div 
            className="absolute top-0 left-0 right-0 transition-all duration-500 ease-out"
            style={{
              height: `${whiteHeight}%`,
              background: topSectionIsWhite 
                ? 'linear-gradient(to bottom, #f8f9fa 0%, #e9ecef 40%, #adb5bd 100%)'
                : 'linear-gradient(to bottom, #495057 0%, #212529 40%, #000000 100%)',
              borderRadius: '12px 12px 0 0',
              border: '1px solid rgba(0,0,0,0.1)',
              borderBottom: 'none'
            }}
          />
          
          {/* Bottom section */}
          <div 
            className="absolute bottom-0 left-0 right-0 transition-all duration-500 ease-out"
            style={{
              height: `${blackHeight}%`,
              background: bottomSectionIsWhite 
                ? 'linear-gradient(to bottom, #f8f9fa 0%, #e9ecef 40%, #adb5bd 100%)'
                : 'linear-gradient(to bottom, #495057 0%, #212529 40%, #000000 100%)',
              borderRadius: '0 0 12px 12px',
              border: '1px solid rgba(0,0,0,0.1)',
              borderTop: 'none'
            }}
          />
          
          {/* Split line */}
          <div 
            className="absolute left-0 right-0 h-0.5 bg-gray-500 transition-all duration-500 ease-out z-10"
            style={{ top: `${splitPosition}%`, transform: 'translateY(-50%)' }}
          />
          
          {/* Neutral midline marker (always at center) */}
          <div 
            className="absolute left-0 right-0 h-px bg-red-500 z-5"
            style={{ top: '50%', transform: 'translateY(-50%)' }}
          />
        </div>
      </div>

      {/* User label with evaluation (below bar, centered) */}
      <div className="mt-2 text-center">
        <span className="text-sm text-gray-700">
          {userLabel} {formatEvaluation(userEval)}
        </span>
      </div>
    </div>
  );
}