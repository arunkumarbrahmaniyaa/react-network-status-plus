import { TechCheck, useTechCheck } from "react-tech-check";

export default function App() {
  const tech = useTechCheck({ autoStart: false });

  return (
    <div>
      <TechCheck autoStart={false} title="TypeScript Tech Check" />
      <p>Current score: {tech.score}</p>
    </div>
  );
}
