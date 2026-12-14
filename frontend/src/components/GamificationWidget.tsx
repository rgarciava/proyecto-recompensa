interface GamificationWidgetProps {
  totalPoints: number;
  currentLevel: number;
}

export default function GamificationWidget({ totalPoints, currentLevel }: GamificationWidgetProps) {
  const progressPoints = totalPoints % 500;
  const pointsToNextLevel = 500 - progressPoints;

  return (
    <section className="gamification-widget" aria-labelledby="progress-title">
      <h2 id="progress-title">Tu progreso</h2>
      <p className="points-total">{totalPoints} puntos</p>
      <p>Nivel {currentLevel}</p>
      <label htmlFor="level-progress">{pointsToNextLevel} puntos para el nivel {currentLevel + 1}</label>
      <progress id="level-progress" aria-label={`Progreso al nivel ${currentLevel + 1}`} value={progressPoints} max={500} />
    </section>
  );
}
