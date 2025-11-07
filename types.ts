export type Score = {
  clicked: number;
  hover: number;
};

export type Player = {
  id: string;
  name?: string;
  score: Score;
};

export type Room = {
  id: string;
  players: Player[];
  totalScore: Score;
};

export type GameMessage =
  | {
      type: 'clicked' | 'hover';
      data: Record<string, unknown>;
    }
  | {
      type: 'update_game';
      data: Room;
    };