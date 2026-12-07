import styles from "./PageHeader.module.css";

export default function BurgerMenuButton({ open, onToggle, controls, buttonRef }) {
	return (
		<button
			type="button"
			ref={buttonRef}
			className={`${styles.control} ${styles.menuButton}`}
			onClick={onToggle}
			aria-expanded={open}
			aria-controls={controls}
		>
			<span className={styles.menuIcon} data-open={open} aria-hidden="true" />
			<span>{open ? "Close" : "Menu"}</span>
		</button>
	);
}
