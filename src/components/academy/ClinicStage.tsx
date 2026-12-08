import { useId } from "react";
import { clinicScene } from "./clinic-story";

const icons = {
  person: "M14 24v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2 M23.5 11a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0",
  desk: "M12 8h16v12H12z M20 20v5m-5 0h10",
  cloud: "M12 22a4 4 0 0 1 0-8h1a6 6 0 0 1 11-2 5 5 0 1 1 2 10h-6m-7-5 9 9",
  records: "M13 12a7 3 0 0 1 14 0v10a7 3 0 0 1-14 0z M13 12a7 3 0 0 0 14 0m-14 5a7 3 0 0 0 14 0",
  ticket: "M11 10h18v5a3 3 0 0 0 0 6v5H11v-5a3 3 0 0 0 0-6z M20 14v8",
  policy: "M20 7l7 3v7c0 4-3 7-7 9-4-2-7-5-7-9v-7z M17 17l2 2 4-5",
  assistant: "M20 7v5m-7 2h14v11H13z M16 19h1m6 0h1m-7 3h6",
  help: "M11 9h18v13H20l-4 4v-4h-5z M15 14h10m-10 4h6",
} as const;

export function ClinicStage({ scene, paused, replay, onPause, onReplay }: {
  scene: ReturnType<typeof clinicScene>;
  paused: boolean;
  replay: number;
  onPause: () => void;
  onReplay: () => void;
}) {
  const id = useId();
  const toneNames = { neutral: "Context", safe: "Available", hold: "On hold", risk: "Risk flagged" } as const;
  return (
    <div className="clinic-stage" data-paused={paused}>
      <div className="clinic-stage__chrome">
        <span>Clinic system map</span>
        <div className="clinic-stage__controls">
          <button type="button" onClick={onReplay} aria-label="Replay scene motion"><span aria-hidden="true">↻ </span>Replay</button>
          <button type="button" onClick={onPause} aria-pressed={paused}>{paused ? "Resume motion" : "Pause motion"}</button>
        </div>
      </div>
      <div className="clinic-stage__chips">
        {scene.labels.map((label, index) => <div key={label}><span>{label}</span><strong>{scene.values[index]}</strong></div>)}
      </div>
      <svg key={replay} viewBox="0 0 640 336" className="clinic-stage__svg" role="img" aria-labelledby={`${id}-title ${id}-description`}>
        <title id={`${id}-title`}>{scene.title}</title>
        <desc id={`${id}-description`}>{scene.note} Diagram: {scene.nodes.map((item) => `${item.title}: ${item.label}`).join(". ")}.</desc>
        <defs>
          <pattern id={`${id}-grid`} width="22" height="22" patternUnits="userSpaceOnUse" viewBox="0 0 22 22">
            <circle cx="2" cy="2" r="1.1" fill="#90a0c8" opacity=".50" />
          </pattern>
        </defs>
        <rect width="640" height="336" fill={`url(#${id}-grid)`} />
        {scene.routes.map(({ d, tone }, index) => (
          <g key={d} className="clinic-stage__route" data-tone={tone} style={{ "--clinic-delay": `${index * 120}ms` } as React.CSSProperties}>
            <path d={d} className="clinic-stage__track" fill="none" />
            {tone === "safe" && <path d={d} className="clinic-stage__flow" pathLength="100" fill="none" />}
            {(tone === "hold" || tone === "risk") && <path d={d} className="clinic-stage__warning" pathLength="100" fill="none" />}
          </g>
        ))}
        {scene.nodes.map((item, index) => (
          <g key={item.title} transform={`translate(${item.x} ${item.y})`}>
            <g className="clinic-stage__node" data-tone={item.tone ?? "neutral"} style={{ "--clinic-delay": `${index * 80}ms` } as React.CSSProperties}>
              <path className="clinic-stage__base" d="M-48 17 0 39 48 17 0-5z" />
              <path className="clinic-stage__tile" d="M-44-19 0-39 44-19v31L0 33-44 12z" />
              <path className="clinic-stage__facet" d="M-44-19 0 2l44-21M0 2v31" />
              <path className="clinic-stage__icon" d={icons[item.glyph]} transform="translate(-20 -33)" />
              <text className="clinic-stage__title" x="0" y="57">{item.title}</text>
              <text className="clinic-stage__label" x="0" y="75">{item.label}</text>
            </g>
          </g>
        ))}
      </svg>
      <div className="clinic-stage__caption">
        <span data-tone={scene.tone}>{toneNames[scene.tone]}</span>
        <strong>{scene.title}</strong>
      </div>
    </div>
  );
}
