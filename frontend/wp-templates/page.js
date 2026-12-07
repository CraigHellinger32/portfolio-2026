import { gql } from "@apollo/client";
import SiteLayout from "../components/SiteLayout/SiteLayout";

export default function PageTemplate(props) {
	const { title, content } = props.data.page;
	const { title: siteTitle, description } = props.data.generalSettings;

	return (
		<SiteLayout title={siteTitle} description={description} brandHeading="span">
			<h1>{title}</h1>
			<div dangerouslySetInnerHTML={{ __html: content }} />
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
		}
	}
`;

PageTemplate.variables = (seedQuery, ctx) => {
	return {
		uri: seedQuery?.uri,
	};
};