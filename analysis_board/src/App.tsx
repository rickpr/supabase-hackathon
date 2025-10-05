import { useState, useEffect } from "react";
import { TimelinePanel } from "./components/TimelinePanel";
import { ChessboardView } from "./components/Chessboard";
import { EvaluationPanel } from "./components/EvaluationPanel";

export default function App() {
  // Move navigation state
  const [currentMoveIndex, setCurrentMoveIndex] = useState(2); // Default to move 3
  const totalMoves = 8; // Total number of moves
  
  // User color preference (true = white, false = black)
  const [userPlaysWhite, setUserPlaysWhite] = useState(true);

  // Demo evaluation states for the Evaluation Panel
  const [exampleIndex, setExampleIndex] = useState(0);

  const exampleEvals = [
    3.0,   // White advantage
    -2.5,  // Black advantage  
    0.0,   // Equal position
    1.5,   // White slight edge
    -1.8,  // Black moderate advantage
    4.2    // White dominating
  ];

  // Cycle through example evaluations every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setExampleIndex((prev) => (prev + 1) % exampleEvals.length);
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  const currentEvaluation = exampleEvals[exampleIndex];

  // Navigation handlers
  const handlePrevious = () => {
    setCurrentMoveIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentMoveIndex((prev) => Math.min(totalMoves - 1, prev + 1));
  };

  return (
    <div className="w-full h-screen bg-background">
      {/* Chess AR Master Screen */}
      <div className="w-full h-full flex flex-row gap-2 p-2">
        {/* Left Panel - Timeline (20%) */}
        <div className="w-1/5 h-full flex flex-col">
          <TimelinePanel currentMoveIndex={currentMoveIndex} userPlaysWhite={userPlaysWhite} />
        </div>
        
        {/* Divider */}
        <div className="w-px bg-border"></div>
        
        {/* Middle Panel - Chessboard (60%) */}
        <div className="w-3/5 h-full flex flex-col">
          <ChessboardView 
            currentMoveIndex={currentMoveIndex}
            totalMoves={totalMoves}
            onPrevious={handlePrevious}
            onNext={handleNext}
          />
        </div>
        
        {/* Divider */}
        <div className="w-px bg-border"></div>
        
        {/* Right Panel - Evaluation (20%) */}
        <div className="w-1/5 h-full flex flex-col">
          <EvaluationPanel evaluation={currentEvaluation} userPlaysWhite={userPlaysWhite} />
        </div>
      </div>
    </div>
  );
}
