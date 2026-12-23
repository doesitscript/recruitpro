const base = "/api/players";
export const statuses = ["Interested", "Committed", "Not interested"];
export interface Profile {
  position: string;
  date_of_birth: string;
  sex: string;
  country: string;
  phone: string;
  address: string;
  city: string;
  previous_school: string;
  class_year: string;
  semester: string;
  scholarship: string;
  transfer: boolean;
  needs_tour: boolean;
  address_other: string;
  dorm_room: string;
  agent_name: string;
  agent_phone: string;
  agent_email: string | null;
  previous_club: string;
  highlights: string[];
  notes: string;
}
export interface Details {
  first_name: string;
  last_name: string;
  commitment: string;
  profile: Profile;
}
export interface Player extends Details {
  id: number;
  steps: { code: string; label: string; done: boolean }[];
  progress: number;
}
async function request(path = "", method = "GET", body?: unknown) {
  const response = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 422) {
    const error = (await response.json()) as {
      detail: { loc: (string | number)[]; msg: string }[];
    };
    const issue = error.detail[0];
    throw new Error(
      issue.loc.slice(1).join(" ").replaceAll("_", " ") + " — " + issue.msg,
    );
  }
  if (!response.ok)
    throw new Error("Request failed. Refresh the roster and try again.");
  return response;
}
export async function roster(): Promise<Player[]> {
  return (await request()).json() as Promise<Player[]>;
}
export async function save(body: Details, id?: number): Promise<Player> {
  return (
    await request(id ? "/" + String(id) : "", id ? "PUT" : "POST", body)
  ).json() as Promise<Player>;
}
export async function toggle(
  id: number,
  code: string,
  done: boolean,
): Promise<Player> {
  return (
    await request(
      "/" + String(id) + "/steps/" + encodeURIComponent(code),
      "PUT",
      { done },
    )
  ).json() as Promise<Player>;
}
export async function remove(id: number) {
  await request("/" + String(id), "DELETE");
}
