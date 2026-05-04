import { WalletBar } from "@/components/WalletBar";
import { CheckInPanel } from "@/components/CheckInPanel";
import { GameOverScreenGame } from "@/components/game/GameOverScreenGame";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <WalletBar />
      <main className="flex min-h-0 min-h-[70dvh] flex-1 flex-col">
        <GameOverScreenGame />
      </main>
      <CheckInPanel />
    </div>
  );
}
