import { search, type Skill } from './ai';
import type { State } from './rules';

export interface Request {
  id: number;
  state: State;
  skill: Skill;
}

self.onmessage = ({ data }: MessageEvent<Request>) => {
  self.postMessage({ id: data.id, move: search(data.state, data.skill) });
};
