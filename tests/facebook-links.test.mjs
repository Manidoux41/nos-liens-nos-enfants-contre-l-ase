import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeFacebookPostUrl } from "../lib/facebook-links.ts";

test("publications Facebook HTTPS reconnues", () => {
  assert.equal(
    normalizeFacebookPostUrl("https://www.facebook.com/groups/123/posts/456"),
    "https://www.facebook.com/groups/123/posts/456"
  );

  assert.equal(
    normalizeFacebookPostUrl("https://facebook.com/share/p/abcdef"),
    "https://facebook.com/share/p/abcdef"
  );

  assert.equal(
    normalizeFacebookPostUrl("https://m.facebook.com/groups/123/posts/456#comment"),
    "https://m.facebook.com/groups/123/posts/456"
  );

  assert.equal(
    normalizeFacebookPostUrl("https://www.facebook.com/permalink.php?story_fbid=456&id=123"),
    "https://www.facebook.com/permalink.php?story_fbid=456&id=123"
  );
});

test("liens Facebook dangereux ou non conformes refusés", () => {
  for (const value of [
    "http://www.facebook.com/groups/123/posts/456",
    "javascript:alert(1)",
    "https://facebook.com.evil.example/groups/123/posts/456",
    "https://evilfacebook.com/groups/123/posts/456",
    "https://facebook.com@evil.example/groups/123/posts/456",
    "https://user:password@facebook.com/groups/123/posts/456",
    "https://facebook.com:8443/groups/123/posts/456",
    "https://facebook.com/",
    "https://facebook.com/permalink.php?id=123",
    "",
    "pas une adresse",
  ]) {
    assert.equal(normalizeFacebookPostUrl(value), null, value);
  }
});
