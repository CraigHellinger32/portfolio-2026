export function archiveSelectionUrl(asPath, slug) {
	const url = new URL(asPath, "http://localhost");
	if (slug) url.searchParams.set("case-study", slug);
	else url.searchParams.delete("case-study");
	return `${url.pathname}${url.search}${url.hash}`;
}

export function appendCaseStudyPage(connection, page) {
	if (!Array.isArray(page?.nodes) || typeof page.pageInfo?.hasNextPage !== "boolean") {
		throw new Error("Invalid case study pagination response.");
	}
	if (page.pageInfo.hasNextPage && (!page.pageInfo.endCursor || page.pageInfo.endCursor === connection.pageInfo.endCursor)) {
		throw new Error("Case study pagination did not advance.");
	}
	const ids = new Set(connection.nodes.map((entry) => entry.id));
	return {
		nodes: [...connection.nodes, ...page.nodes.filter((entry) => !ids.has(entry.id))],
		pageInfo: page.pageInfo,
	};
}
