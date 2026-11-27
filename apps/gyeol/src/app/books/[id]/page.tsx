import { BOOKS } from "@/lib/books";
import BookView from "./BookView";

export const dynamicParams = false;
export const generateStaticParams = () => BOOKS.map((b) => ({ id: b.id }));

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookView id={id} />;
}
