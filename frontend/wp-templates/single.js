import { gql } from "@apollo/client";
import SiteLayout from "../components/SiteLayout/SiteLayout";

export default function SingleTemplate(props) {
	const { title, content } = props.data.post;
	const { title: siteTitle, description } = props.data.generalSettings;

	return (
		<SiteLayout title={siteTitle} description={description} brandHeading="span">
			<h1>{title}</h1>
			<div dangerouslySetInnerHTML={{ __html: content }} />
		</SiteLayout>
	);
}

SingleTemplate.query = gql`
	query GetPost($uri: ID!) {
		generalSettings {
			title
			description
		}
		post(id: $uri, idType: URI) {
			title
			content
		}
	}
`;

SingleTemplate.variables = (seedQuery, ctx) => {
	return {
		uri: seedQuery?.uri,
	};
};