import { describe, expect, it } from "vitest";
import {
  GFLOW_MOVIE_SHORT_DURATION,
  MOVIE_SCENES,
  MOVIE_TOML,
  movieCaptionAt,
  movieSceneStarts,
} from "../../src/remotion/promo/GflowMovieShort";

describe("GflowMovieShort", () => {
  it("is four 238-frame scenes", () => {
    expect(GFLOW_MOVIE_SHORT_DURATION).toBe(952);
    expect(movieSceneStarts()).toEqual([0, 238, 476, 714]);
  });

  it("captions follow the spoken line", () => {
    expect(movieCaptionAt(0)).toBe(MOVIE_SCENES[0].caption);
    expect(movieCaptionAt(240)).toBe(MOVIE_SCENES[1].caption);
    expect(movieCaptionAt(5000)).toBe(MOVIE_SCENES[3].caption);
  });

  it("shows a manifest with the fields gflow movie requires", () => {
    for (const key of ["schema_version = 1", "[[characters]]", "identity = \"entity\"", "[[scenes]]", "line ="]) {
      expect(MOVIE_TOML).toContain(key);
    }
  });
});
