import { gql } from "@apollo/client";
import { print } from "graphql";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import CaseStudySection from "../components/CaseStudySection/CaseStudySection";
import SiteLayout from "../components/SiteLayout/SiteLayout";
import { appendCaseStudyPage } from "../lib/caseStudies.mjs";
import { CASE_STUDY_FIELDS } from "../lib/caseStudyFields";
import { getJobTitleOverride } from "../lib/jobTitle.mjs";
import styles from "../components/ContentCard/ContentCard.module.css";

const ARCHIVE_QUERY = gql`
	query GetCaseStudyArchive($after: String) {
		generalSettings { title description }
		caseStudies(first: 100, after: $after) {
			nodes { ...CaseStudyCardFields }
			pageInfo { hasNextPage endCursor }
		}
	}
	${CASE_STUDY_FIELDS}
`;

export default function CaseStudiesTemplate({ data }) {
	const router = useRouter();
	const [connection, setConnection] = useState(data.caseStudies);
	const [error, setError] = useState(null);
	const [retry, setRetry] = useState(0);
	const { title, description } = data.generalSettings;
	const { hasNextPage, endCursor } = connection.pageInfo;
	const selectedSlug = router.query["case-study"];
	const missingSelection = typeof selectedSlug === "string" && !hasNextPage && !error &&
		!connection.nodes.some((entry) => entry.slug === selectedSlug);

	useEffect(() => {
		if (!hasNextPage) return;
		const request = new AbortController();
		void fetch(`${process.env.NEXT_PUBLIC_WORDPRESS_URL || "http://pf2026.local"}/graphql`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ query: print(ARCHIVE_QUERY), variables: { after: endCursor } }),
			signal: request.signal,
		})
			.then(async (response) => {
				if (!response.ok) throw new Error(`Case study archive request failed (${response.status}).`);
				const result = await response.json();
				if (result.errors?.length) throw new Error(result.errors[0].message);
				const next = appendCaseStudyPage(connection, result.data?.caseStudies);
				if (!request.signal.aborted) setConnection(next);
			})
			.catch((fetchError) => {
				if (!request.signal.aborted) setError(fetchError);
			});
		return () => request.abort();
	}, [connection, hasNextPage, endCursor, retry]);

	return (
		<SiteLayout
			title={title}
			description={description}
			roleTitle={getJobTitleOverride(router.query.title)}
			mainClassName={styles.page}
		>
			<CaseStudySection entries={connection.nodes} archive />
			{missingSelection && <p role="status">Case study not found.</p>}
			{error ? (
				<div role="alert">
					<p>Some case studies could not be loaded.</p>
					<button type="button" onClick={() => {
						setError(null);
						setRetry((value) => value + 1);
					}}>Retry</button>
				</div>
			) : hasNextPage ? <p role="status">Loading more case studies...</p> : null}
		</SiteLayout>
	);
}

CaseStudiesTemplate.query = ARCHIVE_QUERY;