import { FormEvent, useEffect, useMemo, useState } from "react";

type Quest = {
  id: string;
  title: string;
  xp: number;
  done: boolean;
};

const STORAGE_KEY = "tiny-quest-board:v1";

const starterQuests: Quest[] = [
  { id: "starter-1", title: "Plan one focused work block", xp: 20, done: false },
  { id: "starter-2", title: "Clear a tiny task you keep avoiding", xp: 35, done: false },
  { id: "starter-3", title: "Write a three-line reflection", xp: 15, done: true },
];

function loadQuests() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return starterQuests;

  try {
    return JSON.parse(saved) as Quest[];
  } catch {
    return starterQuests;
  }
}

export default function App() {
  const [quests, setQuests] = useState<Quest[]>(loadQuests);
  const [title, setTitle] = useState("");
  const [xp, setXp] = useState(25);

  const [editingID, setEditingID] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quests));
  }, [quests]);

  const completedXp = useMemo(
    () => quests.filter((quest) => quest.done).reduce((sum, quest) => sum + quest.xp, 0),
    [quests]
  );

  const completionRate = quests.length
    ? Math.round((quests.filter((quest) => quest.done).length / quests.length) * 100)
    : 0;

  function addQuest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    setQuests((current) => [
      {
        id: crypto.randomUUID(),
        title: trimmedTitle,
        xp,
        done: false,
      },
      ...current,
    ]);
    setTitle("");
    setXp(25);
  }

  function editQuestTitle(id: string, title: string) {
    const newTitle = title.trim();
    if (!newTitle) return;

    setQuests((current) =>
      current.map((quest) =>
        quest.id === id ? { ...quest, title: newTitle } : quest
      )
    );
    setEditingID(null);
    setEditingTitle("");
  }

  function toggleQuest(id: string) {
    setQuests((current) =>
      current.map((quest) =>
        quest.id === id ? { ...quest, done: !quest.done } : quest
      )
    );
  }

  function deleteQuest(id: string) {
    setQuests((current) => current.filter((quest) => quest.id !== id));
  }

  function resetBoard() {
    setQuests(starterQuests);
  }

  return (
    <main className="app-shell">
      <section className="hero" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">
            Daily progress tracker
          </p>
          <h1 id="page-title">Tiny Quest Board</h1>
          <p className="hero-copy">
            Turn today's tasks into small quests and keep the momentum visible.
          </p>
        </div>

        <div className="stats-panel" aria-label="Daily progress summary">
          <div>
            <span className="stat-value">{completedXp}</span>
            <span className="stat-label">XP earned</span>
          </div>
          <div>
            <span className="stat-value">{completionRate}%</span>
            <span className="stat-label">completed</span>
          </div>
        </div>
      </section>

      <section className="board-layout">
        <form className="quest-form" onSubmit={addQuest}>
          <label htmlFor="quest-title">Quest</label>
          <input
            id="quest-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Add a quest for today"
          />

          <label htmlFor="quest-xp">XP</label>
          <input
            id="quest-xp"
            type="number"
            min="5"
            max="100"
            step="5"
            value={xp}
            onChange={(event) => setXp(Number(event.target.value))}
          />

          <button type="submit">
            <span aria-hidden="true">+</span>
            Add quest
          </button>
        </form>

        <div className="toolbar">
          <h2>Today's quests</h2>
          <button className="ghost-button" type="button" onClick={resetBoard}>
            <span aria-hidden="true">↻</span>
            Reset
          </button>
        </div>

        <ul className="quest-list" aria-label="Quest list">
          {quests.map((quest) => (
            <li className={quest.done ? "quest done" : "quest"} key={quest.id}>
              <button
                className="check-button"
                type="button"
                onClick={() => toggleQuest(quest.id)}
                aria-label={quest.done ? "Mark quest incomplete" : "Mark quest complete"}
              >
                <span aria-hidden="true">OK</span>
              </button>

              <div className="quest-copy">
                {editingID === quest.id ? (
                  <input
                    value={editingTitle}
                    onChange={(event) => setEditingTitle(event.target.value)}
                    onBlur={() => {
                      editQuestTitle(quest.id, editingTitle || quest.title);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        editQuestTitle(quest.id, editingTitle || quest.title);
                      }
                      if( event.key === "Escape") {
                        setEditingID(null);
                        setEditingTitle("");
                      }
                    }}
                  />
                ) : (
                  <button
                    className="edit-button"
                    type="button"
                    onClick={() => {
                      setEditingID(quest.id);
                      setEditingTitle(quest.title);
                    }}
                  >
                    <span>{quest.title}</span>
                  </button>
                )}
                <small>{quest.xp} XP</small>
              </div>

              <button
                className="delete-button"
                type="button"
                onClick={() => deleteQuest(quest.id)}
                aria-label="Delete quest"
              >
                <span aria-hidden="true">X</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
