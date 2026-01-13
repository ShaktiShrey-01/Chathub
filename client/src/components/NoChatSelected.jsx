import { MessageSquare } from "lucide-react";

const NoChatSelected = () => {
  return (
    <div className="w-full flex flex-1 flex-col items-center justify-center p-16 bg-base-100/50">
      <div className="max-w-md text-center space-y-6">

        {/* Icon Section */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            {/* Glow */}
            <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl animate-pulse" />

            {/* Icon Box */}
            <div
              className="relative w-16 h-16 rounded-2xl 
              bg-primary/10 border border-primary/20
              flex items-center justify-center 
              animate-bounce"
            >
              <MessageSquare className="w-8 h-8 text-primary" />
            </div>
          </div>
        </div>

        {/* Text */}
        <h2 className="text-3xl font-bold tracking-tight">
          Welcome to <span className="text-primary">ChatHub</span>
        </h2>

        <p
          className="mx-auto max-w-sm text-center text-lg font-medium leading-relaxed tracking-wide font-sans"
          style={{ color: "#B8860B" }}   // Dark gold
        >
          Choose a contact and start chatting{" "}
          <span style={{ color: "#DAA520", fontWeight: 600 }}>
            instantly
          </span>{" "}
          in real time.
        </p>



        {/* Hint */}
        <div className="mt-3 text-center text-sm text-base-content/40 italic">
          💬 Your messages will appear here
        </div>

      </div>
    </div>
  );
};

export default NoChatSelected;
