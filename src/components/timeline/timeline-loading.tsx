import Status from '../status';

interface TimelineLoadingProps {
  view?: string;
  mediaFirst?: boolean;
}

export default function TimelineLoading({ view, mediaFirst }: TimelineLoadingProps) {
  return (
    <ul class="timeline">
      {Array.from({ length: 5 }).map((_, i) =>
        view === 'media' ? (
          <div
            key={i}
            style={{
              height: '50vh',
            }}
          />
        ) : (
          <li key={i}>
            <Status skeleton mediaFirst={mediaFirst} />
          </li>
        ),
      )}
    </ul>
  );
}
