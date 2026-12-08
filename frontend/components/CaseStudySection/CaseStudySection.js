import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import ContentCard from "../ContentCard/ContentCard";
import ContentPanel from "../ContentPanel/ContentPanel";
import useMobilePanelScroll from "../../hooks/useMobilePanelScroll";
import { archiveSelectionUrl } from "../../lib/caseStudies.mjs";
import styles from "../ContentCard/ContentCard.module.css";

const accents = ["cyan", "magenta", "yellow", "monochrome"];

export default function CaseStudySection({ entries, archive = false }) {
	const router = useRouter();
	const preparePanelScroll = useMobilePanelScroll();
	const requestRef = useRef(null);
	const [lastIndex, setLastIndex] = useState(0);
	const [detailData, setDetailData] = useState(null);
	const [detailLoading, setDetailLoading] = useState(false);
	const [detailError, setDetailError] = useState(null);
	const selectedPath = router.asPath.split(/[?#]/)[0].replace(/\/$/, "");
	const selectedSlug = typeof router.query["case-study"] === "string" ? router.query["case-study"] : null;
	const selectedIndex = entries.findIndex((entry) => archive
		? entry.slug === selectedSlug
		: entry.uri?.replace(/\/$/, "") === selectedPath);
	const panelOpen = selectedIndex !== -1;
	const activeIndex = panelOpen ? selectedIndex : Math.min(lastIndex, Math.max(entries.length - 1, 0));
	const activeEntry = entries[activeIndex];
	const detailEntry = detailData?.id === activeEntry?.id ? detailData : null;
	const panelEntry = detailEntry || activeEntry;

	const fetchDetailData = useCallback(() => {
		if (!activeEntry) return;
		requestRef.current?.abort();
		const request = new AbortController();
		requestRef.current = request;
		setDetailLoading(true);
		setDetailError(null);
		setDetailData(null);
		void fetch(`${process.env.NEXT_PUBLIC_WORDPRESS_URL || "http://pf2026.local"}/graphql`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				query: `query GetCaseStudyDetails($uri: ID!) {
					caseStudy(id: $uri, idType: URI) {
						id title content
						caseStudies { subtitle startYear endYear pageSidebar }
					}
				}`,
				variables: { uri: activeEntry.uri },
			}),
			signal: request.signal,
		})
			.then(async (response) => {
				if (!response.ok) throw new Error(`Case study request failed (${response.status}).`);
				const result = await response.json();
				if (result.errors?.length) throw new Error(result.errors[0].message);
				if (!result.data?.caseStudy) throw new Error("Case study not found.");
				if (!request.signal.aborted) {
					setDetailData(result.data.caseStudy);
					setDetailLoading(false);
				}
			})
			.catch((error) => {
				if (request.signal.aborted) return;
				setDetailError(error);
				setDetailData(null);
				setDetailLoading(false);
			});
	}, [activeEntry]);

	useEffect(() => {
		if (!panelOpen || !activeEntry) return;
		// Starting a new request also resets the previous panel's loading and error state.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		fetchDetailData();
		return () => requestRef.current?.abort();
	}, [panelOpen, activeEntry, fetchDetailData]);

	function navigate(index, focusHeading = false) {
		const target = index === null ? null : entries[index];
		if (index !== null && !target?.uri) return;
		if (index !== null) setLastIndex(index);
		const path = archive
			? archiveSelectionUrl(router.asPath, target?.slug)
			: target?.uri || "/";
		const query = { ...router.query };
		if (archive) {
			if (target) query["case-study"] = target.slug;
			else delete query["case-study"];
		}
		const finishScroll = preparePanelScroll(target ? "case-study-panel" : null, focusHeading);
		void router.push({ pathname: router.pathname, query }, path, { shallow: true, scroll: false })
			.then((navigated) => {
				finishScroll?.(navigated);
				if (!navigated || finishScroll || !focusHeading || index === null) return;
				requestAnimationFrame(() => {
					const ids = archive
						? [`case-study-panel-desktop-row-${Math.floor(index / 4)}-title`, `case-study-panel-row-${Math.floor(index / 2)}-title`]
						: ["case-study-panel-title", `case-study-panel-row-${Math.floor(index / 2)}-title`];
					const heading = ids.map((id) => document.getElementById(id))
						.find((element) => element?.getClientRects().length && !element.closest("[inert]"));
					heading?.focus({ preventScroll: true });
					heading?.scrollIntoView({ block: "start" });
				});
			}, (error) => {
				finishScroll?.(false);
				console.error("Could not navigate to the case study.", error);
			});
	}

	const pagination = {
		previous: entries[activeIndex - 1]?.uri ? () => navigate(activeIndex - 1, true) : undefined,
		next: entries[activeIndex + 1]?.uri ? () => navigate(activeIndex + 1, true) : undefined,
	};
	const renderPanel = (id, index, open) => (
		<ContentPanel
			id={id}
			entry={open ? panelEntry : entries[index]}
			accent={accents[index % accents.length]}
			open={open}
			retainWhenClosed={id !== "case-study-panel"}
			loading={detailLoading && !detailEntry}
			error={detailError}
			onRetry={fetchDetailData}
			pagination={pagination}
		/>
	);

	return (
		<div
			id="case-studies"
			className={styles.caseStudySection}
			data-archive={archive || undefined}
			style={{ "--case-study-columns": String(Math.max(Math.min(entries.length, 4), 1)) }}
		>
			<section className={styles.section}>
				<h2 className={styles.sectionTitle}>Case studies</h2>
				<ul className={styles.caseStudyGrid} role="list">
					{entries.map((entry, index) => (
						<li
							key={entry.id}
							className={styles.caseStudyItem}
							style={{
								"--mobile-column": index % 2 + 2,
								"--mobile-row": Math.floor(index / 2) * 2 + 2,
								"--desktop-column": index % 4 + 2,
								"--desktop-row": Math.floor(index / 4) * 2 + 2,
							}}
						>
							<ContentCard
								entry={entry}
								number={index + 1}
								symbol={entry.caseStudies?.chemicalSymbol}
								accent={accents[index % accents.length]}
								selected={panelOpen && activeIndex === index}
								panelId={archive
									? `case-study-panel-desktop-row-${Math.floor(index / 4)} case-study-panel-row-${Math.floor(index / 2)}`
									: `case-study-panel case-study-panel-row-${Math.floor(index / 2)}`}
								onClick={() => navigate(panelOpen && activeIndex === index ? null : index)}
							/>
						</li>
					))}
				</ul>
				{archive ? Array.from({ length: Math.ceil(entries.length / 4) }, (_, row) => {
					const rowActive = Math.floor(activeIndex / 4) === row;
					const index = rowActive ? activeIndex : row * 4;
					return (
						<div key={row} className={styles.archiveDesktopPanelSlot} style={{ gridRow: row * 2 + 3 }}>
							{renderPanel(`case-study-panel-desktop-row-${row}`, index, panelOpen && rowActive)}
						</div>
					);
				}) : (
					<div className={styles.caseStudyPanelSlot}>
						{renderPanel("case-study-panel", activeIndex, panelOpen)}
					</div>
				)}
				{Array.from({ length: Math.ceil(entries.length / 2) }, (_, row) => {
					const rowActive = Math.floor(activeIndex / 2) === row;
					const index = rowActive ? activeIndex : row * 2;
					return (
						<div key={row} className={styles.mobileCaseStudyPanelSlot} style={{ gridRow: row * 2 + 3 }}>
							{renderPanel(`case-study-panel-row-${row}`, index, panelOpen && rowActive)}
						</div>
					);
				})}
			</section>
		</div>
	);
}
