import type { UserBadge } from '../services/gamification';

export default function BadgeList({ badges }: { badges: UserBadge[] }) {
  return (
    <section aria-labelledby="badge-list-title">
      <h2 id="badge-list-title">Mis insignias</h2>
      {badges.length === 0 ? (
        <p>Aún no tienes insignias.</p>
      ) : (
        <ul className="badge-list">
          {badges.map((badge) => (
            <li className="badge-card" key={badge.code}>
              <span aria-hidden="true" className="badge-icon">★</span>
              <div>
                <h3>{badge.name}</h3>
                <p>{badge.description}</p>
                <time dateTime={badge.earned_at}>Obtenida el {new Date(badge.earned_at).toLocaleDateString()}</time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
