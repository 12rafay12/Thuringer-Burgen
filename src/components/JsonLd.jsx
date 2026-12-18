// Renders schema.org structured data. JSON.stringify output is safe inside a
// script tag except for "<", which is escaped so the data can never close it.
export default function JsonLd({ data }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
