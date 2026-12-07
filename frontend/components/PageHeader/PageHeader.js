import Link from "next/link";
import useDarkMode from "../../hooks/useDarkMode";
import DarkModeButton from "./DarkModeButton";
import BurgerMenuButton from "./BurgerMenuButton";
import styles from "./PageHeader.module.css";

export default function PageHeader({
	title,
	description,
	roleTitle,
	open,
	onMenuToggle,
	headerRef,
	menuButtonRef,
	headingAs = "h1",
}) {
	const dark = useDarkMode();
	const homeHref = roleTitle ? `/?title=${encodeURIComponent(roleTitle)}` : "/";
	const BrandTitle = headingAs;

	function toggleTheme() {
		document.documentElement.dataset.theme = dark ? "light" : "dark";
		document.documentElement.dataset.themePreference = dark ? "light" : "dark";
		try {
			window.localStorage.setItem("pf2026-theme", dark ? "light" : "dark");
		} catch {}
		window.dispatchEvent(new Event("pf2026-theme-change"));
	}

	return (
		<header ref={headerRef} className={styles.header} data-menu-open={open}>
			<Link href={homeHref} className={styles.brand}>
				<BrandTitle className={styles.title}>{title}</BrandTitle>
				<p className={styles.description}>{roleTitle ?? description}</p>
			</Link>
			<div className={styles.themeControl}>
				<DarkModeButton dark={dark} onToggle={toggleTheme} />
			</div>
			<div className={styles.menuControl}>
				<BurgerMenuButton
					open={open}
					onToggle={onMenuToggle}
					controls="site-menu"
					buttonRef={menuButtonRef}
				/>
			</div>
		</header>
	);
}