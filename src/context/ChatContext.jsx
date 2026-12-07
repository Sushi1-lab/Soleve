
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";

import { useAuth } from "./AuthContext";
import { watchInbox } from "../services/chatService";

const ChatContext = createContext(null);

// SOLEVE Premium Notification Sound

function playNotificationSound(audio) {
  if (!audio || audio.state !== "running") {
    return;
  }

  const now = audio.currentTime;

  const notes = [
    {
      frequency: 783.99,
      delay: 0,
      duration: 0.35,
      volume: 0.09,
    },
    {
      frequency: 1046.5,
      delay: 0.13,
      duration: 0.45,
      volume: 0.065,
    },
  ];

  notes.forEach((note) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    const start = now + note.delay;
    const end = start + note.duration;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      note.frequency,
      start
    );

    gain.gain.setValueAtTime(0.0001, start);

    gain.gain.exponentialRampToValueAtTime(
      note.volume,
      start + 0.025
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      end
    );

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start(start);
    oscillator.stop(end);

    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  });
}

export function ChatProvider({ children }) {
  const { isAdmin, user } = useAuth();

  const [inbox, setInbox] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const previous = useRef(null);
  const audio = useRef(null);

  // Enable notification sound

  async function enableSound() {
    try {
      const Audio =
        window.AudioContext ||
        window.webkitAudioContext;

      if (!Audio) return;

      if (
        !audio.current ||
        audio.current.state === "closed"
      ) {
        audio.current = new Audio();
      }

      await audio.current.resume();

      // Preview the new notification sound
      playNotificationSound(audio.current);

    } catch (error) {
      console.error(
        "Unable to enable notification sound:",
        error
      );
    }
  }

  // Real-time conversation monitoring

  useEffect(() => {
    previous.current = null;

    if (!isAdmin || !user) {
      setInbox([]);
      setLoading(false);
      setError("");

      return;
    }

    setLoading(true);
    setError("");

    const unsubscribe = watchInbox(
      (rows) => {
        const next = new Map(
          rows.map((row) => [
            row.id,
            row.lastMessageId,
          ])
        );

        const hasNewMessage =
          previous.current &&
          rows.some(
            (row) =>
              row.unreadByAdmin &&
              row.lastSender === "customer" &&
              previous.current.get(row.id) !==
                row.lastMessageId
          );

        if (hasNewMessage) {
          try {
            playNotificationSound(audio.current);
          } catch (error) {
            console.error(
              "Notification sound error:",
              error
            );
          }
        }

        previous.current = next;

        setInbox(rows);
        setLoading(false);
      },

      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;

  }, [isAdmin, user?.uid]);

  // Release audio resources when unmounted

  useEffect(() => {
    return () => {
      if (
        audio.current &&
        audio.current.state !== "closed"
      ) {
        audio.current.close().catch(() => {});
      }

      audio.current = null;
    };
  }, []);

  const unread = inbox.filter(
    (row) => row.unreadByAdmin
  ).length;

  return (
    <ChatContext.Provider
      value={{
        inbox,
        error,
        loading,
        unread,
        enableSound,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () =>
  useContext(ChatContext);
