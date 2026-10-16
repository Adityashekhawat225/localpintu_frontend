import { Link } from "react-router-dom";
import { blogBlocks, inlineParts } from "../utils/blogContent";

function Inline({ text }) {
  return inlineParts(text).map((part, index) => part.href
    ? part.href.startsWith("/") ? <Link key={index} to={part.href}>{part.text}</Link> : <a key={index} href={part.href} rel="noopener noreferrer">{part.text}</a>
    : part.text);
}

export default function BlogContent({ content }) {
  return blogBlocks(content).map((block, index) => {
    if (block.type === "heading") {
      const Heading = `h${block.level}`;
      return <Heading id={block.id} key={index}><Inline text={block.text} /></Heading>;
    }
    return <p key={index}><Inline text={block.text} /></p>;
  });
}
