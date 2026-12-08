import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { storeRemoteImage } from "@/infrastructure/shared/remote-image";

const answer = (contentType: string, body = "bytes", status = 200) =>
  new Response(body, { status, headers: { "content-type": contentType } });

const tempDir = () => mkdtempSync(join(tmpdir(), "images-"));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("storeRemoteImage", () => {
  it("stores the first URL answering with an image, named after its type", async () => {
    const dir = tempDir();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(answer("image/webp", "", 404))
        .mockResolvedValueOnce(answer("image/jpeg", "jpeg bytes")),
    );

    const path = await storeRemoteImage(
      ["https://a/1", "https://a/2"],
      "cover",
      dir,
    );

    expect({
      path,
      content: readFileSync(join(dir, "cover.jpg"), "utf8"),
    }).toEqual({ path: "/generated/cover.jpg", content: "jpeg bytes" });
  });

  it("skips an HTML page served with a 200 status", async () => {
    const dir = tempDir();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(answer("text/html")));
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const path = await storeRemoteImage("https://a/1", "cover", dir);

    expect({ path, stored: existsSync(join(dir, "cover.html")) }).toEqual({
      path: undefined,
      stored: false,
    });
  });

  it("goes on with the next URL when a download fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockRejectedValueOnce(new Error("timeout"))
        .mockResolvedValueOnce(answer("image/png")),
    );
    vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(
      await storeRemoteImage(
        ["https://a/1", "https://a/2"],
        "cover",
        tempDir(),
      ),
    ).toBe("/generated/cover.png");
  });

  it("reuses an image already stored, without downloading it again", async () => {
    const dir = tempDir();
    writeFileSync(join(dir, "cover.webp"), "cached");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);

    const path = await storeRemoteImage("https://a/1", "cover", dir);

    expect({ path, downloads: fetch.mock.calls.length }).toEqual({
      path: "/generated/cover.webp",
      downloads: 0,
    });
  });
});
