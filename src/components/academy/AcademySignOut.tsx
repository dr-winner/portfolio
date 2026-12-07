export function AcademySignOut() {
  return (
    <form method="post" action="/academy/sign-out">
      <button type="submit" className="ac-link">Sign out</button>
    </form>
  );
}
