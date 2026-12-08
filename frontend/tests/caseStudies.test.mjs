import assert from "node:assert/strict";
import { test } from "node:test";
import { appendCaseStudyPage, archiveSelectionUrl } from "../lib/caseStudies.mjs";

test("archive selections preserve unrelated parameters and fragments", () => {
	assert.equal(
		archiveSelectionUrl("/case-studies/?title=Product+designer&other=1#work", "example"),
		"/case-studies/?title=Product+designer&other=1&case-study=example#work"
	);
	assert.equal(
		archiveSelectionUrl("/case-studies/?title=Product+designer&case-study=example", null),
		"/case-studies/?title=Product+designer"
	);
});

test("archive pagination appends later pages in order", () => {
	const connection = { nodes: [{ id: "1" }], pageInfo: { hasNextPage: true, endCursor: "first" } };
	const page = { nodes: [{ id: "1" }, { id: "2" }], pageInfo: { hasNextPage: false, endCursor: "second" } };
	assert.deepEqual(appendCaseStudyPage(connection, page).nodes.map((entry) => entry.id), ["1", "2"]);
});

test("archive pagination rejects incomplete or non-advancing responses", () => {
	const connection = { nodes: [], pageInfo: { hasNextPage: true, endCursor: "first" } };
	assert.throws(() => appendCaseStudyPage(connection, null), /Invalid/);
	assert.throws(() => appendCaseStudyPage(connection, {
		nodes: [],
		pageInfo: { hasNextPage: true, endCursor: "first" },
	}), /did not advance/);
});
