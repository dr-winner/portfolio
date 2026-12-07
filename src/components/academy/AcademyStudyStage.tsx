"use client";

import { useEffect, useState } from "react";
import type { AcademyLesson, LessonStep } from "@/content/academy-lessons";
import { studioScenes } from "@/content/academy-studio-scenes";

export function AcademyStudyStage({ step, lesson, isPaused, zoomed }: {
  step: LessonStep; lesson: AcademyLesson; isPaused: boolean; zoomed: boolean;
}) {
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    function restart() { setReplay((count) => count + 1); }
    window.addEventListener("scale-replay-step", restart);
    return () => window.removeEventListener("scale-replay-step", restart);
  }, []);
  const scene = studioScenes[lesson.id];
  const currentNode = step.stepNumber === 1 ? 0 : step.stepNumber === 5 ? 2 : 1;
  return (
    <figure className="study-stage" data-stage={step.stepNumber} data-paused={isPaused} data-zoom={zoomed}>
      <div className="study-stage__surface">
        <figcaption>
          <span>Defensive study / {lesson.chapterNumber}</span>
          <strong>{step.subtitle}</strong>
        </figcaption>
        <ol aria-label={`${lesson.title} trust diagram`} key={`${step.id}-${replay}`}>
          {scene.nodes.map((node, index) => (
            <li key={node} aria-current={index === currentNode ? "step" : undefined}>
              <small>0{index + 1}</small><span>{node}</span>
            </li>
          ))}
        </ol>
        <p><strong>Current focus:</strong> {scene.nodes[currentNode]}</p>
      </div>
    </figure>
  );
}
