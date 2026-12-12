import { SceneCanvas } from './scenes/SceneCanvas';
import { Cover } from './ui/Cover';
import { Overlay } from './ui/Overlay';
import { useStoryStore } from './store/useStoryStore';
import { STORIES } from './data/registry';

export default function App() {
  const currentStory = useStoryStore((s) => s.currentStory);
  const shotIndex = useStoryStore((s) => s.shotIndex);
  const shotEpoch = useStoryStore((s) => s.shotEpoch);

  return (
    <div className="app-root">
      <SceneCanvas story={currentStory} shotIndex={shotIndex} shotEpoch={shotEpoch} />
      {currentStory ? (
        <Overlay story={currentStory} shotIndex={shotIndex} />
      ) : (
        <Cover stories={STORIES} />
      )}
    </div>
  );
}
