import { useState } from "react";
import { ChessReplayModal } from "./components/ChessReplayModal";
import { Button } from "./components/ui/button";

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(true);

  const handleResponse = (liked: boolean) => {
    console.log(`User ${liked ? 'liked' : 'did not like'} the replay`);
  };

  return (
    <div className="size-full flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-4">
        <h2>Chess Game Demo</h2>
        <p className="text-muted-foreground">Click the button to see the replay feedback modal</p>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-purple-400 to-blue-500 hover:from-purple-500 hover:to-blue-600"
        >
          Show Replay Modal
        </Button>
      </div>

      <ChessReplayModal 
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onResponse={handleResponse}
      />
    </div>
  );
}
