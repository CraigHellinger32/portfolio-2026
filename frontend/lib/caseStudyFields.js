import { gql } from "@apollo/client";

export const CASE_STUDY_FIELDS = gql`
	fragment CaseStudyCardFields on CaseStudy {
		id
		title
		slug
		uri
		caseStudies {
			subtitle
			chemicalSymbol: chemicalsymbol
			client {
				nodes {
					... on Client {
						title
						clientBranding {
							logoSize
							lightLogo { node { sourceUrl altText } }
						}
						featuredImage { node { sourceUrl altText } }
					}
				}
			}
		}
		featuredImage { node { sourceUrl } }
	}
`;
