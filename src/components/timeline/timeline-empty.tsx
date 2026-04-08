interface TimelineEmptyProps {
  emptyText?: any;
}

export default function TimelineEmpty({ emptyText }: TimelineEmptyProps) {
  return <p class="ui-state">{emptyText}</p>;
}
