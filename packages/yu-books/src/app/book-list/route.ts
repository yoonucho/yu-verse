export function GET(request: Request) {
  const url = new URL(request.url);
  url.pathname = "/";
  return Response.redirect(url, 308);
}
