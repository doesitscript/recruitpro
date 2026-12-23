import type { SubmitEvent } from "react";
import { statuses, type Details, type Player } from "./api";

function read(form: HTMLFormElement): Details {
  const data = new FormData(form);
  const field = (key: string) => {
    const value = data.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  return {
    first_name: field("first_name"),
    last_name: field("last_name"),
    commitment: field("commitment"),
    profile: {
      position: field("position"),
      date_of_birth: field("date_of_birth"),
      sex: field("sex"),
      country: field("country"),
      phone: field("phone"),
      address: field("address"),
      address_other: field("address_other"),
      city: field("city"),
      dorm_room: field("dorm_room"),
      agent_name: field("agent_name"),
      agent_phone: field("agent_phone"),
      agent_email: field("agent_email") || null,
      previous_school: field("previous_school"),
      previous_club: field("previous_club"),
      class_year: field("class_year"),
      semester: field("semester"),
      scholarship: field("scholarship"),
      transfer: field("transfer") === "Yes",
      needs_tour: field("needs_tour") === "Yes",
      highlights: field("highlights")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      notes: field("notes"),
    },
  };
}

interface Props {
  player?: Player;
  onSave: (data: Details) => void;
  cancel: () => void;
  busy: boolean;
  error: string;
}
export function Editor({
  player,
  onSave,
  cancel,
  busy,
  error,
}: Readonly<Props>) {
  const profile = player?.profile;
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(read(event.currentTarget));
  }
  function input(
    name: "first_name" | "last_name" | keyof Details["profile"],
    label: string,
    type = "text",
    required = true,
  ) {
    const value =
      name === "first_name" || name === "last_name"
        ? player?.[name]
        : profile?.[name];
    return (
      <label>
        {label}
        <input
          name={name}
          type={type}
          required={required}
          maxLength={200}
          defaultValue={typeof value === "string" ? value : ""}
        />
      </label>
    );
  }
  function choice(
    name: string,
    label: string,
    options: string[],
    value?: string | boolean,
  ) {
    let selected: string | undefined;
    if (typeof value === "boolean") selected = value ? "Yes" : "No";
    else selected = value;
    return (
      <label>
        {label}
        <select name={name} required defaultValue={selected ?? ""}>
          <option value="">Choose…</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <form onSubmit={submit}>
      <div className="heading">
        <h1>{player ? "Edit player" : "Add player"}</h1>
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={cancel}
        >
          Cancel
        </button>
      </div>
      <fieldset>
        <legend>Player</legend>
        {input("first_name", "First name")}
        {input("last_name", "Last name")}
        {input("position", "Position")}
        {input("date_of_birth", "Date of birth", "date")}
        {input("sex", "Sex")}
        {input("country", "Country of origin")}
        {input("phone", "Player phone", "tel")}
        {input("address", "Street address")}
        {input("city", "City")}
      </fieldset>
      <fieldset>
        <legend>Recruitment</legend>
        {choice("commitment", "Commitment", statuses, player?.commitment)}
        {input("previous_school", "Previous school")}
        {input("class_year", "Class year")}
        {choice(
          "semester",
          "Starting semester",
          ["Spring", "Fall"],
          profile?.semester,
        )}
        {choice(
          "scholarship",
          "Scholarship",
          ["Full", "Partial", "None"],
          profile?.scholarship,
        )}
        {choice("transfer", "Transfer", ["Yes", "No"], profile?.transfer)}
        {choice("needs_tour", "Needs tour", ["Yes", "No"], profile?.needs_tour)}
      </fieldset>
      <fieldset>
        <legend>Additional details · optional</legend>
        {input("previous_club", "Previous club", "text", false)}
        {input("address_other", "Address line 2", "text", false)}
        {input("dorm_room", "Dorm room", "text", false)}
        {input("agent_name", "Agent name", "text", false)}
        {input("agent_phone", "Agent phone", "tel", false)}
        {input("agent_email", "Agent email", "email", false)}
        <label className="wide">
          Highlight links · one HTTP or HTTPS URL per line
          <textarea
            name="highlights"
            defaultValue={profile?.highlights.join("\n")}
          />
        </label>
        <label className="wide">
          Notes
          <textarea
            name="notes"
            maxLength={4000}
            defaultValue={profile?.notes}
          />
        </label>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>Save player</button>
    </form>
  );
}
