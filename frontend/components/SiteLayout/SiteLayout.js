import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import PageFooter from "../PageFooter/PageFooter";
import PageHeader from "../PageHeader/PageHeader";
import styles from "./SiteLayout.module.css";

const menuLinks = [
	{ label: "Home", href: "/" },
	{ label: "About", href: "/about" },
	{ label: "Case studies", href: "/case-studies/" },
	{ label: "Storybook", href: "/storybook" },
	{ label: "Contact", href: "mailto:mail@craighellinger.co.uk" },
];

const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function subscribeToMobileViewport(onChange) {
	const mediaQuery = window.matchMedia("(max-width: 767px)");
	mediaQuery.addEventListener("change", onChange);
	return () => mediaQuery.removeEventListener("change", onChange);
}

function getMobileViewport() {
	return window.matchMedia("(max-width: 767px)").matches;
}

export default function SiteLayout({
	title,
	description,
	roleTitle,
	mainClassName = "",
	brandHeading = "h1",
	children,
}) {
	const [menuOpen, setMenuOpen] = useState(false);
	const mobileViewport = useSyncExternalStore(subscribeToMobileViewport, getMobileViewport, () => false);
	const mobileMenuOpen = menuOpen && mobileViewport;
	const layoutRef = useRef(null);
	const headerRef = useRef(null);
	const menuRef = useRef(null);
	const menuButtonRef = useRef(null);
	const siteTitle = title || "Craig Hellinger";
	const siteDescription = description || "Digital Product Designer";

	useEffect(() => {
		const header = headerRef.current;
		const layout = layoutRef.current;
		if (!header || !layout) return undefined;

		const updateHeaderHeight = () => {
			layout.style.setProperty("--header-height", `${header.getBoundingClientRect().height}px`);
		};
		const observer = new ResizeObserver(updateHeaderHeight);
		observer.observe(header);
		updateHeaderHeight();

		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (!menuOpen) return undefined;

		const previousOverflow = document.body.style.overflow;
		const menuButton = menuButtonRef.current;
		if (mobileViewport) document.body.style.overflow = "hidden";

		const handleKeyDown = (event) => {
			if (event.key === "Escape") {
				event.preventDefault();
				setMenuOpen(false);
				return;
			}

			if (event.key !== "Tab" || !mobileViewport) return;

			const headerElements = headerRef.current?.querySelectorAll(focusableSelector) || [];
			const menuElements = menuRef.current?.querySelectorAll(focusableSelector) || [];
			const focusableElements = [...headerElements, ...menuElements].filter(
				(element) =>
					!element.hasAttribute("disabled") &&
					!element.closest("[inert]") &&
					element.getClientRects().length > 0
			);
			const firstElement = focusableElements[0];
			const lastElement = focusableElements[focusableElements.length - 1];

			if (!firstElement || !lastElement) return;

			if (event.shiftKey && document.activeElement === firstElement) {
				event.preventDefault();
				lastElement.focus();
			} else if (!event.shiftKey && document.activeElement === lastElement) {
				event.preventDefault();
				firstElement.focus();
			}
		};

		document.addEventListener("keydown", handleKeyDown);
		menuRef.current?.querySelector("a[href]")?.focus();

		return () => {
			if (mobileViewport) document.body.style.overflow = previousOverflow;
			document.removeEventListener("keydown", handleKeyDown);
			menuButton?.focus();
		};
	}, [menuOpen, mobileViewport]);

	return (
		<div ref={layoutRef} className={styles.layout} data-site-layout data-menu-open={menuOpen}>
			<PageHeader
				title={siteTitle}
				description={siteDescription}
				roleTitle={roleTitle}
				open={menuOpen}
				onMenuToggle={() => setMenuOpen((isOpen) => !isOpen)}
				headerRef={headerRef}
				menuButtonRef={menuButtonRef}
				headingAs={brandHeading}
			/>

			<div className={styles.contentRegion}>
				{menuOpen && !mobileViewport && (
					<button
						type="button"
						className={styles.closeOverlay}
						tabIndex={-1}
						onClick={() => setMenuOpen(false)}
					>
						<span className="visually-hidden">Close menu</span>
					</button>
				)}
				<aside
					ref={menuRef}
					id="site-menu"
					className={styles.menu}
					aria-label="Site menu"
					aria-hidden={!menuOpen}
					inert={!menuOpen}
				>
					<nav className={styles.navigation} aria-label="Primary navigation">
						{menuLinks.map(({ label, href }) => (
							<Link
								key={label}
								className={styles.menuLink}
								href={href}
								onClick={() => setMenuOpen(false)}
							>
								{label}
							</Link>
						))}
					</nav>
					<div className={styles.menuFooter}>
						<PageFooter
							email="mail@craighellinger.co.uk"
							linkedInUrl="https://www.linkedin.com/in/craig-hellinger/"
							variant="menu"
						/>
					</div>
				</aside>

				<main
					id="main-content"
					data-site-main
					className={`${styles.main} ${mainClassName}`.trim()}
					aria-hidden={menuOpen || undefined}
					inert={menuOpen}
				>
					{children}
				</main>
			</div>

			<div
				className={styles.pageFooter}
				data-site-footer
				aria-hidden={mobileMenuOpen || undefined}
				inert={mobileMenuOpen}
			>
				<PageFooter
					email="mail@craighellinger.co.uk"
					linkedInUrl="https://www.linkedin.com/in/craig-hellinger/"
				/>
			</div>
		</div>
	);
}
