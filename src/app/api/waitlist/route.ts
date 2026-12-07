/**
 * Keep the old route explicit for cached pages and clients. Neither method
 * reads a request body, accesses old files, or reports a saved application.
 */
function retiredResponse() {
  return Response.json(
    {
      status: "retired",
      error: "This endpoint no longer accepts applications. Open Academy, select Cohort 1, and use the email draft to apply.",
      academyPath: "/academy",
    },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}

export function GET() {
  return retiredResponse();
}

export function POST() {
  return retiredResponse();
}
