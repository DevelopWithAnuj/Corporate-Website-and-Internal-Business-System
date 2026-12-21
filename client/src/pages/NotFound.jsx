export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center p-6 text-center">
      <p className="text-sm font-semibold text-primary-700">404</p>
      <h1 className="mt-2 text-3xl font-semibold text-primary-900">
        Page not found
      </h1>
      <a className="mt-5 text-primary-700 underline" href="/">
        Return home
      </a>
    </main>
  );
}
