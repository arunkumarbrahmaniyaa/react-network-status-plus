# Getting Started

## Install

```bash
npm install react-tech-check
```

## Basic usage

```tsx
import { TechCheck } from "react-tech-check";

export function PreCallScreen() {
  return <TechCheck autoStart />;
}
```

## Headless usage

```tsx
import { useNetwork, useCamera, useMicrophone } from "react-tech-check";

export function CustomCheck() {
  const network = useNetwork({ autoSpeedTest: true });
  const camera = useCamera();
  const mic = useMicrophone();

  return (
    <div>
      <p>Online: {String(network.online)}</p>
      <p>Latency: {network.latencyMs ?? "-"}ms</p>
      <p>Camera devices: {camera.devices.length}</p>
      <p>Mic level: {Math.round(mic.level * 100)}%</p>
    </div>
  );
}
```
