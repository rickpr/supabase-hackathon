interface MoveReplayItemProps {
  stepNumber: number;
  totalSteps: number;
  playerMove: string;
  opponentMove: string;
  moveQuality?: "good" | "inaccuracy" | "mistake" | "brilliant" | "interesting" | "blunder";
  bestMove?: string;
}

const qualityColors = {
  good: "text-green-700 bg-green-100 border-green-200",
  inaccuracy: "text-yellow-700 bg-yellow-100 border-yellow-200", 
  mistake: "text-orange-700 bg-orange-100 border-orange-200",
  brilliant: "text-purple-700 bg-purple-100 border-purple-200",
  interesting: "text-blue-700 bg-blue-100 border-blue-200",
  blunder: "text-red-700 bg-red-100 border-red-200"
};

const qualityLabels = {
  good: "Good",
  inaccuracy: "Inaccuracy", 
  mistake: "Mistake",
  brilliant: "Brilliant!",
  interesting: "Interesting",
  blunder: "Blunder"
};

export function MoveReplayItem({ 
  stepNumber, 
  totalSteps, 
  playerMove, 
  opponentMove, 
  moveQuality, 
  bestMove 
}: MoveReplayItemProps) {
  return (
    <div className="bg-card border border-border rounded-lg p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h4 className="text-muted-foreground font-medium">
          Move {stepNumber} of {totalSteps}
        </h4>
        {moveQuality && (
          <span className={`px-3 py-1 rounded-full border ${qualityColors[moveQuality]}`}>
            {qualityLabels[moveQuality]}
          </span>
        )}
      </div>

      {/* Moves */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground font-medium">White</span>
          <span className="bg-accent px-3 py-2 rounded-md border border-border font-medium">{playerMove}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground font-medium">Black</span>
          <span className="bg-accent px-3 py-2 rounded-md border border-border font-medium">{opponentMove}</span>
        </div>
      </div>

      {/* Best Move Suggestion */}
      {bestMove && moveQuality && moveQuality !== "good" && moveQuality !== "brilliant" && (
        <div className="border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground font-medium">Best:</span>
            <span className="bg-green-100 text-green-700 border border-green-200 px-3 py-1 rounded-md font-medium">{bestMove}</span>
          </div>
        </div>
      )}
    </div>
  );
}