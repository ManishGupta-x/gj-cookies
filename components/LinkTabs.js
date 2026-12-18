import Link from 'next/link';

// Real links keep each choice shareable and support the browser's Back button.
export default function LinkTabs({ label, options, current, className }) {
  return (
    <nav className={className} aria-label={label}>
      {options.map(({ href, name }) => (
        <Link key={href} href={href} scroll={false} aria-current={current === href ? 'page' : undefined}>
          {name}
        </Link>
      ))}
    </nav>
  );
}
