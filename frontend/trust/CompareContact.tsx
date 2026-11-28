type Props = {
  name: string;
  source: 'Saved contact' | 'Example contact';
  incoming: string;
  saved: string;
  channel: 'phone' | 'email';
};

export function CompareContact({ name, source, incoming, saved, channel }: Props) {
  const isPhone = channel === 'phone';

  return (
    <details className="sample">
      <summary>Compare with a trusted contact</summary>
      <p>
        {isPhone ? 'Number on the call' : 'Address on the email'}
        <br />
        <strong>{incoming}</strong>
      </p>
      <p>
        {source} · {name}
        <br />
        <strong>{saved}</strong>
      </p>
      <p>
        {isPhone
          ? 'A caller can display a familiar number. Hang up and use the number you already know.'
          : 'A sender can copy a familiar name or address. Check through a route you already use.'}
      </p>
    </details>
  );
}
