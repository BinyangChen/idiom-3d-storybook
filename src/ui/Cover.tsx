import type { IdiomStory } from '../data/types';
import { useStoryStore } from '../store/useStoryStore';
import { unlockAudio } from '../audio/audio';
import styles from './Cover.module.css';

interface Props {
  stories: IdiomStory[];
}

export function Cover({ stories }: Props) {
  const selectStory = useStoryStore((s) => s.selectStory);
  const openStory = (s: (typeof stories)[number]) => { unlockAudio(); selectStory(s); };
  return (
    <div className={styles.cover}>
      <div className={styles.head}>
        <div className={styles.badge}>3D 立体绘本</div>
        <h1 className={styles.title}>成语小剧场</h1>
        <p className={styles.subtitle}>点一点场景里的小物件，听听小故事里的大道理</p>
      </div>
      <div className={styles.grid}>
        {stories.map((s, i) => (
          <button key={s.id} className={styles.card} onClick={() => openStory(s)} style={{ animationDelay: `${i * 0.07}s` }}>
            <div className={styles.cardTop} style={{ background: `linear-gradient(135deg, ${s.theme.skyTopColor ?? s.theme.skyColor}, ${s.theme.skyColor})` }}>
              <span className={styles.emoji}>{s.cover}</span>
              <span className={styles.grade}>{s.grade}</span>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.cardTitle}>{s.title}</div>
              <div className={styles.pinyin}>{s.pinyin}</div>
              <div className={styles.cta}>进入故事 →</div>
            </div>
          </button>
        ))}
      </div>
      <div className={styles.footer}>专门为小朋友制作的成语 3D 绘本 · 共 {stories.length} 则 · 覆盖小学 / 初中 / 高中</div>
    </div>
  );
}
