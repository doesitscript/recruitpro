import { useEffect, useState } from "react";
import {
  roster,
  save,
  toggle,
  remove,
  statuses,
  type Player,
  type Details,
} from "./api";
import { Editor } from "./Editor";

function PlayerRow({
  player,
  edit,
  change,
  discard,
  busy,
}: Readonly<{
  player: Player;
  edit: () => void;
  change: (code: string, done: boolean) => void;
  discard: () => void;
  busy: boolean;
}>) {
  const { first_name, last_name, profile, steps, progress, commitment } =
    player;
  return (
    <article>
      <div className="row">
        <div className="identity">
          <span className="initials" aria-hidden="true">
            {first_name[0]}
            {last_name[0]}
          </span>
          <div>
            <strong>
              {first_name} {last_name}
            </strong>
            <small>
              {profile.position} · {profile.previous_school}
            </small>
          </div>
        </div>
        <span className="badge" data-status={commitment}>
          {commitment}
        </span>
        <div>
          <small>Common forms · {progress}%</small>
          <progress aria-label="Common forms" value={progress} max={100} />
        </div>
        <button className="secondary" onClick={edit} disabled={busy}>
          Edit player
        </button>
      </div>
      <details>
        <summary>Forms and contact</summary>
        <div className="panel">
          <div>
            <h3>
              Common forms · {steps.filter((step) => step.done).length} of{" "}
              {steps.length}
            </h3>
            {steps.map((step) => (
              <label className="check" key={step.code}>
                <input
                  type="checkbox"
                  checked={step.done}
                  disabled={busy}
                  onChange={(e) => {
                    change(step.code, e.target.checked);
                  }}
                />
                {step.label}
              </label>
            ))}
          </div>
          <div>
            <h3>Player contact</h3>
            <p>
              {profile.phone}
              <br />
              {[profile.address, profile.address_other, profile.city]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p>
              {profile.class_year} · {profile.semester}
              {profile.needs_tour ? " · Tour needed" : ""}
            </p>
            {profile.highlights.map((url, index) => (
              <a
                key={url + String(index)}
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                Highlight {index + 1} ↗{" "}
              </a>
            ))}
            <p className="notes">{profile.notes}</p>
            <button className="danger" disabled={busy} onClick={discard}>
              Delete player
            </button>
          </div>
        </div>
      </details>
    </article>
  );
}

function Summary({ players }: { readonly players: Player[] }) {
  return (
    <section aria-label="Roster summary" className="stats">
      {["Total recruits", ...statuses].map((title, index) => (
        <div key={title}>
          {title}
          <strong>
            {index === 0
              ? players.length
              : players.filter((p) => p.commitment === title).length}
          </strong>
        </div>
      ))}
    </section>
  );
}

function compare(a: Player, b: Player, sort: string) {
  if (sort === "Progress") return b.progress - a.progress;
  if (sort === "Last name")
    return (
      a.last_name.localeCompare(b.last_name) ||
      a.first_name.localeCompare(b.first_name)
    );
  return b.id - a.id;
}
export function App() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Player | "new" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("Newest");
  useEffect(() => {
    roster()
      .then(setPlayers)
      .catch(() => {
        setError("Could not load roster. Refresh to retry.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    action()
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : "Could not save.");
      })
      .finally(() => {
        setBusy(false);
      });
  }
  function replace(player: Player) {
    setPlayers((old) => [player, ...old.filter((p) => p.id !== player.id)]);
  }
  function submit(data: Details) {
    run(async () => {
      replace(await save(data, editing === "new" ? undefined : editing?.id));
      setEditing(null);
      setQuery("");
      setStatus("");
      window.scrollTo(0, 0);
    });
  }
  function discard(player: Player) {
    if (
      window.confirm(
        "Permanently delete " +
          player.first_name +
          " " +
          player.last_name +
          " and all their form progress?",
      )
    ) {
      run(async () => {
        await remove(player.id);
        setPlayers((old) => old.filter((p) => p.id !== player.id));
      });
    }
  }
  const visible = players
    .filter((p) => !status || status === p.commitment)
    .filter((p) =>
      [p.first_name, p.last_name, p.profile.position, p.profile.previous_school]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => compare(a, b, sort));
  return (
    <>
      <header>
        <div>
          <span className="pitch" aria-hidden="true" />
          RecruitPro <span>Soccer recruiting</span>
        </div>
      </header>
      <main>
        {editing ? (
          <Editor
            player={editing === "new" ? undefined : editing}
            busy={busy}
            error={error}
            cancel={() => {
              setEditing(null);
              setError("");
            }}
            onSave={submit}
          />
        ) : (
          <>
            <div className="heading">
              <h1>Recruit roster</h1>
              <button
                disabled={loading || busy}
                onClick={() => {
                  setEditing("new");
                  setError("");
                }}
              >
                Add player
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
            {loading ? (
              <p>Loading roster…</p>
            ) : (
              <>
                <Summary players={players} />
                <div className="tools">
                  <label>
                    Search
                    <input
                      type="search"
                      placeholder="Name, position or school"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                      }}
                    />
                  </label>
                  <label>
                    Commitment
                    <select
                      value={status}
                      onChange={(e) => {
                        setStatus(e.target.value);
                      }}
                    >
                      <option value="">All statuses</option>
                      {statuses.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Sort by
                    <select
                      value={sort}
                      onChange={(e) => {
                        setSort(e.target.value);
                      }}
                    >
                      <option>Newest</option>
                      <option>Last name</option>
                      <option>Progress</option>
                    </select>
                  </label>
                </div>
                {visible.map((player) => (
                  <PlayerRow
                    key={player.id}
                    player={player}
                    busy={busy}
                    edit={() => {
                      setEditing(player);
                      setError("");
                      window.scrollTo(0, 0);
                    }}
                    change={(code, done) => {
                      run(async () => {
                        replace(await toggle(player.id, code, done));
                      });
                    }}
                    discard={() => {
                      discard(player);
                    }}
                  />
                ))}
                {!visible.length && !error && (
                  <div className="empty">
                    {players.length
                      ? "No matching recruits."
                      : "Add your first player to start tracking recruitment."}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </>
  );
}
