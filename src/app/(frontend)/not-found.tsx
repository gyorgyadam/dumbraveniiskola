import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="narrow band">
      <h1>Ez az oldal nem található</h1>
      <p>
        <Link href="/">Vissza a kezdőlapra</Link>
      </p>
    </section>
  )
}
