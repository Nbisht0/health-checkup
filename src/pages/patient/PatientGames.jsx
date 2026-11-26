import { useState } from 'react';
import { Brain } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import DemoNotice from '../../components/common/DemoNotice.jsx';
import { DEMO_GAME_CATALOG } from '../../utils/demoData.js';

export default function PatientGames() {
  const [selectedGameId, setSelectedGameId] = useState(null);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18222D]">Cognitive Games</h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Calm, unhurried activities for memory and focus. There is never any timer pressure.
        </p>
      </div>

      <DemoNotice
        title="Stage 1 Preview"
        message="Playable cognitive games will open here in Stage 4."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DEMO_GAME_CATALOG.map((game) => {
          const isSelected = selectedGameId === game.id;
          return (
            <Card
              key={game.id}
              padding="p-6"
              className="flex flex-col justify-between gap-5 border-2"
            >
              <div className="space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center">
                  <Brain className="w-7 h-7" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-semibold text-[#18222D]">{game.title}</h2>
                <p className="text-base text-[#475569] leading-relaxed">{game.description}</p>
              </div>

              <div className="space-y-3">
                <Button
                  variant={isSelected ? 'secondary' : 'patientPrimary'}
                  size="patient"
                  className="w-full"
                  onClick={() => setSelectedGameId(isSelected ? null : game.id)}
                >
                  {isSelected ? 'Close Preview Note' : `Preview ${game.title}`}
                </Button>
                {isSelected ? (
                  <p className="text-sm text-[#0F766E] bg-[#E6F4F1] rounded-xl px-4 py-3 font-medium">
                    Interactive gameplay for {game.title} is scheduled for Stage 4.
                  </p>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
