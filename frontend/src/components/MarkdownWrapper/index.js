import React, { useState } from "react";
import Markdown from "markdown-to-jsx";
import { Dialog, DialogTitle } from "@mui/material";
import PhoneLinkModal from "../PhoneLinkModal";


const elements = [
	"a",
	"abbr",
	"address",
	"area",
	"article",
	"aside",
	"audio",
	"b",
	"base",
	"bdi",
	"bdo",
	"big",
	"blockquote",
	"body",
	"br",
	"button",
	"canvas",
	"caption",
	"cite",
	"code",
	"col",
	"colgroup",
	"data",
	"datalist",
	"dd",
	"del",
	"details",
	"dfn",
	"dialog",
	"div",
	"dl",
	"dt",
	"em",
	"embed",
	"fieldset",
	"figcaption",
	"figure",
	"footer",
	"form",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"head",
	"header",
	"hgroup",
	"hr",
	"html",
	"i",
	"iframe",
	"img",
	"input",
	"ins",
	"kbd",
	"keygen",
	"label",
	"legend",
	"li",
	"link",
	"main",
	"map",
	"mark",
	"marquee",
	"menu",
	"menuitem",
	"meta",
	"meter",
	"nav",
	"noscript",
	"object",
	"ol",
	"optgroup",
	"option",
	"output",
	"p",
	"param",
	"picture",
	"pre",
	"progress",
	"q",
	"rp",
	"rt",
	"ruby",
	"s",
	"samp",
	"script",
	"section",
	"select",
	"small",
	"source",
	"span",
	"strong",
	"style",
	"sub",
	"summary",
	"sup",
	"table",
	"tbody",
	"td",
	"textarea",
	"tfoot",
	"th",
	"thead",
	"time",
	"title",
	"tr",
	"track",
	"u",
	"ul",
	"var",
	"video",
	"wbr",

	// SVG
	"circle",
	"clipPath",
	"defs",
	"ellipse",
	"foreignObject",
	"g",
	"image",
	"line",
	"linearGradient",
	"marker",
	"mask",
	"path",
	"pattern",
	"polygon",
	"polyline",
	"radialGradient",
	"rect",
	"stop",
	"svg",
	"text",
	"tspan",
];

const allowedElements = ["a", "b", "strong", "em", "u", "code", "del"];

const phoneRegex = /(\+?\d{1,3})?[-.\s()]?(\d{2})[-.\s()]?(\d{4,6})[-.\s]?(\d{4,6})/g;
const newPhoneRegex = /(\(\d{2}\)\s?\d{5}\s?\d{4})|(\d{2}\s?-\s?\d{5}\s?\d{4})/g;



const CustomLink = ({ children, ...props }) => {
	const [dialogOpen, setDialogOpen] = useState(false);
	const [dialogNumber, setDialogNumber] = useState("");
	const handleOpenPhoneLink = (e, number) => {

		e.preventDefault();
		console.log(number);
		setDialogOpen(true);
		setDialogNumber(number);
	};


	if (children[0].includes("phone.")) {
		const number = children[0].replace("https://phone.", "")
		return (

			<>
				{dialogOpen ? <>
					<Dialog fullWidth={true} maxWidth="sm" open={dialogOpen} onClose={() => setDialogOpen(false)}>
						<PhoneLinkModal onClose={() => setDialogOpen(false)} number={dialogNumber} />
					</Dialog>
				</> : <></>}

				<span><a style={{ color: "blue" }} onClick={(e) => handleOpenPhoneLink(e, number)} {...props} target="_blank" rel="noopener noreferrer">

					{`${number}`}
				</a> </span>
			</>
		)
	} else {
		return <a {...props} target="_blank" rel="noopener noreferrer">
			{children}
		</a>
	}
}

const CustomPhoneLink = ({ children, ...props }) => (
	<a href={`tel:${props.href}`} {...props}>
		{children}
	</a>
);

const MarkdownWrapper = ({ children }) => {


	const boldRegex = /\*(.*?)\*/g;
	const tildaRegex = /~(.*?)~/g;
	const trimRegex = /^\s+|\s+$/g; // Regex para remover espaços e tabulações no início e no final

	if (children && boldRegex.test(children)) {
		children = children.replace(boldRegex, "**$1**");
	}
	if (children && tildaRegex.test(children)) {
		children = children.replace(tildaRegex, "~~$1~~");
	}
	if (children && phoneRegex.test(children)) {
		children = children.replace(phoneRegex, (match) => {
			const phoneNumber = match.replace(/[-.\s]/g, '').replace(trimRegex, '');
			return ` https://phone.${phoneNumber} `;
		});
	}
	if (children && newPhoneRegex.test(children)) {
		children = children.replace(newPhoneRegex, (match) => {
			const phoneNumber = match.replace(/[-.\s()]/g, '').replace(trimRegex, '');
			if (phoneNumber.length <= 13) {
				return ` https://phone.${phoneNumber} `;
			}
			return match; // Ignora números com mais de 13 dígitos
		});
	}

	const options = React.useMemo(() => {
		const markdownOptions = {
			disableParsingRawHTML: true,
			forceInline: true,
			overrides: {
				a: { component: CustomLink },
				'phone': { component: CustomPhoneLink },
			},
		};

		elements.forEach(element => {
			if (!allowedElements.includes(element)) {
				markdownOptions.overrides[element] = el => el.children || null;
			}
		});

		return markdownOptions;
	}, []);

	if (!children) return null;

	return (
		<>
			<Markdown options={options}>{children}</Markdown>
		</>
	);
};

export default MarkdownWrapper;