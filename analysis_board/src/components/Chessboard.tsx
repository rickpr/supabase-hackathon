import { useRef, useEffect } from 'react';
import { Chessboard } from 'react-chessboard';
interface ChessboardProps {
  currentMoveIndex: number;
  totalMoves: number;
  onPrevious: () => void;
  onNext: () => void;
}

const ruyLopez = 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R'

export function ChessboardView({ currentMoveIndex, totalMoves, onPrevious, onNext }: ChessboardProps) {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    return (
        <Chessboard
          options={{ position: ruyLopez, arePiecesDraggable: false }}
           // Perfect for a replayer
        />
    );

  return (
    <div className="h-full flex flex-col items-center p-4">
      {/* Title */}
      <div className="mb-4 text-center">
        <h3 className="text-muted-foreground">
          Move {currentMoveIndex + 1} of {totalMoves}
        </h3>
      </div>

      {/* Chessboard */}
      <div className="aspect-square w-full max-w-md flex-1 flex items-center justify-center">
        <div className="grid grid-cols-8 grid-rows-8 gap-0 w-full h-full max-h-[400px] border-2 border-border rounded-lg overflow-hidden">
          {ranks.map((rank, rankIndex) =>
            files.map((file, fileIndex) => {
              const isLight = (rankIndex + fileIndex) % 2 === 0;
              return (
                <div
                  key={`${file}${rank}`}
                  className={`
                    aspect-square flex items-center justify-center relative
                    ${isLight ? 'bg-amber-100' : 'bg-amber-700'}
                  `}
                >
                  <span className="text-xs opacity-30">
                    {file}{rank}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="flex justify-center gap-3 mt-4">
        <button
          onClick={onPrevious}
          disabled={currentMoveIndex === 0}
          className="flex items-center justify-center gap-1 rounded-full bg-white border border-gray-200 shadow-sm px-4 py-2 disabled:opacity-40 transition-colors"
        >
          <span className="text-sm">‹</span>
          <span className="text-sm">Prev</span>
        </button>
        <button
          onClick={onNext}
          disabled={currentMoveIndex === totalMoves - 1}
          className="flex items-center justify-center gap-1 rounded-full bg-white border border-gray-200 shadow-sm px-4 py-2 disabled:opacity-40 transition-colors"
        >
          <span className="text-sm">Next</span>
          <span className="text-sm">›</span>
        </button>
      </div>
    </div>
  );
}
