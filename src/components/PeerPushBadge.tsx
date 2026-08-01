import './PeerPushBadge.css';

export default function PeerPushBadge() {
  return (
    <aside className="peerpush-badge" aria-label="Support on PeerPush">
      <a
        href="https://peerpush.com/p/mdppt"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img
          className="peerpush-badge-img peerpush-badge-img--launch"
          src="https://peerpush.com/p/mdppt/badge.png"
          alt=".MDPPT on PeerPush"
          width={230}
          height={54}
          loading="lazy"
        />
      </a>
      <a
        href="https://peerpush.com/p/mdppt"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img
          className="peerpush-badge-img peerpush-badge-img--rating"
          src="https://peerpush.com/p/mdppt/rating-badge.png"
          alt=".MDPPT rating on PeerPush"
          loading="lazy"
        />
      </a>
    </aside>
  );
}
