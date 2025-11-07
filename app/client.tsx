import { useEffect, useState } from 'react';
import usePartySocket from 'partysocket/react';
import type { GameMessage, Player } from '../types';

function generateRoomId(): string {
  const roomId = (Date.now() * Math.random())
    .toString(36)
    .replace(/[^a-z0-9]/gi, '');
  return roomId.slice(0, 8).toUpperCase();
}

export default function Test() {
  const params = new URLSearchParams(location.search);
  const room = params.get('room') || generateRoomId();

  const [isConnected, setConnected] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [hoverCount, setHoverCount] = useState(0);

  const [players, setPlayers] = useState<Player[]>([]);

  const socket = usePartySocket({
    host: 'localhost:1999',
    room,

    onOpen() {
      setConnected(true);
    },

    onClose() {
      if (socket && isConnected) {
        socket.close();
      }
      setConnected(false);
    },

    onMessage(eventMessage) {
      const message: GameMessage = JSON.parse(eventMessage.data);

      switch (message.type) {
        case 'update_game':
          setClickCount(message.data.totalScore.clicked);
          setHoverCount(message.data.totalScore.hover);
          setPlayers(message.data.players);
          break;
      }
    }
  });

  useEffect(() => {
    return () => {
      if (socket && isConnected) {
        socket.close();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function sendMessage(message: GameMessage) {
    if (!socket || !isConnected) {
      return;
    }

    socket.send(JSON.stringify(message));
  }

  return (
    <div style={{ width: '800px', padding: '1rem', margin: '2rem auto' }}>
      <h1>{isConnected ? 'Connected' : 'Disconnected'}</h1>
      <hr />
      <div>
        <button
          onClick={() => sendMessage({ type: 'clicked', data: { foo: 'bar' } })}
        >
          Send Clicked
        </button>
      </div>
      <div>
        <button
          onClick={() => sendMessage({ type: 'hover', data: { foo: 'baz' } })}
        >
          Send Hover
        </button>
      </div>
      <hr />
      <h2>Scores:</h2>

      {players.map((player, i) => (
        <div
          style={{
            backgroundColor: i === 0 ? 'green' : '',
            color: i === 0 ? 'white' : '',
            border: '1px solid #ccc',
            padding: '1rem',
            margin: '1rem'
          }}
          key={player.id}
        >
          <h3>{player.name}</h3>
          <div>Clicked: {player.score.clicked}</div>
          <div>Hovered: {player.score.hover}</div>
        </div>
      ))}
      <hr />
      <h2>Total Score:</h2>
      <div>Clicked: {clickCount}</div>
      <div>Hovered: {hoverCount}</div>
    </div>
  );
}
