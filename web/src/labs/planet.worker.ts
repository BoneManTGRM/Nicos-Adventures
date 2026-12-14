import { makeSurface } from "./planetSurface";

// Only the numeric terrain arrays cross the worker boundary.
self.onmessage = (event: MessageEvent<number>) => {
  const surface = makeSurface(event.data);
  self.postMessage(surface, {transfer:Object.values(surface).map(layer => layer.buffer)});
};
