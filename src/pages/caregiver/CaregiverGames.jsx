import { useMemo, useState } from 'react';
import { Brain } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DemoNotice from '../../components/common/DemoNotice.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { DEMO_GAME_CATALOG } from '../../utils/demoData.js';

export default function CaregiverGames() {
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  const games = useMemo(() => {
    if (difficultyFilter === 'All') return DEMO_GAME_CATALOG;
    return DEMO_GAME_CATALOG.filter((g) => g.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver Workspace"
        title="Cognitive Games Directory"
        subtitle="Planned engagement activities designed for calm, unhurried cognitive stimulation."
      />

      <DemoNotice
        title="Stage 1 Activity Catalog Shell"
        message="Playable cognitive games, adaptive difficulty, and session persistence will be implemented in Stage 4."
      />

      <div className="inline-flex items-center gap-1 p-1 bg-[#F1EFE9] border border-[#E5E2DC] rounded-xl">
        {['All', 'Gentle', 'Moderate'].map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setDifficultyFilter(level)}
            className={`px-4 py-2 text-sm font-medium rounded-lg min-h-[40px] cursor-pointer transition-colors whitespace-nowrap ${
              difficultyFilter === level
                ? 'bg-white text-[#18222D] shadow-xs'
                : 'text-[#475569] hover:text-[#18222D]'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {games.map((game) => (
          <Card key={game.id} className="flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center">
                  <Brain className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-medium text-[#64748B]">
                  {game.focusArea} · {game.difficulty}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-[#18222D]">{game.title}</h2>
              <p className="text-sm text-[#475569] leading-relaxed">{game.description}</p>
            </div>
            <div className="pt-3 border-t border-[#E5E2DC] flex items-center justify-between text-xs text-[#64748B]">
              <span>Typical session: {game.duration}</span>
              <span className="font-medium text-[#0F766E]">{game.targetStage}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
