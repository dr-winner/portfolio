import "server-only";
import { academyChapters, type LessonStep } from "./academy-lessons";
import { studioScenes } from "./academy-studio-scenes";

const phases: ReadonlyArray<{ name: string; kind: LessonStep["kind"] }> = [
  { name: "Trace the flow", kind: "setup" },
  { name: "Spot the risk", kind: "attack" },
  { name: "Locate the gap", kind: "root-cause" },
  { name: "Design the control", kind: "remediation" },
  { name: "Verify the decision", kind: "verification" },
];

// Only the defensive study projections are sent to the interactive studio.
export const studioChapters = academyChapters.map((chapter) => ({
  ...chapter,
  lessons: chapter.lessons.map((lesson) => {
    const scene = studioScenes[lesson.id];
    if (!scene) throw new Error(`Missing studio storyboard for ${lesson.id}`);
    return {
      ...lesson,
      subhead: scene.summary,
      learningObjectives: [scene.summary, "Explain what the control must enforce and what evidence would verify it."],
      steps: phases.map((phase, index): LessonStep => ({
        id: `${lesson.id}-study-${index + 1}`,
        stepNumber: index + 1,
        title: `${phase.name}: ${scene.nodes[index === 0 ? 0 : index === 4 ? 2 : 1]}`,
        subtitle: phase.name,
        kind: phase.kind,
        kindLabel: ["Setup", "Risk", "Root cause", "Remediation", "Verification"][index],
        explanation: scene.steps[index],
        activeStageNode: index === 0 ? "client" : index === 4 ? "sink" : "edge",
        trafficState: index < 1 ? "benign" : index < 3 ? "malicious" : "remediated",
        hudMetrics: [
          { label: "Phase", value: phase.name, status: index < 1 ? "neutral" : index < 3 ? "warning" : "success" },
          { label: "Focus", value: scene.nodes[index === 0 ? 0 : index === 4 ? 2 : 1], status: "neutral" },
        ],
        diffTitle: "",
        diff: [],
        checklistCompletedIdx: 0,
      })),
    };
  }),
}));
