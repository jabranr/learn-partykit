import type * as Party from 'partykit/server';
import type { Room } from '../types';

export default class GameServer implements Party.Server {
  private gameRoom: Room | null = null;

  constructor(readonly room: Party.Room) {}

  // on server start
  onStart(): void | Promise<void> {
    this.gameRoom = {
      id: this.room.id,
      players: [],
      totalScore: {
        clicked: 0,
        hover: 0
      }
    };

    console.log(`Started game with ID: ${this.room.id}`);

    this.updateGame();
  }

  // on client connected
  onConnect(connection: Party.Connection): void | Promise<void> {
    console.log(`Connected with ID: ${connection.id}`);

    if (!this.gameRoom) {
      return;
    }

    const currentPlayer = this.gameRoom.players.find(
      (p) => p?.id === connection.id
    );

    if (!currentPlayer) {
      this.gameRoom.players.push({
        id: connection.id,
        name: 'foo-' + Date.now(),
        score: {
          clicked: 0,
          hover: 0
        }
      });
    }

    this.updateGame();
  }

  // on client disconnect
  onClose(connection: Party.Connection): void | Promise<void> {
    console.log(`Disconnected: ${connection.id}`);

    if (!this.gameRoom) {
      return;
    }

    if (this.gameRoom.players.length) {
      this.gameRoom.players = this.gameRoom.players.filter(
        (p) => p.id !== connection.id
      );
    }

    this.updateGame();
  }

  // update game with any changes/updates
  updateGame() {
    this.room.broadcast(
      JSON.stringify({
        type: 'update_game',
        data: this.gameRoom
      })
    );
  }

  onMessage(
    message: string,
    connection: Party.Connection
  ): void | Promise<void> {
    console.log(`Message recieved from ID: ${connection.id}`);

    if (!this.gameRoom) {
      return;
    }

    const msg = JSON.parse(message);
    const currentPlayer = this.gameRoom.players.find(
      (p) => p.id === connection.id
    );

    if (!currentPlayer) {
      return;
    }

    switch (msg.type) {
      case 'clicked':
        currentPlayer.score.clicked += 1;
        this.gameRoom.totalScore.clicked += 1;
        this.gameRoom.players = this.gameRoom.players
          .filter((p) => p.id !== connection.id)
          .concat(currentPlayer);
        connection.send(JSON.stringify({ type: 'clicked' }));
        break;
      case 'hover':
        currentPlayer.score.hover += 1;
        this.gameRoom.totalScore.hover += 1;
        this.gameRoom.players = this.gameRoom.players
          .filter((p) => p.id !== connection.id)
          .concat(currentPlayer);
        connection.send(JSON.stringify({ type: 'hover' }));
        break;
    }

    this.gameRoom.players = this.gameRoom.players.sort(
      (a, b) =>
        b.score.clicked + b.score.hover - (a.score.clicked + a.score.hover)
    );

    this.updateGame();
  }
}

GameServer satisfies Party.Worker;
