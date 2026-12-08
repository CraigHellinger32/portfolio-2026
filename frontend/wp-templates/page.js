import { gql } from "@apollo/client";
import Image from "next/image";
import SiteLayout from "../components/SiteLayout/SiteLayout";
import styles from "./page.module.css";

export default function PageTemplate(props) {
	const { title, content, featuredImage } = props.data.page;
	const { title: siteTitle, description } = props.data.generalSettings;
	const image = featuredImage?.node;
	const dimensions = image?.mediaDetails;

	return (
		<SiteLayout title={siteTitle} description={description} brandHeading="span" mainClassName={styles.main}>
			<article className={`${styles.page} ${image?.sourceUrl ? styles.hasImage : ""}`}>
				<div className={styles.body}>
					<h1 className={styles.heading}>{title}</h1>
					<div className={styles.content} dangerouslySetInnerHTML={{ __html: content }} />
				</div>
				{image?.sourceUrl && (
					<Image
						className={styles.featuredImage}
						src={image.sourceUrl}
						alt={image.altText || ""}
						width={dimensions?.width || 175}
						height={dimensions?.height || 250}
						sizes="175px"
					/>
				)}
			</article>
		</SiteLayout>
	);
}

PageTemplate.query = gql`
	query GetPage($uri: ID!) {
		generalSettings {
			title
			description
		}
		page(id: $uri, idType: URI) {
			title
			content
			featuredImage {
				node {
					sourceUrl
					altText
					mediaDetails {
						width
						height
					}
				}
			}
		}
	}
`;

PageTemplate.variables = (seedQuery, ctx) => {
	return {
		uri: seedQuery?.uri,
	};
};