import Link from 'next/link';
import Village from '@/components/Village';
import { LIBRARY } from '@/lib/library';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <h1>Story Book</h1>
            <p className="lead">
              Give it a novel. It returns a manga: a script, drawn panels, speech bubbles and a PDF you can keep.
            </p>
            <div className="actions">
              <Link className="btn" href="/create">Create a manga</Link>
              <Link className="btn ghost" href="/library">Browse the library</Link>
            </div>
          </div>
          <div className="vert" aria-hidden="true">物語</div>
        </div>
        <Village />
      </section>

      <section className="wrap page">
        <h2>How a book becomes a manga</h2>
        <div className="steps">
          <div>
            <h3>Choose the book</h3>
            <p>Pick one of {LIBRARY.length} classics, search the Internet Archive by title, or upload your own PDF.</p>
          </div>
          <div>
            <h3>Choose a chapter and a style</h3>
            <p>Select one chapter, how many pages to draw, the art style and the language of the dialogue.</p>
          </div>
          <div>
            <h3>Read it or download it</h3>
            <p>Read on screen from right to left like a printed manga, share a link, or save the whole thing as a PDF.</p>
          </div>
        </div>
      </section>
    </>
  );
}
