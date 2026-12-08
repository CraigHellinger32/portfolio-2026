import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import styles from "./PageTransition.module.css";

const exitDuration = 1000;

export default function PageTransition({ Component, pageProps, routeKey }) {
	const router = useRouter();
	const [displayed, setDisplayed] = useState(() => ({ Component, pageProps, routeKey, generation: 0 }));
	const [outgoing, setOutgoing] = useState(null);
	const [leavingKey, setLeavingKey] = useState(null);
	const outgoingRef = useRef(null);

	useEffect(() => {
		const start = (url, { shallow }) => {
			if (shallow) return;
			const target = new URL(url, window.location.origin);
			const current = new URL(router.asPath, window.location.origin);
			if (target.pathname.replace(/\/$/, "") === current.pathname.replace(/\/$/, "")) return;
			setLeavingKey(displayed.routeKey);
		};
		const finish = () => setLeavingKey(null);
		router.events.on("routeChangeStart", start);
		router.events.on("routeChangeComplete", finish);
		router.events.on("routeChangeError", finish);
		return () => {
			router.events.off("routeChangeStart", start);
			router.events.off("routeChangeComplete", finish);
			router.events.off("routeChangeError", finish);
		};
	}, [router, displayed.routeKey]);

	useLayoutEffect(() => {
		if (displayed.routeKey === routeKey) return;
		// Keep the previous route mounted until its exit animation finishes.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setOutgoing(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? null : displayed);
		setDisplayed({ Component, pageProps, routeKey, generation: displayed.generation + 1 });
	}, [Component, displayed, pageProps, routeKey]);

	useLayoutEffect(() => {
		if (!outgoing) return;
		// The outgoing page is inert, but its IDs must not shadow the new page's IDs.
		outgoingRef.current?.querySelectorAll("[id]").forEach((element) => {
			if (element instanceof HTMLElement) element.removeAttribute("id");
		});
	}, [outgoing]);

	useEffect(() => {
		if (!outgoing) return;
		const timeout = window.setTimeout(() => setOutgoing(null), exitDuration);
		return () => window.clearTimeout(timeout);
	}, [outgoing]);

	const routes = [
		...(outgoing ? [{ ...outgoing, outgoing: true }] : []),
		{
			...displayed,
			Component: displayed.routeKey === routeKey ? Component : displayed.Component,
			pageProps: displayed.routeKey === routeKey ? pageProps : displayed.pageProps,
			outgoing: false,
		},
	];

	return (
		<div className={styles.stage}>
			{routes.map(({ Component: Route, pageProps: props, routeKey: key, generation, outgoing: exiting }) => (
				<div
					key={generation}
					ref={exiting ? outgoingRef : undefined}
					className={exiting ? styles.outgoing : styles.current}
					data-transitioning={Boolean(outgoing) || undefined}
					data-leaving={!exiting && key === leavingKey || undefined}
					aria-hidden={exiting || undefined}
					inert={exiting}
				>
					<Route key={key} {...props} />
				</div>
			))}
		</div>
	);
}
