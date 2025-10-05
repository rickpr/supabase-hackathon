import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";

interface ChessReplayModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResponse: (liked: boolean) => void;
}

export function ChessReplayModal({ open, onOpenChange, onResponse }: ChessReplayModalProps) {
  const handleResponse = (liked: boolean) => {
    onResponse(liked);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white border-0 p-8 [&>button]:hidden" aria-describedby={undefined}>
        <DialogHeader className="space-y-4">
          <DialogTitle className="text-center">
            Game Completed
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col gap-3 mt-6">
          <Button
            onClick={() => handleResponse(true)}
            className="w-full bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white border-0 shadow-lg h-12 rounded-xl transition-all duration-200"
          >
            Show Replay
          </Button>
          
          <Button
            onClick={() => handleResponse(false)}
            variant="secondary"
            className="w-full bg-gray-100 hover:bg-gray-200 text-foreground border-0 h-12 rounded-xl transition-all duration-200"
          >
            Exit Game
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
