import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "./App";

const player = {
  id: 1,
  first_name: "Alex",
  last_name: "Example",
  commitment: "Committed",
  progress: 0,
  steps: [{ code: "cdf", label: "CDF", done: false }],
  profile: {
    position: "Keeper",
    previous_school: "Test School",
    highlights: ["https://example.org/"],
    needs_tour: true,
    transfer: false,
    semester: "Fall",
    scholarship: "Full",
    notes: "Call again",
  },
};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("filters the roster, records completion and removes a confirmed player", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json([player]))
    .mockResolvedValueOnce(
      Response.json({
        ...player,
        progress: 25,
        steps: [{ code: "cdf", label: "CDF", done: true }],
      }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("confirm", () => true);
  render(<App />);
  await screen.findByText("Alex Example");
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "other" } });
  expect(screen.queryByRole("article")).toBeNull();
  fireEvent.change(search, { target: { value: "keeper" } });
  fireEvent.click(screen.getByText("Forms and contact"));
  fireEvent.click(screen.getByLabelText("CDF"));
  expect(await screen.findByText(/25%/)).toBeDefined();
  fireEvent.click(screen.getByText("Delete player"));
  await waitFor(() => {
    expect(screen.queryByRole("article")).toBeNull();
  });
  expect(fetchMock).toHaveBeenLastCalledWith(
    "/api/players/1",
    expect.objectContaining({ method: "DELETE" }),
  );
});
it("keeps edits on validation errors and lets staff correct them", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json([player]))
    .mockResolvedValueOnce(
      Response.json(
        {
          detail: [
            { loc: ["body", "profile", "highlights"], msg: "Invalid URL" },
          ],
        },
        { status: 422 },
      ),
    )
    .mockResolvedValueOnce(
      Response.json({ ...player, last_name: "Corrected" }),
    );
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
  render(<App />);
  fireEvent.click(await screen.findByText("Edit player"));
  const name = screen.getByLabelText("Last name");
  fireEvent.change(name, { target: { value: "Corrected" } });
  const submit = screen.getByText("Save player");
  fireEvent.submit(submit);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Invalid URL",
  );
  expect(screen.getByDisplayValue("Corrected")).toBe(name);
  fireEvent.change(screen.getByLabelText(/Highlight links/), {
    target: { value: "" },
  });
  fireEvent.submit(submit);
  expect(await screen.findByText("Alex Corrected")).toBeDefined();
  expect(fetchMock).toHaveBeenLastCalledWith(
    "/api/players/1",
    expect.objectContaining({ method: "PUT" }),
  );
});
it("shows a load failure", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 500 })),
  );
  render(<App />);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Could not load",
  );
});
