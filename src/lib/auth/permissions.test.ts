import assert from "node:assert/strict";
import test from "node:test";
import { canManageOrganization, canManagePriceList } from "./permissions.ts";

test("only the owner manages the organization and price list", () => {
  assert.equal(canManageOrganization("owner"), true);
  assert.equal(canManageOrganization("staff"), false);
  assert.equal(canManagePriceList("owner"), true);
  assert.equal(canManagePriceList("staff"), false);
});
